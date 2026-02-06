using DeskFlow.Application.Common.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DeskFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TeamController : ControllerBase
{
    private readonly IApplicationDbContext _context;

    public TeamController(IApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Gets all team members with their current desk assignments
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<List<TeamMemberDto>>> GetTeamMembers()
    {
        var now = DateTime.UtcNow;

        // Get all active users with their current bookings
        var users = await _context.Users
            .Where(u => u.IsActive)
            .Select(u => new
            {
                u.Id,
                u.FullName,
                u.Email,
                u.Role,
                CurrentBooking = u.Bookings
                    .Where(b => b.StartTime <= now && b.EndTime > now)
                    .OrderByDescending(b => b.StartTime)
                    .Select(b => new { b.Desk!.Name })
                    .FirstOrDefault(),
                BookingsCount = u.Bookings.Count
            })
            .ToListAsync();

        var teamMembers = users.Select(u => new TeamMemberDto(
            u.Id,
            u.FullName,
            u.Email,
            u.Role.ToString(),
            u.CurrentBooking?.Name,
            u.BookingsCount
        )).ToList();

        return Ok(teamMembers);
    }
}

public record TeamMemberDto(Guid Id, string FullName, string Email, string Role, string? CurrentDesk, int BookingsCount);
