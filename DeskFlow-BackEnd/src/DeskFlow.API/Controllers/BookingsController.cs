using DeskFlow.Application.Common.Interfaces;
using DeskFlow.Application.Features.Bookings.Commands.CreateBooking;
using DeskFlow.Application.Services;
using DeskFlow.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DeskFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BookingsController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IApplicationDbContext _context;
    private readonly IRecurringBookingService _recurringService;

    public BookingsController(IMediator mediator, IApplicationDbContext context, IRecurringBookingService recurringService)
    {
        _mediator = mediator;
        _context = context;
        _recurringService = recurringService;
    }

    /// <summary>
    /// Creates a new desk booking (Authenticated users)
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<Guid>> CreateBooking([FromBody] CreateBookingRequest request)
    {
        try
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized();
            }

            var command = new CreateBookingCommand(
                request.DeskId,
                userId,
                request.StartTime,
                request.EndTime
            );
            var bookingId = await _mediator.Send(command);
            return CreatedAtAction(nameof(GetBooking), new { id = bookingId }, bookingId);
        }
        catch (ValidationException ex)
        {
            return BadRequest(new { errors = ex.Errors.Select(e => e.ErrorMessage) });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { error = ex.Message });
        }
    }

    /// <summary>
    /// Creates a recurring booking series
    /// </summary>
    [HttpPost("recurring")]
    public async Task<ActionResult<RecurringBookingResponse>> CreateRecurringBooking([FromBody] CreateRecurringBookingRequest request)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized();
        }

        try
        {
            var bookings = await _recurringService.CreateRecurringBookingsAsync(
                request.DeskId,
                userId,
                request.StartTime,
                request.EndTime,
                request.RecurrenceRule,
                request.MaxOccurrences
            );

            if (!bookings.Any())
            {
                return Conflict(new { error = "No bookings could be created due to conflicts" });
            }

            return Ok(new RecurringBookingResponse(
                bookings.First().SeriesId!.Value,
                bookings.Count,
                bookings.Select(b => new BookingDto(
                    b.Id, b.DeskId, "", b.UserId, "", b.StartTime, b.EndTime,
                    b.SeriesId, b.RecurrenceRule, b.QrCode, b.CheckedIn
                )).ToList()
            ));
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    /// <summary>
    /// Cancels an entire recurring booking series
    /// </summary>
    [HttpDelete("series/{seriesId:guid}")]
    public async Task<ActionResult> CancelSeries(Guid seriesId, [FromQuery] bool futureOnly = false)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized();
        }

        // Check ownership
        var firstBooking = await _context.Bookings.FirstOrDefaultAsync(b => b.SeriesId == seriesId);
        if (firstBooking == null)
            return NotFound();

        var isAdmin = User.IsInRole("Admin");
        if (!isAdmin && firstBooking.UserId != userId)
            return Forbid();

        var count = await _recurringService.CancelSeriesAsync(seriesId, futureOnly);
        return Ok(new { cancelledCount = count });
    }

    /// <summary>
    /// Gets a booking by ID
    /// </summary>
    [HttpGet("{id:guid}")]
    public async Task<ActionResult> GetBooking(Guid id)
    {
        var booking = await _context.Bookings
            .Include(b => b.Desk)
            .Include(b => b.User)
            .FirstOrDefaultAsync(b => b.Id == id);
            
        if (booking == null)
            return NotFound();
            
        return Ok(new BookingDto(
            booking.Id,
            booking.DeskId,
            booking.Desk?.Name ?? "Unknown",
            booking.UserId,
            booking.User?.FullName ?? "Unknown",
            booking.StartTime,
            booking.EndTime,
            booking.SeriesId,
            booking.RecurrenceRule,
            booking.QrCode,
            booking.CheckedIn
        ));
    }

    /// <summary>
    /// Gets all bookings for the current user
    /// </summary>
    [HttpGet("my")]
    public async Task<ActionResult<List<BookingDto>>> GetMyBookings()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized();
        }

        var bookings = await _context.Bookings
            .Include(b => b.Desk)
            .Include(b => b.User)
            .Where(b => b.UserId == userId)
            .OrderByDescending(b => b.StartTime)
            .Select(b => new BookingDto(
                b.Id,
                b.DeskId,
                b.Desk != null ? b.Desk.Name : "Unknown",
                b.UserId,
                b.User != null ? b.User.FullName : "Unknown",
                b.StartTime,
                b.EndTime,
                b.SeriesId,
                b.RecurrenceRule,
                b.QrCode,
                b.CheckedIn
            ))
            .ToListAsync();

        return Ok(bookings);
    }

    /// <summary>
    /// Gets all bookings (Admin only)
    /// </summary>
    [HttpGet("all")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<List<BookingDto>>> GetAllBookings()
    {
        var bookings = await _context.Bookings
            .Include(b => b.Desk)
            .Include(b => b.User)
            .OrderByDescending(b => b.StartTime)
            .Select(b => new BookingDto(
                b.Id,
                b.DeskId,
                b.Desk != null ? b.Desk.Name : "Unknown",
                b.UserId,
                b.User != null ? b.User.FullName : "Unknown",
                b.StartTime,
                b.EndTime,
                b.SeriesId,
                b.RecurrenceRule,
                b.QrCode,
                b.CheckedIn
            ))
            .ToListAsync();

        return Ok(bookings);
    }

    /// <summary>
    /// Deletes all bookings and resets all desks (Admin only)
    /// </summary>
    [HttpDelete("reset")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> ResetAllBookings()
    {
        var bookings = await _context.Bookings.ToListAsync();
        _context.Bookings.RemoveRange(bookings);

        var desks = await _context.Desks.ToListAsync();
        foreach (var desk in desks)
        {
            desk.Status = DeskStatus.Available;
        }

        await _context.SaveChangesAsync(default);

        return Ok(new { 
            message = "All bookings deleted and desks reset to Available",
            bookingsDeleted = bookings.Count,
            desksReset = desks.Count
        });
    }

    /// <summary>
    /// Deletes a specific booking (Owner or Admin)
    /// </summary>
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> DeleteBooking(Guid id)
    {
        var booking = await _context.Bookings.FirstOrDefaultAsync(b => b.Id == id);
        if (booking == null)
            return NotFound();

        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        var isAdmin = User.IsInRole("Admin");
        
        if (!isAdmin && userIdClaim != booking.UserId.ToString())
        {
            return Forbid();
        }

        var desk = await _context.Desks.FirstOrDefaultAsync(d => d.Id == booking.DeskId);
        if (desk != null && booking.StartTime <= DateTime.UtcNow && booking.EndTime > DateTime.UtcNow)
        {
            desk.Status = DeskStatus.Available;
        }

        _context.Bookings.Remove(booking);
        await _context.SaveChangesAsync(default);

        return NoContent();
    }
}

public record CreateBookingRequest(Guid DeskId, DateTime StartTime, DateTime EndTime);
public record CreateRecurringBookingRequest(Guid DeskId, DateTime StartTime, DateTime EndTime, string RecurrenceRule, int MaxOccurrences = 12);
public record RecurringBookingResponse(Guid SeriesId, int BookingsCreated, List<BookingDto> Bookings);
public record BookingDto(
    Guid Id, Guid DeskId, string DeskName, Guid UserId, string UserName, 
    DateTime StartTime, DateTime EndTime,
    Guid? SeriesId = null, string? RecurrenceRule = null, string? QrCode = null, bool CheckedIn = false);

