using MediatR;

namespace DeskFlow.Application.Features.Desks.Commands.CreateDesk;

public record CreateDeskCommand(
    Guid MapId,
    string Name,
    double X,
    double Y,
    double Width,
    double Height
) : IRequest<Guid>;
