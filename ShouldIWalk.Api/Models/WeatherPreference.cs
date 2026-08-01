namespace ShouldIWalk.Api.Models;

public class WeatherPreference
{
    public int Id { get; set; }
    public int LocationId { get; set; }
    public double MinTemperature { get; set; } = 15;
    public double MaxTemperature { get; set; } = 32;
    public double MaxWindSpeed { get; set; } = 30;
    public double MaxRainProbability { get; set; } = 60;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public Location Location { get; set; } = null!;
}
