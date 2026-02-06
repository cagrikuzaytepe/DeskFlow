using DeskFlow.Application.Common.Interfaces;
using DeskFlow.Application.Common.Models;
using DeskFlow.Domain.Entities;
using DeskFlow.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;



namespace DeskFlow.API.Controllers;

[ApiController]
[Route("api/admin/[controller]")]
[Authorize(Roles = "Admin")]
public class UsersController : ControllerBase
{
    private readonly IApplicationDbContext _context;

    public UsersController(IApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get all users (Admin only)
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<List<UserDto>>> GetAllUsers()
    {
        var users = await _context.Users
            .OrderByDescending(u => u.CreatedAt)
            .Select(u => new UserDto(u.Id, u.Email, u.FullName, u.Role.ToString(), u.CreatedAt, u.IsActive, u.AvatarUrl))
            .ToListAsync();

        return Ok(users);
    }

    /// <summary>
    /// Get user by ID
    /// </summary>
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<UserDto>> GetUser(Guid id)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
        if (user == null)
            return NotFound();

        return Ok(new UserDto(user.Id, user.Email, user.FullName, user.Role.ToString(), user.CreatedAt, user.IsActive, user.AvatarUrl));
    }

    /// <summary>
    /// Update user role
    /// </summary>
    [HttpPut("{id:guid}/role")]
    public async Task<ActionResult> UpdateUserRole(Guid id, [FromBody] UpdateRoleRequest request)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
        if (user == null)
            return NotFound();

        if (!Enum.TryParse<UserRole>(request.Role, out var role))
            return BadRequest(new { error = "Invalid role" });

        user.Role = role;
        await _context.SaveChangesAsync(default);

        return NoContent();
    }

    /// <summary>
    /// Activate or deactivate user
    /// </summary>
    [HttpPut("{id:guid}/status")]
    public async Task<ActionResult> UpdateUserStatus(Guid id, [FromBody] UpdateStatusRequest request)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
        if (user == null)
            return NotFound();

        user.IsActive = request.IsActive;
        await _context.SaveChangesAsync(default);

        return NoContent();
    }

    /// <summary>
    /// Delete user
    /// </summary>
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> DeleteUser(Guid id)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
        if (user == null)
            return NotFound();

        // Don't allow deleting yourself
        var currentUserId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (currentUserId == id.ToString())
            return BadRequest(new { error = "Cannot delete your own account" });

        _context.Users.Remove(user);
        await _context.SaveChangesAsync(default);

        return NoContent();
    }
}


