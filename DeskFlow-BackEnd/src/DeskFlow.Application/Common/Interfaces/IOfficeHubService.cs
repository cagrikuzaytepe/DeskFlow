namespace DeskFlow.Application.Common.Interfaces;

public interface IOfficeHubService
{
    Task SendDeskUpdateAsync(Guid deskId, string status);
    Task NotifyBookingCreatedAsync(Guid bookingId, Guid deskId, string userId);
}
