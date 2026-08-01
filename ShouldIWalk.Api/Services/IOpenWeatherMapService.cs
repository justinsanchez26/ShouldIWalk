using ShouldIWalk.Api.Dtos;

namespace ShouldIWalk.Api.Services;

public interface IOpenWeatherMapService
{
    Task<WeatherResponseDto?> GetCurrentWeatherAsync(double latitude, double longitude);
    Task<List<GeocodeResultDto>> GeocodeAsync(string query);
    Task<GeocodeResultDto?> ReverseGeocodeAsync(double latitude, double longitude);
}
