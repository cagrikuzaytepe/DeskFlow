using AutoMapper;
using DeskFlow.Domain.Entities;

namespace DeskFlow.Application.Common.Mappings;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        // OfficeMap mappings
        CreateMap<OfficeMap, MapDto>();
        CreateMap<OfficeMap, MapDetailsDto>();

        // Desk mappings
        CreateMap<Desk, DeskDto>();

        // Booking mappings
        CreateMap<Booking, BookingDto>();
    }
}

// DTOs
public record MapDto(Guid Id, string Name, string ImageUrl, DateTime CreatedAt);

public record MapDetailsDto(
    Guid Id, 
    string Name, 
    string ImageUrl, 
    DateTime CreatedAt,
    List<DeskDto> Desks);

public record DeskDto(
    Guid Id, 
    Guid MapId, 
    string Name, 
    double X, 
    double Y, 
    double Width, 
    double Height, 
    string Status,
    CurrentBookerDto? CurrentBooker = null);

public record CurrentBookerDto(string FullName, string? AvatarUrl);

public record BookingDto(
    Guid Id, 
    Guid DeskId, 
    string UserId, 
    DateTime StartTime, 
    DateTime EndTime);
