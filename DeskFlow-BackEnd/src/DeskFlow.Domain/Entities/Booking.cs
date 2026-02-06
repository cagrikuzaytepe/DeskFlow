namespace DeskFlow.Domain.Entities;

public class Booking
{
    public Guid Id { get; set; }
    public Guid DeskId { get; set; }
    public Guid UserId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Recurring bookings support
    public string? RecurrenceRule { get; set; } // RFC 5545 RRULE format: FREQ=WEEKLY;BYDAY=MO,TU,WE
    public Guid? SeriesId { get; set; } // Groups all bookings in a recurring series
    public bool IsRecurring => !string.IsNullOrEmpty(RecurrenceRule) || SeriesId.HasValue;

    // QR Check-in support
    public bool CheckedIn { get; set; } = false;
    public DateTime? CheckInTime { get; set; }
    public string? QrCode { get; set; }
    public bool AutoCancelled { get; set; } = false; // Set to true when auto-cancelled due to no-show

    // Navigation properties
    public virtual Desk? Desk { get; set; }
    public virtual User? User { get; set; }
}
