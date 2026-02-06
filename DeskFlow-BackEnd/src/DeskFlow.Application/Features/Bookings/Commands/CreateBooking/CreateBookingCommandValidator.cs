using FluentValidation;

namespace DeskFlow.Application.Features.Bookings.Commands.CreateBooking;

public class CreateBookingCommandValidator : AbstractValidator<CreateBookingCommand>
{
    public CreateBookingCommandValidator()
    {
        RuleFor(x => x.DeskId)
            .NotEmpty()
            .WithMessage("DeskId is required.");

        RuleFor(x => x.UserId)
            .NotEmpty()
            .WithMessage("UserId is required.");

        RuleFor(x => x.StartTime)
            .NotEmpty()
            .WithMessage("StartTime is required.")
            .LessThan(x => x.EndTime)
            .WithMessage("StartTime must be before EndTime.");

        RuleFor(x => x.EndTime)
            .NotEmpty()
            .WithMessage("EndTime is required.")
            .GreaterThan(DateTime.UtcNow)
            .WithMessage("EndTime must be in the future.");
    }
}
