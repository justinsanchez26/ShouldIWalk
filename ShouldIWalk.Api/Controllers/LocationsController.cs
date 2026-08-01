using Microsoft.AspNetCore.Mvc;
using ShouldIWalk.Api.Dtos;
using ShouldIWalk.Api.Services;

namespace ShouldIWalk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LocationsController : ControllerBase
{
    private readonly ILocationService _locationService;

    public LocationsController(ILocationService locationService)
    {
        _locationService = locationService;
    }

    [HttpGet]
    public async Task<ActionResult<List<LocationDto>>> GetAll()
    {
        var locations = await _locationService.GetAllAsync();
        return Ok(locations.Select(l => new LocationDto
        {
            Id = l.Id,
            Name = l.Name,
            Latitude = l.Latitude,
            Longitude = l.Longitude,
            IsFavorite = l.IsFavorite,
            CreatedAt = l.CreatedAt
        }));
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<LocationDto>> GetById(int id)
    {
        var location = await _locationService.GetByIdAsync(id);
        if (location == null) return NotFound();

        return Ok(new LocationDto
        {
            Id = location.Id,
            Name = location.Name,
            Latitude = location.Latitude,
            Longitude = location.Longitude,
            IsFavorite = location.IsFavorite,
            CreatedAt = location.CreatedAt
        });
    }

    [HttpPost]
    public async Task<ActionResult<LocationDto>> Create([FromBody] CreateLocationDto dto)
    {
        var location = await _locationService.CreateAsync(dto.Name, dto.Latitude, dto.Longitude);
        return CreatedAtAction(nameof(GetById), new { id = location.Id }, new LocationDto
        {
            Id = location.Id,
            Name = location.Name,
            Latitude = location.Latitude,
            Longitude = location.Longitude,
            IsFavorite = location.IsFavorite,
            CreatedAt = location.CreatedAt
        });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<LocationDto>> Update(int id, [FromBody] CreateLocationDto dto)
    {
        var location = await _locationService.UpdateAsync(id, dto.Name, dto.Latitude, dto.Longitude);
        if (location == null) return NotFound();

        return Ok(new LocationDto
        {
            Id = location.Id,
            Name = location.Name,
            Latitude = location.Latitude,
            Longitude = location.Longitude,
            IsFavorite = location.IsFavorite,
            CreatedAt = location.CreatedAt
        });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _locationService.DeleteAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }

    [HttpPost("{id}/favorite")]
    public async Task<IActionResult> ToggleFavorite(int id)
    {
        var toggled = await _locationService.ToggleFavoriteAsync(id);
        if (!toggled) return NotFound();
        return Ok();
    }
}
