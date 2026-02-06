using MediatR;

namespace DeskFlow.Application.Features.Maps.Commands.CreateMap;

public record CreateMapCommand(string Name, string? ImageUrl = "") : IRequest<Guid>;
