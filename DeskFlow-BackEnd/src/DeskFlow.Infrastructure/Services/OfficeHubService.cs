using DeskFlow.Application.Common.Interfaces;
using DeskFlow.Infrastructure.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace DeskFlow.Infrastructure.Services;

public class OfficeHubService : IOfficeHubService
{
    private readonly IHubContext<OfficeHub> _hubContext;

    public OfficeHubService(IHubContext<OfficeHub> hubContext)
    {
        _hubContext = hubContext;
    }

    public async Task SendDeskUpdateAsync(Guid deskId, string status)
    {
        await _hubContext.Clients.All.SendAsync("DeskUpdate", new { deskId, status });
    }

    public async Task NotifyBookingCreatedAsync(Guid bookingId, Guid deskId, string userId)
    {
        await _hubContext.Clients.All.SendAsync("BookingCreated", new { bookingId, deskId, userId });
    }
}
