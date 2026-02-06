using MediatR;

namespace DeskFlow.Application.Features.Bookings.Commands.CreateBooking;

public record CreateBookingCommand(
    Guid DeskId,
    Guid UserId,
    DateTime StartTime,
    DateTime EndTime
) : IRequest<Guid>;
