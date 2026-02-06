namespace DeskFlow.Domain.Entities;

public class OfficeMap
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation property
    public virtual ICollection<Desk> Desks { get; set; } = new List<Desk>();
    public virtual ICollection<MeetingRoom> MeetingRooms { get; set; } = new List<MeetingRoom>();
}
