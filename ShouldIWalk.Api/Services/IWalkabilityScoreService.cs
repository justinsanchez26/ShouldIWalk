using ShouldIWalk.Api.Dtos;

namespace ShouldIWalk.Api.Services;

public interface IWalkabilityScoreService
{
    WalkabilityScoreDto Calculate(WeatherResponseDto weather);
}
