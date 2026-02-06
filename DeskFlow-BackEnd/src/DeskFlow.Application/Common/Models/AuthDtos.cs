using System;

namespace DeskFlow.Application.Common.Models;

public record RegisterRequest(string Email, string Password, string FullName, string? Role = "Employee");
public record LoginRequest(string Email, string Password);
public record AuthResponse(string Token, Guid UserId, string Email, string FullName, string Role, string? AvatarUrl);
public record UserDto(Guid Id, string Email, string FullName, string Role, DateTime CreatedAt, bool IsActive, string? AvatarUrl);
public record UpdateRoleRequest(string Role);
public record UpdateStatusRequest(bool IsActive);
