using DeskFlow.Application.Common.Mappings;
using MediatR;

namespace DeskFlow.Application.Features.Maps.Queries.GetMapDetails;

public record GetMapDetailsQuery(Guid MapId) : IRequest<MapDetailsDto?>;
