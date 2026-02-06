using DeskFlow.Application.Common.Interfaces;
using DeskFlow.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DeskFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CheckInController : ControllerBase
{
    private readonly IApplicationDbContext _context;

    public CheckInController(IApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Check in to a booking using QR code
    /// </summary>
    [HttpPost("verify/{qrCode}")]
    public async Task<ActionResult<CheckInResponse>> VerifyQrCode(string qrCode)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var booking = await _context.Bookings
            .Include(b => b.Desk)
            .FirstOrDefaultAsync(b => b.QrCode == qrCode);

        if (booking == null)
            return NotFound(new { error = "Invalid QR code" });

        if (booking.UserId != userId)
            return Forbid();

        if (booking.CheckedIn)
            return BadRequest(new { error = "Already checked in" });

        var now = DateTime.UtcNow;
        
        // Check if within valid check-in window (15 min before start to 15 min after)
        var checkInStart = booking.StartTime.AddMinutes(-15);
        var checkInEnd = booking.StartTime.AddMinutes(15);

        if (now < checkInStart)
            return BadRequest(new { error = "Too early to check in", validFrom = checkInStart });

        if (now > checkInEnd)
            return BadRequest(new { error = "Check-in window expired, booking may be cancelled" });

        if (now > booking.EndTime)
            return BadRequest(new { error = "Booking has already ended" });

        // Mark as checked in
        booking.CheckedIn = true;
        booking.CheckInTime = now;
        
        await _context.SaveChangesAsync(default);

        return Ok(new CheckInResponse(
            booking.Id,
            booking.Desk?.Name ?? "Unknown",
            booking.StartTime,
            booking.EndTime,
            true,
            now
        ));
    }

    /// <summary>
    /// Get QR code for a booking
    /// </summary>
    [HttpGet("qr/{bookingId:guid}")]
    public async Task<ActionResult<QrCodeResponse>> GetQrCode(Guid bookingId)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var booking = await _context.Bookings
            .Include(b => b.Desk)
            .FirstOrDefaultAsync(b => b.Id == bookingId);

        if (booking == null)
            return NotFound();

        if (booking.UserId != userId && !User.IsInRole("Admin"))
            return Forbid();

        // Generate QR code if missing
        if (string.IsNullOrEmpty(booking.QrCode))
        {
            booking.QrCode = Guid.NewGuid().ToString("N")[..8].ToUpper();
            await _context.SaveChangesAsync(default);
        }

        return Ok(new QrCodeResponse(
            booking.Id,
            booking.QrCode,
            booking.Desk?.Name ?? "Unknown",
            booking.StartTime,
            booking.EndTime,
            booking.CheckedIn,
            booking.CheckInTime
        ));
    }

    /// <summary>
    /// Cancel expired bookings (no check-in within 15 minutes) - Background job endpoint
    /// </summary>
    [HttpPost("cleanup")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<CleanupResult>> CleanupExpiredBookings()
    {
        var now = DateTime.UtcNow;
        var cutoffTime = now.AddMinutes(-15);

        // Find bookings that:
        // 1. Started more than 15 minutes ago
        // 2. Haven't been checked in
        // 3. Haven't ended yet (still active)
        var expiredBookings = await _context.Bookings
            .Include(b => b.Desk)
            .Where(b => !b.CheckedIn 
                && b.StartTime < cutoffTime 
                && b.EndTime > now)
            .ToListAsync();

        var cancelledCount = 0;
        foreach (var booking in expiredBookings)
        {
            // Make desk available again
            if (booking.Desk != null)
            {
                booking.Desk.Status = DeskStatus.Available;
            }
            
            _context.Bookings.Remove(booking);
            cancelledCount++;
        }

        await _context.SaveChangesAsync(default);

        return Ok(new CleanupResult(cancelledCount, now));
    }

    /// <summary>
    /// Manual check-in by booking ID (for admins)
    /// </summary>
    [HttpPost("manual/{bookingId:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<CheckInResponse>> ManualCheckIn(Guid bookingId)
    {
        var booking = await _context.Bookings
            .Include(b => b.Desk)
            .FirstOrDefaultAsync(b => b.Id == bookingId);

        if (booking == null)
            return NotFound();

        if (booking.CheckedIn)
            return BadRequest(new { error = "Already checked in" });

        booking.CheckedIn = true;
        booking.CheckInTime = DateTime.UtcNow;
        
        await _context.SaveChangesAsync(default);

        return Ok(new CheckInResponse(
            booking.Id,
            booking.Desk?.Name ?? "Unknown",
            booking.StartTime,
            booking.EndTime,
            true,
            booking.CheckInTime!.Value
        ));
    }
}

public record CheckInResponse(Guid BookingId, string DeskName, DateTime StartTime, DateTime EndTime, bool CheckedIn, DateTime CheckInTime);
public record QrCodeResponse(Guid BookingId, string QrCode, string DeskName, DateTime StartTime, DateTime EndTime, bool CheckedIn, DateTime? CheckInTime);
public record CleanupResult(int CancelledBookings, DateTime ProcessedAt);
