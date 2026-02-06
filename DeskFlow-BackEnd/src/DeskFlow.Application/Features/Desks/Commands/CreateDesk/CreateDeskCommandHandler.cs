using DeskFlow.Application.Common.Interfaces;
using DeskFlow.Domain.Entities;
using DeskFlow.Domain.Enums;
using MediatR;

namespace DeskFlow.Application.Features.Desks.Commands.CreateDesk;

public class CreateDeskCommandHandler : IRequestHandler<CreateDeskCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    private readonly IOfficeHubService _hubService;

    public CreateDeskCommandHandler(IApplicationDbContext context, IOfficeHubService hubService)
    {
        _context = context;
        _hubService = hubService;
    }

    public async Task<Guid> Handle(CreateDeskCommand request, CancellationToken cancellationToken)
    {
        var desk = new Desk
        {
            Id = Guid.NewGuid(),
            MapId = request.MapId,
            Name = request.Name,
            X = request.X,
            Y = request.Y,
            Width = request.Width,
            Height = request.Height,
            Status = DeskStatus.Available
        };

        _context.Desks.Add(desk);
        await _context.SaveChangesAsync(cancellationToken);

        // Notify all clients about new desk
        await _hubService.SendDeskUpdateAsync(desk.Id, desk.Status.ToString());

        return desk.Id;
    }
}
