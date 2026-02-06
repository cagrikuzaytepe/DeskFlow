using DeskFlow.Application.Common.Interfaces;
using DeskFlow.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DeskFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly IApplicationDbContext _context;

    public AdminController(IApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get aggregated system statistics
    /// </summary>
    [HttpGet("analytics/stats")]
    public async Task<ActionResult<AdminStatsDto>> GetStats()
    {
        var now = DateTime.UtcNow;

        var totalUsers = await _context.Users.CountAsync();
        var totalBookings = await _context.Bookings.CountAsync();
        var totalDesks = await _context.Desks.CountAsync();
        
        var activeBookings = await _context.Bookings
            .Where(b => b.StartTime <= now && b.EndTime > now && !b.AutoCancelled)
            .CountAsync();

        var occupancyRate = totalDesks > 0 ? (double)activeBookings / totalDesks * 100 : 0;

        return Ok(new AdminStatsDto(
            totalUsers,
            totalBookings,
            totalDesks,
            activeBookings,
            Math.Round(occupancyRate, 1)
        ));
    }

    /// <summary>
    /// Get daily booking counts for the last 7 days
    /// </summary>
    [HttpGet("analytics/occupancy")]
    public async Task<ActionResult<List<OccupancyTrendDto>>> GetOccupancyTrends([FromQuery] int days = 7)
    {
        var endDate = DateTime.UtcNow.Date.AddDays(1); // Include today
        var startDate = endDate.AddDays(-days);

        var bookings = await _context.Bookings
            .Where(b => b.StartTime >= startDate && b.StartTime < endDate && !b.AutoCancelled)
            .GroupBy(b => b.StartTime.Date)
            .Select(g => new { Date = g.Key, Count = g.Count() })
            .ToListAsync();

        var result = new List<OccupancyTrendDto>();
        for (var i = 0; i < days; i++)
        {
            var date = startDate.AddDays(i);
            var booking = bookings.FirstOrDefault(b => b.Date == date);
            result.Add(new OccupancyTrendDto(
                date.ToString("MMM dd"),
                booking?.Count ?? 0
            ));
        }

        return Ok(result);
    }

    /// <summary>
    /// Get top 5 most booked desks
    /// </summary>
    [HttpGet("analytics/desks")]
    public async Task<ActionResult<List<PopularDeskDto>>> GetPopularDesks([FromQuery] int count = 5)
    {
        var popularDesks = await _context.Bookings
            .Where(b => !b.AutoCancelled)
            .GroupBy(b => b.DeskId)
            .Select(g => new { DeskId = g.Key, Count = g.Count() })
            .OrderByDescending(x => x.Count)
            .Take(count)
            .ToListAsync();

        var deskIds = popularDesks.Select(x => x.DeskId).ToList();
        var desks = await _context.Desks
            .Where(d => deskIds.Contains(d.Id))
            .ToDictionaryAsync(d => d.Id, d => d.Name);

        var result = popularDesks
            .Select(x => new PopularDeskDto(
                desks.ContainsKey(x.DeskId) ? desks[x.DeskId] : "Unknown",
                x.Count
            ))
            .ToList();

        return Ok(result);
    }
}

public record AdminStatsDto(int TotalUsers, int TotalBookings, int TotalDesks, int ActiveBookings, double OccupancyRate);
public record OccupancyTrendDto(string Date, int Bookings);
public record PopularDeskDto(string DeskName, int Bookings);
