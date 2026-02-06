using DeskFlow.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace DeskFlow.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<OfficeMap> OfficeMaps { get; }
    DbSet<Desk> Desks { get; }
    DbSet<Booking> Bookings { get; }
    DbSet<User> Users { get; }
    DbSet<MeetingRoom> MeetingRooms { get; }
    DbSet<RoomBooking> RoomBookings { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken);
}

