using DeskFlow.Application.Common.Interfaces;
using DeskFlow.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DeskFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MeetingRoomsController : ControllerBase
{
    private readonly IApplicationDbContext _context;

    public MeetingRoomsController(IApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get all meeting rooms for a map
    /// </summary>
    [HttpGet("map/{mapId:guid}")]
    public async Task<ActionResult<List<MeetingRoomDto>>> GetRoomsByMap(Guid mapId)
    {
        var now = DateTime.UtcNow;
        
        var rooms = await _context.MeetingRooms
            .Where(r => r.MapId == mapId)
            .Select(r => new MeetingRoomDto(
                r.Id,
                r.Name,
                r.Capacity,
                r.HasProjector,
                r.HasWhiteboard,
                r.HasVideoConference,
                r.X,
                r.Y,
                r.Width,
                r.Height,
                r.Bookings.Any(b => b.StartTime <= now && b.EndTime > now) ? "Occupied" : "Available",
                r.Bookings.Where(b => b.StartTime <= now && b.EndTime > now)
                    .Select(b => new RoomBookerDto(b.User.FullName, b.Title))
                    .FirstOrDefault()
            ))
            .ToListAsync();

        return Ok(rooms);
    }

    /// <summary>
    /// Get meeting room availability for a specific date
    /// </summary>
    [HttpGet("{roomId:guid}/availability")]
    public async Task<ActionResult<List<TimeSlotDto>>> GetRoomAvailability(Guid roomId, [FromQuery] DateTime date)
    {
        var startOfDay = date.Date;
        var endOfDay = date.Date.AddDays(1);

        var bookings = await _context.RoomBookings
            .Where(b => b.RoomId == roomId && b.StartTime >= startOfDay && b.StartTime < endOfDay)
            .OrderBy(b => b.StartTime)
            .Select(b => new TimeSlotDto(b.StartTime, b.EndTime, b.Title, b.User.FullName))
            .ToListAsync();

        return Ok(bookings);
    }

    /// <summary>
    /// Create a meeting room booking
    /// </summary>
    [HttpPost("{roomId:guid}/book")]
    public async Task<ActionResult<Guid>> BookRoom(Guid roomId, [FromBody] CreateRoomBookingRequest request)
    {
        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId) || !Guid.TryParse(userId, out var userGuid))
            return Unauthorized();

        var room = await _context.MeetingRooms.FindAsync(roomId);
        if (room == null)
            return NotFound(new { error = "Meeting room not found" });

        if (request.AttendeeCount > room.Capacity)
            return BadRequest(new { error = $"Room capacity is {room.Capacity}, but {request.AttendeeCount} attendees requested" });

        // Check for conflicts
        var hasConflict = await _context.RoomBookings.AnyAsync(b =>
            b.RoomId == roomId &&
            b.StartTime < request.EndTime &&
            b.EndTime > request.StartTime);

        if (hasConflict)
            return Conflict(new { error = "Room is already booked for the requested time slot" });

        var booking = new RoomBooking
        {
            Id = Guid.NewGuid(),
            RoomId = roomId,
            UserId = userGuid,
            Title = request.Title,
            AttendeeCount = request.AttendeeCount,
            StartTime = request.StartTime,
            EndTime = request.EndTime,
            CreatedAt = DateTime.UtcNow
        };

        _context.RoomBookings.Add(booking);
        await _context.SaveChangesAsync(default);

        return CreatedAtAction(nameof(GetRoomAvailability), new { roomId = roomId }, booking.Id);
    }

    /// <summary>
    /// Cancel a room booking
    /// </summary>
    [HttpDelete("bookings/{bookingId:guid}")]
    public async Task<ActionResult> CancelBooking(Guid bookingId)
    {
        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId) || !Guid.TryParse(userId, out var userGuid))
            return Unauthorized();

        var booking = await _context.RoomBookings.FirstOrDefaultAsync(b => b.Id == bookingId);
        if (booking == null)
            return NotFound();

        // Only owner or admin can cancel
        var isAdmin = User.IsInRole("Admin");
        if (booking.UserId != userGuid && !isAdmin)
            return Forbid();

        _context.RoomBookings.Remove(booking);
        await _context.SaveChangesAsync(default);

        return NoContent();
    }

    /// <summary>
    /// Create a new meeting room (Admin only)
    /// </summary>
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<Guid>> CreateRoom([FromBody] CreateMeetingRoomRequest request)
    {
        var mapExists = await _context.OfficeMaps.AnyAsync(m => m.Id == request.MapId);
        if (!mapExists)
            return NotFound(new { error = "Map not found" });

        var room = new MeetingRoom
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Capacity = request.Capacity,
            HasProjector = request.HasProjector,
            HasWhiteboard = request.HasWhiteboard,
            HasVideoConference = request.HasVideoConference,
            MapId = request.MapId,
            X = request.X,
            Y = request.Y,
            Width = request.Width,
            Height = request.Height,
            CreatedAt = DateTime.UtcNow
        };

        _context.MeetingRooms.Add(room);
        await _context.SaveChangesAsync(default);

        return CreatedAtAction(nameof(GetRoomsByMap), new { mapId = request.MapId }, room.Id);
    }

    /// <summary>
    /// Delete a meeting room (Admin only)
    /// </summary>
    [HttpDelete("{roomId:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> DeleteRoom(Guid roomId)
    {
        var room = await _context.MeetingRooms.FindAsync(roomId);
        if (room == null)
            return NotFound();

        _context.MeetingRooms.Remove(room);
        await _context.SaveChangesAsync(default);

        return NoContent();
    }
}

// DTOs
public record MeetingRoomDto(
    Guid Id,
    string Name,
    int Capacity,
    bool HasProjector,
    bool HasWhiteboard,
    bool HasVideoConference,
    double X,
    double Y,
    double Width,
    double Height,
    string Status,
    RoomBookerDto? CurrentBooker = null);

public record RoomBookerDto(string FullName, string MeetingTitle);

public record TimeSlotDto(DateTime StartTime, DateTime EndTime, string Title, string BookedBy);

public record CreateRoomBookingRequest(string Title, int AttendeeCount, DateTime StartTime, DateTime EndTime);

public record CreateMeetingRoomRequest(
    string Name,
    int Capacity,
    bool HasProjector,
    bool HasWhiteboard,
    bool HasVideoConference,
    Guid MapId,
    double X,
    double Y,
    double Width,
    double Height);
