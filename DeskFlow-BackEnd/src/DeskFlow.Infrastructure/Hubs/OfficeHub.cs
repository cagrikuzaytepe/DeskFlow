using Microsoft.AspNetCore.SignalR;

namespace DeskFlow.Infrastructure.Hubs;

public class OfficeHub : Hub
{
    public async Task JoinMapGroup(string mapId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"map-{mapId}");
    }

    public async Task LeaveMapGroup(string mapId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"map-{mapId}");
    }

    public async Task SendDeskUpdate(Guid deskId, string status)
    {
        await Clients.All.SendAsync("DeskUpdate", new { deskId, status });
    }

    public async Task NotifyBookingCreated(Guid bookingId, Guid deskId, string userId)
    {
        await Clients.All.SendAsync("BookingCreated", new { bookingId, deskId, userId });
    }

    public override async Task OnConnectedAsync()
    {
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        await base.OnDisconnectedAsync(exception);
    }
}
