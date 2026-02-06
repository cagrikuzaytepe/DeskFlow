using DeskFlow.Domain.Entities;

namespace DeskFlow.Application.Common.Interfaces;

public interface IJwtService
{
    string GenerateToken(User user);
}
