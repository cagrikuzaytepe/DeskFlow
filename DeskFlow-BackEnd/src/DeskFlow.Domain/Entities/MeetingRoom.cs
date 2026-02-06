namespace DeskFlow.Domain.Entities;

public class MeetingRoom
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int Capacity { get; set; }
    public bool HasProjector { get; set; }
    public bool HasWhiteboard { get; set; }
    public bool HasVideoConference { get; set; }
    public Guid MapId { get; set; }
    public double X { get; set; }
    public double Y { get; set; }
    public double Width { get; set; }
    public double Height { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public OfficeMap Map { get; set; } = null!;
    public ICollection<RoomBooking> Bookings { get; set; } = new List<RoomBooking>();
}
