using DeskFlow.Application.Common.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DeskFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AvatarController : ControllerBase
{
    private readonly IApplicationDbContext _context;
    private readonly IWebHostEnvironment _environment;

    public AvatarController(IApplicationDbContext context, IWebHostEnvironment environment)
    {
        _context = context;
        _environment = environment;
    }

    /// <summary>
    /// Upload avatar image for current user
    /// </summary>
    [HttpPost("upload")]
    public async Task<ActionResult<object>> UploadAvatar(IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { error = "No file uploaded" });

        if (file.Length > 2 * 1024 * 1024) // 2MB limit
            return BadRequest(new { error = "File size exceeds 2MB limit" });

        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!allowedExtensions.Contains(extension))
            return BadRequest(new { error = "Invalid file type. Allowed: JPG, PNG, GIF, WebP" });

        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId) || !Guid.TryParse(userId, out var userGuid))
            return Unauthorized();

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userGuid);
        if (user == null)
            return NotFound();

        // Create avatars directory if it doesn't exist
        var avatarsPath = Path.Combine(_environment.WebRootPath ?? "wwwroot", "avatars");
        if (!Directory.Exists(avatarsPath))
            Directory.CreateDirectory(avatarsPath);

        // Save file with user ID as filename
        var fileName = $"{userGuid}{extension}";
        var filePath = Path.Combine(avatarsPath, fileName);

        // Delete old avatar if exists
        if (!string.IsNullOrEmpty(user.AvatarUrl))
        {
            var oldPath = Path.Combine(_environment.WebRootPath ?? "wwwroot", user.AvatarUrl.TrimStart('/'));
            if (System.IO.File.Exists(oldPath))
                System.IO.File.Delete(oldPath);
        }

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        // Update user avatar URL
        user.AvatarUrl = $"/avatars/{fileName}";
        await _context.SaveChangesAsync(default);

        return Ok(new { avatarUrl = user.AvatarUrl });
    }

    /// <summary>
    /// Delete avatar for current user
    /// </summary>
    [HttpDelete]
    public async Task<ActionResult> DeleteAvatar()
    {
        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId) || !Guid.TryParse(userId, out var userGuid))
            return Unauthorized();

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userGuid);
        if (user == null)
            return NotFound();

        if (!string.IsNullOrEmpty(user.AvatarUrl))
        {
            var filePath = Path.Combine(_environment.WebRootPath ?? "wwwroot", user.AvatarUrl.TrimStart('/'));
            if (System.IO.File.Exists(filePath))
                System.IO.File.Delete(filePath);

            user.AvatarUrl = null;
            await _context.SaveChangesAsync(default);
        }

        return NoContent();
    }
}
