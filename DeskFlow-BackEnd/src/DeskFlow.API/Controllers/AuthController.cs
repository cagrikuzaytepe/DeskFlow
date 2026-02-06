using System.Security.Cryptography;
using System.Text;
using DeskFlow.Application.Common.Interfaces;
using DeskFlow.Application.Common.Models;
using DeskFlow.Domain.Entities;
using DeskFlow.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;



namespace DeskFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IApplicationDbContext _context;
    private readonly IJwtService _jwtService;

    public AuthController(IApplicationDbContext context, IJwtService jwtService)
    {
        _context = context;
        _jwtService = jwtService;
    }

    /// <summary>
    /// Register a new user (Admin can create any role, public can only register as Employee)
    /// </summary>
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register([FromBody] RegisterRequest request)
    {
        // Check if email already exists
        if (await _context.Users.AnyAsync(u => u.Email.ToLower() == request.Email.ToLower()))
        {
            return BadRequest(new { error = "Email already registered" });
        }

        // Determine role - only admins can create admin users
        var role = UserRole.Employee;
        if (request.Role == "Admin")
        {
            // Check if any admin exists - first admin can be created without auth
            var adminExists = await _context.Users.AnyAsync(u => u.Role == UserRole.Admin);
            if (adminExists)
            {
                // Only existing admin can create new admin
                var currentUserRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
                if (currentUserRole != "Admin")
                {
                    return Forbid();
                }
            }
            role = UserRole.Admin;
        }

        var user = new User
        {
            Id = Guid.NewGuid(),
            Email = request.Email.ToLower(),
            PasswordHash = HashPassword(request.Password),
            FullName = request.FullName,
            Role = role,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync(default);

        var token = _jwtService.GenerateToken(user);

        return Ok(new AuthResponse(
            token,
            user.Id,
            user.Email,
            user.FullName,
            user.Role.ToString(),
            user.AvatarUrl
        ));
    }

    /// <summary>
    /// Login with email and password
    /// </summary>
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest request)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Email.ToLower() == request.Email.ToLower());

        if (user == null || !VerifyPassword(request.Password, user.PasswordHash))
        {
            return Unauthorized(new { error = "Invalid email or password" });
        }

        if (!user.IsActive)
        {
            return Unauthorized(new { error = "Account is deactivated" });
        }

        var token = _jwtService.GenerateToken(user);

        return Ok(new AuthResponse(
            token,
            user.Id,
            user.Email,
            user.FullName,
            user.Role.ToString(),
            user.AvatarUrl
        ));
    }

    /// <summary>
    /// Get current user info
    /// </summary>
    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<UserDto>> GetCurrentUser()
    {
        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId) || !Guid.TryParse(userId, out var userGuid))
        {
            return Unauthorized();
        }

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userGuid);
        if (user == null)
        {
            return NotFound();
        }

        return Ok(new UserDto(
            user.Id,
            user.Email,
            user.FullName,
            user.Role.ToString(),
            user.CreatedAt,
            user.IsActive,
            user.AvatarUrl
        ));
    }

    private static string HashPassword(string password)
    {
        using var sha256 = SHA256.Create();
        var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
        return Convert.ToBase64String(hashedBytes);
    }

    private static bool VerifyPassword(string password, string hash)
    {
        return HashPassword(password) == hash;
    }
}

// DTOs

