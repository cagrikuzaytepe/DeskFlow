namespace DeskFlow.Domain.Entities;

public class RoomBooking
{
    public Guid Id { get; set; }
    public Guid RoomId { get; set; }
    public Guid UserId { get; set; }
    public string Title { get; set; } = string.Empty;
    public int AttendeeCount { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public MeetingRoom Room { get; set; } = null!;
    public User User { get; set; } = null!;
}
