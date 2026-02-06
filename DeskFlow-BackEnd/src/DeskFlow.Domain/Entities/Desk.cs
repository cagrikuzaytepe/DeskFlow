using DeskFlow.Domain.Enums;

namespace DeskFlow.Domain.Entities;

public class Desk
{
    public Guid Id { get; set; }
    public Guid MapId { get; set; }
    public string Name { get; set; } = string.Empty;
    
    // Coordinates stored as separate columns for canvas rendering
    public double X { get; set; }
    public double Y { get; set; }
    public double Width { get; set; }
    public double Height { get; set; }
    
    public DeskStatus Status { get; set; } = DeskStatus.Available;

    // Navigation properties
    public virtual OfficeMap? Map { get; set; }
    public virtual ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}
