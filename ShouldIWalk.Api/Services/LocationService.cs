using Microsoft.EntityFrameworkCore;
using ShouldIWalk.Api.Models;

namespace ShouldIWalk.Api.Services;

public class LocationService : ILocationService
{
    private readonly AppDbContext _db;

    public LocationService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<Location>> GetAllAsync()
    {
        return await _db.Locations.OrderByDescending(l => l.IsFavorite).ThenBy(l => l.Name).ToListAsync();
    }

    public async Task<Location?> GetByIdAsync(int id)
    {
        return await _db.Locations.FindAsync(id);
    }

    public async Task<Location?> GetByCoordinatesAsync(double latitude, double longitude)
    {
        return await _db.Locations.FirstOrDefaultAsync(l =>
            Math.Abs(l.Latitude - latitude) < 0.0001 &&
            Math.Abs(l.Longitude - longitude) < 0.0001);
    }

    public async Task<Location> CreateAsync(string name, double latitude, double longitude)
    {
        var location = new Location
        {
            Name = name,
            Latitude = latitude,
            Longitude = longitude,
            IsFavorite = false,
            CreatedAt = DateTime.UtcNow
        };

        _db.Locations.Add(location);
        await _db.SaveChangesAsync();
        return location;
    }

    public async Task<Location?> UpdateAsync(int id, string name, double latitude, double longitude)
    {
        var location = await _db.Locations.FindAsync(id);
        if (location == null) return null;

        location.Name = name;
        location.Latitude = latitude;
        location.Longitude = longitude;
        location.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return location;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var location = await _db.Locations.FindAsync(id);
        if (location == null) return false;

        _db.Locations.Remove(location);
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ToggleFavoriteAsync(int id)
    {
        var location = await _db.Locations.FindAsync(id);
        if (location == null) return false;

        location.IsFavorite = !location.IsFavorite;
        location.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return true;
    }
}
