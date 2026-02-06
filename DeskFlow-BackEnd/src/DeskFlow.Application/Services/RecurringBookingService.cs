using DeskFlow.Application.Common.Interfaces;
using DeskFlow.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace DeskFlow.Application.Services;

public interface IRecurringBookingService
{
    Task<List<Booking>> CreateRecurringBookingsAsync(
        Guid deskId,
        Guid userId,
        DateTime startTime,
        DateTime endTime,
        string recurrenceRule,
        int maxOccurrences = 12,
        CancellationToken cancellationToken = default);
    
    Task<int> CancelSeriesAsync(Guid seriesId, bool cancelFutureOnly, CancellationToken cancellationToken = default);
    
    List<DateTime> ParseRecurrenceDates(string recurrenceRule, DateTime startDate, int maxOccurrences);
}

public class RecurringBookingService : IRecurringBookingService
{
    private readonly IApplicationDbContext _context;

    public RecurringBookingService(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<Booking>> CreateRecurringBookingsAsync(
        Guid deskId,
        Guid userId,
        DateTime startTime,
        DateTime endTime,
        string recurrenceRule,
        int maxOccurrences = 12,
        CancellationToken cancellationToken = default)
    {
        var seriesId = Guid.NewGuid();
        var duration = endTime - startTime;
        var dates = ParseRecurrenceDates(recurrenceRule, startTime, maxOccurrences);
        var bookings = new List<Booking>();

        foreach (var date in dates)
        {
            var bookingStart = date;
            var bookingEnd = date.Add(duration);

            // Check for conflicts
            var hasConflict = await _context.Bookings.AnyAsync(b =>
                b.DeskId == deskId &&
                b.StartTime < bookingEnd &&
                b.EndTime > bookingStart,
                cancellationToken);

            if (hasConflict) continue; // Skip conflicting dates

            var booking = new Booking
            {
                Id = Guid.NewGuid(),
                DeskId = deskId,
                UserId = userId,
                StartTime = bookingStart,
                EndTime = bookingEnd,
                RecurrenceRule = recurrenceRule,
                SeriesId = seriesId,
                QrCode = Guid.NewGuid().ToString("N")[..8].ToUpper(),
                CreatedAt = DateTime.UtcNow
            };

            _context.Bookings.Add(booking);
            bookings.Add(booking);
        }

        await _context.SaveChangesAsync(cancellationToken);
        return bookings;
    }

    public async Task<int> CancelSeriesAsync(Guid seriesId, bool cancelFutureOnly, CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        
        var bookingsToCancel = await _context.Bookings
            .Where(b => b.SeriesId == seriesId)
            .Where(b => !cancelFutureOnly || b.StartTime > now)
            .ToListAsync(cancellationToken);

        foreach (var booking in bookingsToCancel)
        {
            _context.Bookings.Remove(booking);
        }

        await _context.SaveChangesAsync(cancellationToken);
        return bookingsToCancel.Count;
    }

    public List<DateTime> ParseRecurrenceDates(string recurrenceRule, DateTime startDate, int maxOccurrences)
    {
        var dates = new List<DateTime> { startDate };
        var parts = recurrenceRule.Split(';')
            .Select(p => p.Split('='))
            .Where(p => p.Length == 2)
            .ToDictionary(p => p[0].ToUpper(), p => p[1].ToUpper());

        if (!parts.TryGetValue("FREQ", out var freq))
            return dates;

        var count = maxOccurrences;
        if (parts.TryGetValue("COUNT", out var countStr) && int.TryParse(countStr, out var parsedCount))
            count = Math.Min(parsedCount, maxOccurrences);

        var interval = 1;
        if (parts.TryGetValue("INTERVAL", out var intervalStr) && int.TryParse(intervalStr, out var parsedInterval))
            interval = parsedInterval;

        var current = startDate;

        switch (freq)
        {
            case "DAILY":
                for (int i = 1; i < count; i++)
                {
                    current = current.AddDays(interval);
                    dates.Add(current);
                }
                break;

            case "WEEKLY":
                if (parts.TryGetValue("BYDAY", out var byDay))
                {
                    var daysOfWeek = ParseDaysOfWeek(byDay);
                    var endDate = startDate.AddDays(7 * count * interval);
                    current = startDate;

                    while (current <= endDate && dates.Count < count)
                    {
                        current = current.AddDays(1);
                        if (daysOfWeek.Contains(current.DayOfWeek))
                        {
                            dates.Add(current);
                        }
                    }
                }
                else
                {
                    for (int i = 1; i < count; i++)
                    {
                        current = current.AddDays(7 * interval);
                        dates.Add(current);
                    }
                }
                break;

            case "MONTHLY":
                for (int i = 1; i < count; i++)
                {
                    current = current.AddMonths(interval);
                    dates.Add(current);
                }
                break;
        }

        return dates.Take(maxOccurrences).ToList();
    }

    private HashSet<DayOfWeek> ParseDaysOfWeek(string byDay)
    {
        var map = new Dictionary<string, DayOfWeek>
        {
            {"MO", DayOfWeek.Monday},
            {"TU", DayOfWeek.Tuesday},
            {"WE", DayOfWeek.Wednesday},
            {"TH", DayOfWeek.Thursday},
            {"FR", DayOfWeek.Friday},
            {"SA", DayOfWeek.Saturday},
            {"SU", DayOfWeek.Sunday}
        };

        return byDay.Split(',')
            .Where(d => map.ContainsKey(d.Trim()))
            .Select(d => map[d.Trim()])
            .ToHashSet();
    }
}
