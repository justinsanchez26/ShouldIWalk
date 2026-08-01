namespace ShouldIWalk.Api.Models;

public class WeatherCheck
{
    public int Id { get; set; }
    public int LocationId { get; set; }
    public double Temperature { get; set; }
    public double FeelsLike { get; set; }
    public double Humidity { get; set; }
    public double WindSpeed { get; set; }
    public double RainProbability { get; set; }
    public string WeatherCondition { get; set; } = string.Empty;
    public string WeatherIcon { get; set; } = string.Empty;
    public int WalkabilityScore { get; set; }
    public string ScoreDescription { get; set; } = string.Empty;
    public DateTime CheckedAt { get; set; } = DateTime.UtcNow;

    public Location Location { get; set; } = null!;
}
