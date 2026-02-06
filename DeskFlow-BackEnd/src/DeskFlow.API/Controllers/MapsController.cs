using DeskFlow.Application.Common.Mappings;
using DeskFlow.Application.Features.Desks.Commands.CreateDesk;
using DeskFlow.Application.Features.Maps.Commands.CreateMap;
using DeskFlow.Application.Features.Maps.Queries.GetMapDetails;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DeskFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MapsController : ControllerBase
{
    private readonly IMediator _mediator;

    public MapsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    /// <summary>
    /// Creates a new office map (Admin only)
    /// </summary>
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<Guid>> CreateMap([FromBody] CreateMapRequest request)
    {
        var command = new CreateMapCommand(request.Name, request.ImageUrl);
        var mapId = await _mediator.Send(command);
        return CreatedAtAction(nameof(GetMapDetails), new { id = mapId }, mapId);
    }

    /// <summary>
    /// Gets map details including all desk coordinates (Authenticated users)
    /// </summary>
    [HttpGet("{id:guid}")]
    [Authorize]
    public async Task<ActionResult<MapDetailsDto>> GetMapDetails(Guid id)
    {
        var query = new GetMapDetailsQuery(id);
        var result = await _mediator.Send(query);

        if (result == null)
            return NotFound();

        return Ok(result);
    }

    /// <summary>
    /// Creates a new desk on the specified map (Admin only)
    /// </summary>
    [HttpPost("{mapId:guid}/desks")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<Guid>> CreateDesk(Guid mapId, [FromBody] CreateDeskRequest request)
    {
        var command = new CreateDeskCommand(
            mapId,
            request.Name,
            request.X,
            request.Y,
            request.Width,
            request.Height
        );
        var deskId = await _mediator.Send(command);
        return CreatedAtAction(nameof(GetMapDetails), new { id = mapId }, deskId);
    }

    /// <summary>
    /// Deletes a desk (Admin only)
    /// </summary>
    [HttpDelete("{mapId:guid}/desks/{deskId:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> DeleteDesk(Guid mapId, Guid deskId)
    {
        // TODO: Implement delete desk command
        return NoContent();
    }
}

public record CreateMapRequest(string Name, string? ImageUrl = "");
public record CreateDeskRequest(string Name, double X, double Y, double Width, double Height);
