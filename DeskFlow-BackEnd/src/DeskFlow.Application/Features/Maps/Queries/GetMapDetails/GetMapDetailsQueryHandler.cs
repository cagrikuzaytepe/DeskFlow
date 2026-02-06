using AutoMapper;
using DeskFlow.Application.Common.Interfaces;
using DeskFlow.Application.Common.Mappings;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace DeskFlow.Application.Features.Maps.Queries.GetMapDetails;

public class GetMapDetailsQueryHandler : IRequestHandler<GetMapDetailsQuery, MapDetailsDto?>
{
    private readonly IApplicationDbContext _context;
    private readonly IMapper _mapper;

    public GetMapDetailsQueryHandler(IApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<MapDetailsDto?> Handle(GetMapDetailsQuery request, CancellationToken cancellationToken)
    {
        var now = DateTime.UtcNow;
        
        var map = await _context.OfficeMaps
            .Include(m => m.Desks)
            .FirstOrDefaultAsync(m => m.Id == request.MapId, cancellationToken);

        if (map == null)
            return null;

        // Get active bookings for all desks in this map with user info
        var activeBookings = await _context.Bookings
            .Include(b => b.User)
            .Where(b => b.Desk.MapId == request.MapId && b.StartTime <= now && b.EndTime > now)
            .ToListAsync(cancellationToken);

        var bookingsByDesk = activeBookings.ToDictionary(b => b.DeskId, b => b);

        var desks = map.Desks.Select(d => {
            var booking = bookingsByDesk.GetValueOrDefault(d.Id);
            CurrentBookerDto? currentBooker = null;
            
            if (booking?.User != null)
            {
                currentBooker = new CurrentBookerDto(booking.User.FullName, booking.User.AvatarUrl);
            }

            return new DeskDto(
                d.Id,
                d.MapId,
                d.Name,
                d.X,
                d.Y,
                d.Width,
                d.Height,
                d.Status.ToString(),
                currentBooker
            );
        }).ToList();

        return new MapDetailsDto(
            map.Id,
            map.Name,
            map.ImageUrl,
            map.CreatedAt,
            desks
        );
    }
}
