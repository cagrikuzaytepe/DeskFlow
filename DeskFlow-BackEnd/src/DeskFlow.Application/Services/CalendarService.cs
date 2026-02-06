using System.Text;

namespace DeskFlow.Application.Services;

public interface ICalendarService
{
    string GenerateBookingIcs(string bookingId, string deskName, string bookerName, DateTime startTime, DateTime endTime, string? location = null);
    string GenerateMultipleBookingsIcs(IEnumerable<BookingCalendarItem> bookings);
}

public record BookingCalendarItem(
    string BookingId,
    string DeskName,
    string BookerName,
    DateTime StartTime,
    DateTime EndTime,
    string? Location = null,
    bool IsRecurring = false,
    string? RecurrenceRule = null);

public class CalendarService : ICalendarService
{
    public string GenerateBookingIcs(string bookingId, string deskName, string bookerName, DateTime startTime, DateTime endTime, string? location = null)
    {
        var sb = new StringBuilder();
        sb.AppendLine("BEGIN:VCALENDAR");
        sb.AppendLine("VERSION:2.0");
        sb.AppendLine("PRODID:-//DeskFlow//Desk Booking//EN");
        sb.AppendLine("CALSCALE:GREGORIAN");
        sb.AppendLine("METHOD:PUBLISH");
        
        AppendEvent(sb, bookingId, deskName, bookerName, startTime, endTime, location);
        
        sb.AppendLine("END:VCALENDAR");
        return sb.ToString();
    }

    public string GenerateMultipleBookingsIcs(IEnumerable<BookingCalendarItem> bookings)
    {
        var sb = new StringBuilder();
        sb.AppendLine("BEGIN:VCALENDAR");
        sb.AppendLine("VERSION:2.0");
        sb.AppendLine("PRODID:-//DeskFlow//Desk Bookings//EN");
        sb.AppendLine("CALSCALE:GREGORIAN");
        sb.AppendLine("METHOD:PUBLISH");

        foreach (var booking in bookings)
        {
            var summary = booking.IsRecurring 
                ? $"🔄 Desk Booking: {booking.DeskName}"
                : $"Desk Booking: {booking.DeskName}";
            
            AppendEvent(sb, booking.BookingId, booking.DeskName, booking.BookerName, 
                booking.StartTime, booking.EndTime, booking.Location, summary);
        }

        sb.AppendLine("END:VCALENDAR");
        return sb.ToString();
    }

    private void AppendEvent(StringBuilder sb, string bookingId, string deskName, string bookerName, 
        DateTime startTime, DateTime endTime, string? location, string? customSummary = null)
    {
        var now = DateTime.UtcNow;
        var uid = $"{bookingId}@deskflow.local";
        var summary = customSummary ?? $"Desk Booking: {deskName}";
        var description = $"Desk booking for {bookerName}\\nDesk: {deskName}";

        sb.AppendLine("BEGIN:VEVENT");
        sb.AppendLine($"UID:{uid}");
        sb.AppendLine($"DTSTAMP:{FormatDateTime(now)}");
        sb.AppendLine($"DTSTART:{FormatDateTime(startTime)}");
        sb.AppendLine($"DTEND:{FormatDateTime(endTime)}");
        sb.AppendLine($"SUMMARY:{EscapeText(summary)}");
        sb.AppendLine($"DESCRIPTION:{EscapeText(description)}");
        sb.AppendLine($"LOCATION:{EscapeText(location ?? deskName)}");
        sb.AppendLine("STATUS:CONFIRMED");
        
        // Add reminder alarm
        sb.AppendLine("BEGIN:VALARM");
        sb.AppendLine("TRIGGER:-PT15M");
        sb.AppendLine("ACTION:DISPLAY");
        sb.AppendLine($"DESCRIPTION:Desk booking reminder: {EscapeText(deskName)}");
        sb.AppendLine("END:VALARM");
        
        sb.AppendLine("END:VEVENT");
    }

    private static string FormatDateTime(DateTime dt)
    {
        return dt.ToUniversalTime().ToString("yyyyMMddTHHmmssZ");
    }

    private static string EscapeText(string text)
    {
        return text
            .Replace("\\", "\\\\")
            .Replace(",", "\\,")
            .Replace(";", "\\;")
            .Replace("\n", "\\n");
    }
}
