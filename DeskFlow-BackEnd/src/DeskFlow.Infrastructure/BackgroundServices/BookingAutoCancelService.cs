using DeskFlow.Application.Common.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace DeskFlow.Infrastructure.BackgroundServices;

/// <summary>
/// Background service that auto-cancels bookings if user doesn't check in within 15 minutes
/// Runs every minute to check for expired bookings
/// </summary>
public class BookingAutoCancelService : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<BookingAutoCancelService> _logger;
    private readonly TimeSpan _checkInterval = TimeSpan.FromMinutes(1);
    private readonly TimeSpan _noshowThreshold = TimeSpan.FromMinutes(15);

    public BookingAutoCancelService(
        IServiceProvider serviceProvider,
        ILogger<BookingAutoCancelService> logger)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Booking Auto-Cancel Service started");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await CancelNoShowBookingsAsync(stoppingToken);
                await Task.Delay(_checkInterval, stoppingToken);
            }
            catch (OperationCanceledException)
            {
                // Normal shutdown, ignore
                break;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in Booking Auto-Cancel Service");
                // Prevent tight loop in case of persistent error
                try { await Task.Delay(TimeSpan.FromMinutes(1), stoppingToken); } catch { }
            }
        }

        _logger.LogInformation("Booking Auto-Cancel Service stopped");
    }

    private async Task CancelNoShowBookingsAsync(CancellationToken cancellationToken)
    {
        using var scope = _serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<IApplicationDbContext>();

        var now = DateTime.UtcNow;
        var threshold = now - _noshowThreshold;

        // Find bookings that:
        // 1. Started more than 15 minutes ago
        // 2. Haven't ended yet
        // 3. Haven't been checked in
        // 4. Haven't already been auto-cancelled (we mark with a special status)
        var noShowBookings = await context.Bookings
            .Where(b => b.StartTime <= threshold 
                     && b.EndTime > now 
                     && !b.CheckedIn
                     && !b.AutoCancelled)
            .ToListAsync(cancellationToken);

        if (noShowBookings.Count == 0)
            return;

        foreach (var booking in noShowBookings)
        {
            booking.AutoCancelled = true;
            _logger.LogInformation(
                "Auto-cancelled booking {BookingId} for desk {DeskId} - no check-in after {Minutes} minutes",
                booking.Id, booking.DeskId, _noshowThreshold.TotalMinutes);
        }

        await context.SaveChangesAsync(cancellationToken);
        _logger.LogInformation("Auto-cancelled {Count} no-show bookings", noShowBookings.Count);
    }
}
