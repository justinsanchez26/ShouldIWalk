using Microsoft.AspNetCore.Mvc;
using ShouldIWalk.Api.Dtos;
using ShouldIWalk.Api.Services;

namespace ShouldIWalk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class WeatherController : ControllerBase
{
    private readonly IOpenWeatherMapService _weatherService;
    private readonly IWalkabilityScoreService _scoreService;

    public WeatherController(IOpenWeatherMapService weatherService, IWalkabilityScoreService scoreService)
    {
        _weatherService = weatherService;
        _scoreService = scoreService;
    }

    [HttpGet("{lat}/{lng}")]
    public async Task<ActionResult<WalkabilityScoreDto>> GetWeather(double lat, double lng)
    {
        var weather = await _weatherService.GetCurrentWeatherAsync(lat, lng);
        if (weather == null) return BadRequest("Unable to fetch weather data");

        var score = _scoreService.Calculate(weather);
        return Ok(score);
    }

    [HttpGet("geocode")]
    public async Task<ActionResult<List<GeocodeResultDto>>> Geocode([FromQuery] string q)
    {
        if (string.IsNullOrWhiteSpace(q)) return BadRequest("Query is required");
        var results = await _weatherService.GeocodeAsync(q);
        return Ok(results);
    }

    [HttpGet("reverse-geocode")]
    public async Task<ActionResult<GeocodeResultDto>> ReverseGeocode([FromQuery] double lat, [FromQuery] double lng)
    {
        var result = await _weatherService.ReverseGeocodeAsync(lat, lng);
        if (result == null) return NotFound();
        return Ok(result);
    }
}
