using ShouldIWalk.Api.Dtos;

namespace ShouldIWalk.Api.Services;

public class WalkabilityScoreService : IWalkabilityScoreService
{
    private const double MinIdealTemp = 15;
    private const double MaxIdealTemp = 32;
    private const double MaxWindSpeed = 30;

    public WalkabilityScoreDto Calculate(WeatherResponseDto weather)
    {
        var factors = new List<string>();
        var score = 100;

        // Temperature scoring (0-40 points)
        var tempScore = CalculateTemperatureScore(weather.Temperature, factors);
        score -= (100 - tempScore);

        // Wind scoring (0-30 points)
        var windScore = CalculateWindScore(weather.WindSpeed, factors);
        score -= (100 - windScore);

        // Rain scoring (0-30 points)
        var rainScore = CalculateRainScore(weather.RainProbability, factors);
        score -= (100 - rainScore);

        score = Math.Max(0, Math.Min(100, score));

        return new WalkabilityScoreDto
        {
            Score = score,
            Description = GetScoreDescription(score),
            Color = GetScoreColor(score),
            Weather = weather,
            Factors = factors
        };
    }

    private int CalculateTemperatureScore(double temp, List<string> factors)
    {
        if (temp >= MinIdealTemp && temp <= MaxIdealTemp)
            return 100;

        if (temp < MinIdealTemp)
        {
            var diff = MinIdealTemp - temp;
            factors.Add($"Too cold ({temp}°C, ideal {MinIdealTemp}–{MaxIdealTemp}°C)");
            return Math.Max(0, 100 - (int)(diff * 5));
        }

        var hotDiff = temp - MaxIdealTemp;
        factors.Add($"Too hot ({temp}°C, ideal {MinIdealTemp}–{MaxIdealTemp}°C)");
        return Math.Max(0, 100 - (int)(hotDiff * 8));
    }

    private int CalculateWindScore(double windSpeed, List<string> factors)
    {
        if (windSpeed <= 15) return 100;
        if (windSpeed <= MaxWindSpeed)
        {
            var ratio = (windSpeed - 15) / 15.0;
            factors.Add($"Breezy ({windSpeed} km/h)");
            return (int)(100 - (ratio * 40));
        }

        factors.Add($"Very windy ({windSpeed} km/h, max {MaxWindSpeed} km/h)");
        return Math.Max(0, 60 - (int)((windSpeed - MaxWindSpeed) * 3));
    }

    private int CalculateRainScore(double rainProbability, List<string> factors)
    {
        if (rainProbability <= 20) return 100;
        if (rainProbability <= 60)
        {
            factors.Add($"Might rain ({rainProbability}% chance)");
            return (int)(100 - ((rainProbability - 20) * 1.5));
        }

        factors.Add($"High rain chance ({rainProbability}%)");
        return Math.Max(0, 40 - (int)((rainProbability - 60) * 1.2));
    }

    private static string GetScoreDescription(int score) => score switch
    {
        >= 80 => "Great for a walk!",
        >= 60 => "Good, go enjoy",
        >= 40 => "Decent, but check the weather",
        >= 20 => "Not ideal",
        _ => "Stay indoors"
    };

    private static string GetScoreColor(int score) => score switch
    {
        >= 80 => "#4CAF50",
        >= 60 => "#8BC34A",
        >= 40 => "#FFC107",
        >= 20 => "#FF9800",
        _ => "#F44336"
    };
}
