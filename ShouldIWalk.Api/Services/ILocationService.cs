using ShouldIWalk.Api.Models;

namespace ShouldIWalk.Api.Services;

public interface ILocationService
{
    Task<List<Location>> GetAllAsync();
    Task<Location?> GetByIdAsync(int id);
    Task<Location?> GetByCoordinatesAsync(double latitude, double longitude);
    Task<Location> CreateAsync(string name, double latitude, double longitude);
    Task<Location?> UpdateAsync(int id, string name, double latitude, double longitude);
    Task<bool> DeleteAsync(int id);
    Task<bool> ToggleFavoriteAsync(int id);
}
