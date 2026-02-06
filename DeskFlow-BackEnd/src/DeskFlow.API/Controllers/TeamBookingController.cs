using DeskFlow.Application.Common.Interfaces;
using DeskFlow.Domain.Entities;
using DeskFlow.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DeskFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TeamBookingController : ControllerBase
{
    private readonly IApplicationDbContext _context;

    public TeamBookingController(IApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Create team booking - reserve multiple desks at once
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<TeamBookingResponse>> CreateTeamBooking([FromBody] CreateTeamBookingRequest request)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var organizerId))
            return Unauthorized();

        if (request.DeskIds == null || !request.DeskIds.Any())
            return BadRequest(new { error = "At least one desk must be selected" });

        if (request.DeskIds.Count > 20)
            return BadRequest(new { error = "Maximum 20 desks can be booked at once" });

        // Validate all desks exist and are on the same map
        var desks = await _context.Desks
            .Where(d => request.DeskIds.Contains(d.Id))
            .ToListAsync();

        if (desks.Count != request.DeskIds.Count)
            return BadRequest(new { error = "Some desks were not found" });

        var mapIds = desks.Select(d => d.MapId).Distinct().ToList();
        if (mapIds.Count > 1)
            return BadRequest(new { error = "All desks must be on the same floor map" });

        // Check for conflicts
        var conflictingBookings = await _context.Bookings
            .Where(b => request.DeskIds.Contains(b.DeskId) &&
                        b.StartTime < request.EndTime &&
                        b.EndTime > request.StartTime)
            .Select(b => b.DeskId)
            .Distinct()
            .ToListAsync();

        if (conflictingBookings.Any())
        {
            var conflictingDeskNames = desks
                .Where(d => conflictingBookings.Contains(d.Id))
                .Select(d => d.Name)
                .ToList();
            
            return Conflict(new { 
                error = "Some desks have conflicts", 
                conflictingDesks = conflictingDeskNames 
            });
        }

        // Create team booking group
        var teamBookingId = Guid.NewGuid();
        var bookings = new List<Booking>();
        var assignmentIndex = 0;

        foreach (var deskId in request.DeskIds)
        {
            // Assign to team member if provided, otherwise to organizer
            var assignedUserId = assignmentIndex < (request.TeamMemberIds?.Count ?? 0)
                ? request.TeamMemberIds![assignmentIndex]
                : organizerId;

            var booking = new Booking
            {
                Id = Guid.NewGuid(),
                DeskId = deskId,
                UserId = assignedUserId,
                StartTime = request.StartTime,
                EndTime = request.EndTime,
                SeriesId = teamBookingId, // Reuse SeriesId for team grouping
                QrCode = Guid.NewGuid().ToString("N")[..8].ToUpper(),
                CreatedAt = DateTime.UtcNow
            };

            _context.Bookings.Add(booking);
            bookings.Add(booking);
            assignmentIndex++;
        }

        // Update desk statuses
        foreach (var desk in desks)
        {
            if (request.StartTime <= DateTime.UtcNow && request.EndTime > DateTime.UtcNow)
            {
                desk.Status = DeskStatus.Booked;
            }
        }

        await _context.SaveChangesAsync(default);

        // Fetch created bookings with related data
        var createdBookings = await _context.Bookings
            .Include(b => b.Desk)
            .Include(b => b.User)
            .Where(b => b.SeriesId == teamBookingId)
            .ToListAsync();

        var bookingDtos = createdBookings.Select(b => new TeamBookingItem(
            b.Id,
            b.DeskId,
            b.Desk?.Name ?? "Unknown",
            b.UserId,
            b.User?.FullName ?? "Unknown",
            b.QrCode ?? ""
        )).ToList();

        return Ok(new TeamBookingResponse(
            teamBookingId,
            bookingDtos.Count,
            request.StartTime,
            request.EndTime,
            bookingDtos
        ));
    }

    /// <summary>
    /// Cancel entire team booking
    /// </summary>
    [HttpDelete("{teamBookingId:guid}")]
    public async Task<ActionResult> CancelTeamBooking(Guid teamBookingId)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var bookings = await _context.Bookings
            .Include(b => b.Desk)
            .Where(b => b.SeriesId == teamBookingId)
            .ToListAsync();

        if (!bookings.Any())
            return NotFound();

        // Check if user is owner of any booking in the group or is admin
        var isAdmin = User.IsInRole("Admin");
        var isOwner = bookings.Any(b => b.UserId == userId);

        if (!isAdmin && !isOwner)
            return Forbid();

        // Update desk statuses and remove bookings
        foreach (var booking in bookings)
        {
            if (booking.Desk != null && booking.StartTime <= DateTime.UtcNow && booking.EndTime > DateTime.UtcNow)
            {
                booking.Desk.Status = DeskStatus.Available;
            }
            _context.Bookings.Remove(booking);
        }

        await _context.SaveChangesAsync(default);

        return Ok(new { cancelledCount = bookings.Count });
    }

    /// <summary>
    /// Get suggested desks near a specific desk
    /// </summary>
    [HttpGet("suggestions/{baseDeskId:guid}")]
    public async Task<ActionResult<List<NeighborDeskSuggestion>>> GetNeighborDesks(
        Guid baseDeskId, 
        [FromQuery] int count = 5,
        [FromQuery] DateTime? startTime = null,
        [FromQuery] DateTime? endTime = null)
    {
        var baseDesk = await _context.Desks.FirstOrDefaultAsync(d => d.Id == baseDeskId);
        if (baseDesk == null)
            return NotFound();

        var checkStart = startTime ?? DateTime.UtcNow;
        var checkEnd = endTime ?? DateTime.UtcNow.AddHours(8);

        // Get all desks on the same map, sorted by distance
        var desksOnMap = await _context.Desks
            .Where(d => d.MapId == baseDesk.MapId && d.Id != baseDeskId)
            .ToListAsync();

        // Calculate distances and sort
        var suggestions = desksOnMap
            .Select(d => new
            {
                Desk = d,
                Distance = Math.Sqrt(Math.Pow(d.X - baseDesk.X, 2) + Math.Pow(d.Y - baseDesk.Y, 2))
            })
            .OrderBy(x => x.Distance)
            .Take(count * 2) // Get extra in case some are unavailable
            .ToList();

        // Check availability for suggested desks
        var suggestedDeskIds = suggestions.Select(s => s.Desk.Id).ToList();
        var conflictingDeskIds = await _context.Bookings
            .Where(b => suggestedDeskIds.Contains(b.DeskId) &&
                        b.StartTime < checkEnd &&
                        b.EndTime > checkStart)
            .Select(b => b.DeskId)
            .Distinct()
            .ToListAsync();

        var result = suggestions
            .Select(s => new NeighborDeskSuggestion(
                s.Desk.Id,
                s.Desk.Name,
                s.Desk.X,
                s.Desk.Y,
                s.Distance,
                !conflictingDeskIds.Contains(s.Desk.Id)
            ))
            .Take(count)
            .ToList();

        return Ok(result);
    }
}

public record CreateTeamBookingRequest(
    List<Guid> DeskIds,
    DateTime StartTime,
    DateTime EndTime,
    List<Guid>? TeamMemberIds = null
);

public record TeamBookingResponse(
    Guid TeamBookingId,
    int DeskCount,
    DateTime StartTime,
    DateTime EndTime,
    List<TeamBookingItem> Bookings
);

public record TeamBookingItem(
    Guid BookingId,
    Guid DeskId,
    string DeskName,
    Guid UserId,
    string UserName,
    string QrCode
);

public record NeighborDeskSuggestion(
    Guid DeskId,
    string DeskName,
    double X,
    double Y,
    double Distance,
    bool IsAvailable
);
