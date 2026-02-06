using DeskFlow.Application.Common.Interfaces;
using DeskFlow.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DeskFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CalendarController : ControllerBase
{
    private readonly IApplicationDbContext _context;
    private readonly ICalendarService _calendarService;

    public CalendarController(IApplicationDbContext context, ICalendarService calendarService)
    {
        _context = context;
        _calendarService = calendarService;
    }

    /// <summary>
    /// Download .ics file for a specific booking
    /// </summary>
    [HttpGet("booking/{bookingId:guid}/ics")]
    public async Task<IActionResult> DownloadBookingIcs(Guid bookingId)
    {
        var booking = await _context.Bookings
            .Include(b => b.Desk)
            .Include(b => b.User)
            .FirstOrDefaultAsync(b => b.Id == bookingId);

        if (booking == null)
            return NotFound();

        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        var isAdmin = User.IsInRole("Admin");
        
        if (!isAdmin && userIdClaim != booking.UserId.ToString())
            return Forbid();

        var icsContent = _calendarService.GenerateBookingIcs(
            booking.Id.ToString(),
            booking.Desk?.Name ?? "Unknown Desk",
            booking.User?.FullName ?? "Unknown User",
            booking.StartTime,
            booking.EndTime
        );

        return File(
            System.Text.Encoding.UTF8.GetBytes(icsContent),
            "text/calendar",
            $"booking-{booking.Id:N}.ics"
        );
    }

    /// <summary>
    /// Download .ics file for all my bookings
    /// </summary>
    [HttpGet("my-bookings/ics")]
    public async Task<IActionResult> DownloadMyBookingsIcs()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var bookings = await _context.Bookings
            .Include(b => b.Desk)
            .Include(b => b.User)
            .Where(b => b.UserId == userId && b.EndTime > DateTime.UtcNow)
            .OrderBy(b => b.StartTime)
            .ToListAsync();

        if (!bookings.Any())
            return NotFound(new { error = "No upcoming bookings found" });

        var calendarItems = bookings.Select(b => new BookingCalendarItem(
            b.Id.ToString(),
            b.Desk?.Name ?? "Unknown Desk",
            b.User?.FullName ?? "Unknown User",
            b.StartTime,
            b.EndTime,
            null,
            b.SeriesId.HasValue,
            b.RecurrenceRule
        ));

        var icsContent = _calendarService.GenerateMultipleBookingsIcs(calendarItems);

        return File(
            System.Text.Encoding.UTF8.GetBytes(icsContent),
            "text/calendar",
            "my-bookings.ics"
        );
    }

    /// <summary>
    /// Download .ics file for a recurring series
    /// </summary>
    [HttpGet("series/{seriesId:guid}/ics")]
    public async Task<IActionResult> DownloadSeriesIcs(Guid seriesId)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var bookings = await _context.Bookings
            .Include(b => b.Desk)
            .Include(b => b.User)
            .Where(b => b.SeriesId == seriesId)
            .OrderBy(b => b.StartTime)
            .ToListAsync();

        if (!bookings.Any())
            return NotFound();

        var firstBooking = bookings.First();
        var isAdmin = User.IsInRole("Admin");
        
        if (!isAdmin && firstBooking.UserId != userId)
            return Forbid();

        var calendarItems = bookings.Select(b => new BookingCalendarItem(
            b.Id.ToString(),
            b.Desk?.Name ?? "Unknown Desk",
            b.User?.FullName ?? "Unknown User",
            b.StartTime,
            b.EndTime,
            null,
            true,
            b.RecurrenceRule
        ));

        var icsContent = _calendarService.GenerateMultipleBookingsIcs(calendarItems);

        return File(
            System.Text.Encoding.UTF8.GetBytes(icsContent),
            "text/calendar",
            $"recurring-series-{seriesId:N}.ics"
        );
    }
}
