using DeskFlow.Application.Common.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DeskFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SearchController : ControllerBase
{
    private readonly IApplicationDbContext _context;

    public SearchController(IApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Search for a user/colleague and find their desk location
    /// </summary>
    [HttpGet("user")]
    public async Task<ActionResult<List<UserLocationResult>>> SearchUser([FromQuery] string query, [FromQuery] Guid? mapId = null)
    {
        if (string.IsNullOrWhiteSpace(query) || query.Length < 2)
            return BadRequest(new { error = "Search query must be at least 2 characters" });

        var now = DateTime.UtcNow;
        var searchQuery = query.ToLower();

        // Find users matching the search query
        var matchingUsers = await _context.Users
            .Where(u => u.FullName.ToLower().Contains(searchQuery) || 
                        u.Email.ToLower().Contains(searchQuery))
            .Take(20)
            .ToListAsync();

        var userIds = matchingUsers.Select(u => u.Id).ToList();

        // Find active bookings for these users
        var activeBookingsQuery = _context.Bookings
            .Include(b => b.Desk)
            .ThenInclude(d => d!.Map)
            .Include(b => b.User)
            .Where(b => userIds.Contains(b.UserId) &&
                        b.StartTime <= now &&
                        b.EndTime > now);

        if (mapId.HasValue)
        {
            activeBookingsQuery = activeBookingsQuery.Where(b => b.Desk!.MapId == mapId.Value);
        }

        var activeBookings = await activeBookingsQuery.ToListAsync();

        var results = matchingUsers.Select(user =>
        {
            var booking = activeBookings.FirstOrDefault(b => b.UserId == user.Id);
            
            return new UserLocationResult(
                user.Id,
                user.FullName,
                user.Email,
                user.Department,
                user.AvatarUrl,
                booking != null,
                booking?.Desk?.Id,
                booking?.Desk?.Name,
                booking?.Desk?.X,
                booking?.Desk?.Y,
                booking?.Desk?.Map?.Id,
                booking?.Desk?.Map?.Name,
                booking?.StartTime,
                booking?.EndTime,
                booking?.CheckedIn ?? false
            );
        }).ToList();

        return Ok(results);
    }

    /// <summary>
    /// Get users currently at a specific desk
    /// </summary>
    [HttpGet("desk/{deskId:guid}/current-user")]
    public async Task<ActionResult<UserLocationResult?>> GetCurrentDeskUser(Guid deskId)
    {
        var now = DateTime.UtcNow;

        var activeBooking = await _context.Bookings
            .Include(b => b.Desk)
            .ThenInclude(d => d!.Map)
            .Include(b => b.User)
            .FirstOrDefaultAsync(b => b.DeskId == deskId &&
                                      b.StartTime <= now &&
                                      b.EndTime > now);

        if (activeBooking?.User == null)
            return Ok(null);

        var user = activeBooking.User;
        return Ok(new UserLocationResult(
            user.Id,
            user.FullName,
            user.Email,
            user.Department,
            user.AvatarUrl,
            true,
            activeBooking.Desk?.Id,
            activeBooking.Desk?.Name,
            activeBooking.Desk?.X,
            activeBooking.Desk?.Y,
            activeBooking.Desk?.Map?.Id,
            activeBooking.Desk?.Map?.Name,
            (DateTime?)activeBooking.StartTime,
            (DateTime?)activeBooking.EndTime,
            activeBooking.CheckedIn
        ));
    }

    /// <summary>
    /// Get all users currently on a floor map
    /// </summary>
    [HttpGet("map/{mapId:guid}/users")]
    public async Task<ActionResult<List<UserLocationResult>>> GetUsersOnMap(Guid mapId)
    {
        var now = DateTime.UtcNow;

        var activeBookings = await _context.Bookings
            .Include(b => b.Desk)
            .ThenInclude(d => d!.Map)
            .Include(b => b.User)
            .Where(b => b.Desk!.MapId == mapId &&
                        b.StartTime <= now &&
                        b.EndTime > now)
            .ToListAsync();

        var results = activeBookings
            .Where(b => b.User != null)
            .Select(b => new UserLocationResult(
                b.User!.Id,
                b.User.FullName,
                b.User.Email,
                b.User.Department,
                b.User.AvatarUrl,
                true,
                b.Desk?.Id,
                b.Desk?.Name,
                b.Desk?.X,
                b.Desk?.Y,
                b.Desk?.Map?.Id,
                b.Desk?.Map?.Name,
                (DateTime?)b.StartTime,
                (DateTime?)b.EndTime,
                b.CheckedIn
            ))
            .ToList();

        return Ok(results);
    }
}

public record UserLocationResult(
    Guid UserId,
    string FullName,
    string Email,
    string? Department,
    string? AvatarUrl,
    bool IsCurrentlyBooked,
    Guid? DeskId,
    string? DeskName,
    double? DeskX,
    double? DeskY,
    Guid? MapId,
    string? MapName,
    DateTime? BookingStart,
    DateTime? BookingEnd,
    bool CheckedIn
);
