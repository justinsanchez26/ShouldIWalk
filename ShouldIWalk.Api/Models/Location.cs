namespace ShouldIWalk.Api.Models;

public class Location
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public bool IsFavorite { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public ICollection<WeatherPreference> WeatherPreferences { get; set; } = new List<WeatherPreference>();
    public ICollection<WeatherCheck> WeatherChecks { get; set; } = new List<WeatherCheck>();
}
