using DeskFlow.Application.Common.Interfaces;
using DeskFlow.Domain.Entities;
using DeskFlow.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace DeskFlow.Application.Features.Bookings.Commands.CreateBooking;

public class CreateBookingCommandHandler : IRequestHandler<CreateBookingCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    private readonly IOfficeHubService _hubService;
    private readonly IValidator<CreateBookingCommand> _validator;

    public CreateBookingCommandHandler(
        IApplicationDbContext context,
        IOfficeHubService hubService,
        IValidator<CreateBookingCommand> validator)
    {
        _context = context;
        _hubService = hubService;
        _validator = validator;
    }

    public async Task<Guid> Handle(CreateBookingCommand request, CancellationToken cancellationToken)
    {
        // Validate the command
        var validationResult = await _validator.ValidateAsync(request, cancellationToken);
        if (!validationResult.IsValid)
        {
            throw new ValidationException(validationResult.Errors);
        }

        // Check if the desk exists
        var desk = await _context.Desks
            .FirstOrDefaultAsync(d => d.Id == request.DeskId, cancellationToken);

        if (desk == null)
        {
            throw new InvalidOperationException($"Desk with ID {request.DeskId} not found.");
        }

        // Check if user exists
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == request.UserId, cancellationToken);

        if (user == null)
        {
            throw new InvalidOperationException("User not found.");
        }

        // Check if desk is available for the requested time slot
        var conflictingBooking = await _context.Bookings
            .AnyAsync(b =>
                b.DeskId == request.DeskId &&
                b.StartTime < request.EndTime &&
                b.EndTime > request.StartTime,
                cancellationToken);

        if (conflictingBooking)
        {
            throw new InvalidOperationException("Desk is already booked for the requested time slot.");
        }

        // Create the booking
        var booking = new Booking
        {
            Id = Guid.NewGuid(),
            DeskId = request.DeskId,
            UserId = request.UserId,
            StartTime = request.StartTime,
            EndTime = request.EndTime,
            CreatedAt = DateTime.UtcNow
        };

        _context.Bookings.Add(booking);

        // Update desk status if booking is for current time
        if (request.StartTime <= DateTime.UtcNow && request.EndTime > DateTime.UtcNow)
        {
            desk.Status = DeskStatus.Booked;
        }

        await _context.SaveChangesAsync(cancellationToken);

        // Publish SignalR event to notify all clients
        await _hubService.SendDeskUpdateAsync(desk.Id, desk.Status.ToString());
        await _hubService.NotifyBookingCreatedAsync(booking.Id, desk.Id, user.FullName);

        return booking.Id;
    }
}
