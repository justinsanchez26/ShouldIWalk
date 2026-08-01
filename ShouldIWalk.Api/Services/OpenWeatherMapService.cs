using System.Text.Json;
using ShouldIWalk.Api.Dtos;

namespace ShouldIWalk.Api.Services;

public class OpenWeatherMapService : IOpenWeatherMapService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _config;
    private readonly ILogger<OpenWeatherMapService> _logger;

    public OpenWeatherMapService(HttpClient httpClient, IConfiguration config, ILogger<OpenWeatherMapService> logger)
    {
        _httpClient = httpClient;
        _config = config;
        _logger = logger;
    }

    public async Task<WeatherResponseDto?> GetCurrentWeatherAsync(double latitude, double longitude)
    {
        try
        {
            var apiKey = _config["OpenWeatherMap:ApiKey"];
            var url = $"https://api.openweathermap.org/data/2.5/weather?lat={latitude}&lon={longitude}&appid={apiKey}&units=metric";

            var response = await _httpClient.GetAsync(url);
            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning("OpenWeatherMap API returned {StatusCode}", response.StatusCode);
                return null;
            }

            var json = await response.Content.ReadAsStringAsync();
            var data = JsonSerializer.Deserialize<JsonElement>(json);

            var main = data.GetProperty("main");
            var wind = data.GetProperty("wind");
            var weather = data.GetProperty("weather")[0];
            var rain = data.TryGetProperty("rain", out var rainProp) && rainProp.TryGetProperty("1h", out var rain1h)
                ? (int)(rain1h.GetDouble() * 100) / 10
                : 0;

            return new WeatherResponseDto
            {
                Temperature = Math.Round(main.GetProperty("temp").GetDouble(), 1),
                FeelsLike = Math.Round(main.GetProperty("feels_like").GetDouble(), 1),
                Humidity = main.GetProperty("humidity").GetInt32(),
                WindSpeed = Math.Round(wind.GetProperty("speed").GetDouble() * 3.6, 1),
                RainProbability = Math.Min(rain, 100),
                Condition = weather.GetProperty("description").GetString() ?? "",
                Icon = weather.GetProperty("icon").GetString() ?? "",
                Timestamp = DateTime.UtcNow
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching weather for ({Lat}, {Lng})", latitude, longitude);
            return null;
        }
    }

    public async Task<List<GeocodeResultDto>> GeocodeAsync(string query)
    {
        try
        {
            var apiKey = _config["OpenWeatherMap:ApiKey"];
            var url = $"https://api.openweathermap.org/geo/1.0/direct?q={Uri.EscapeDataString(query)}&limit=5&appid={apiKey}";

            var response = await _httpClient.GetAsync(url);
            if (!response.IsSuccessStatusCode) return new List<GeocodeResultDto>();

            var json = await response.Content.ReadAsStringAsync();
            var data = JsonSerializer.Deserialize<JsonElement>(json);

            var results = new List<GeocodeResultDto>();
            foreach (var item in data.EnumerateArray())
            {
                results.Add(new GeocodeResultDto
                {
                    Name = item.GetProperty("name").GetString() ?? "",
                    Latitude = item.GetProperty("lat").GetDouble(),
                    Longitude = item.GetProperty("lon").GetDouble(),
                    Country = item.TryGetProperty("country", out var c) ? c.GetString() ?? "" : "",
                    State = item.TryGetProperty("state", out var s) ? s.GetString() ?? "" : ""
                });
            }
            return results;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error geocoding query: {Query}", query);
            return new List<GeocodeResultDto>();
        }
    }

    public async Task<GeocodeResultDto?> ReverseGeocodeAsync(double latitude, double longitude)
    {
        try
        {
            var apiKey = _config["OpenWeatherMap:ApiKey"];
            var url = $"https://api.openweathermap.org/geo/1.0/reverse?lat={latitude}&lon={longitude}&limit=1&appid={apiKey}";

            var response = await _httpClient.GetAsync(url);
            if (!response.IsSuccessStatusCode) return null;

            var json = await response.Content.ReadAsStringAsync();
            var data = JsonSerializer.Deserialize<JsonElement>(json);

            var item = data.EnumerateArray().FirstOrDefault();
            if (item.ValueKind == JsonValueKind.Undefined) return null;

            return new GeocodeResultDto
            {
                Name = item.GetProperty("name").GetString() ?? "",
                Latitude = item.GetProperty("lat").GetDouble(),
                Longitude = item.GetProperty("lon").GetDouble(),
                Country = item.TryGetProperty("country", out var c) ? c.GetString() ?? "" : "",
                State = item.TryGetProperty("state", out var s) ? s.GetString() ?? "" : ""
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error reverse geocoding ({Lat}, {Lng})", latitude, longitude);
            return null;
        }
    }
}
