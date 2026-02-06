using DeskFlow.Application.Common.Interfaces;
using DeskFlow.Domain.Entities;
using MediatR;

namespace DeskFlow.Application.Features.Maps.Commands.CreateMap;

public class CreateMapCommandHandler : IRequestHandler<CreateMapCommand, Guid>
{
    private readonly IApplicationDbContext _context;

    public CreateMapCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Guid> Handle(CreateMapCommand request, CancellationToken cancellationToken)
    {
        var map = new OfficeMap
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            ImageUrl = request.ImageUrl ?? string.Empty,
            CreatedAt = DateTime.UtcNow
        };

        _context.OfficeMaps.Add(map);
        await _context.SaveChangesAsync(cancellationToken);

        return map.Id;
    }
}
