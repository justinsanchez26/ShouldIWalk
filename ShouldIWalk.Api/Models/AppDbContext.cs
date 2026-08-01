using Microsoft.EntityFrameworkCore;

namespace ShouldIWalk.Api.Models;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Location> Locations => Set<Location>();
    public DbSet<WeatherPreference> WeatherPreferences => Set<WeatherPreference>();
    public DbSet<NotificationSubscription> NotificationSubscriptions => Set<NotificationSubscription>();
    public DbSet<WeatherCheck> WeatherChecks => Set<WeatherCheck>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Location>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).HasMaxLength(200).IsRequired();
            entity.Property(e => e.Latitude).HasPrecision(9, 6);
            entity.Property(e => e.Longitude).HasPrecision(9, 6);
        });

        modelBuilder.Entity<WeatherPreference>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.Location)
                  .WithMany(l => l.WeatherPreferences)
                  .HasForeignKey(e => e.LocationId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<NotificationSubscription>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Endpoint).IsRequired();
            entity.Property(e => e.P256DH).IsRequired();
            entity.Property(e => e.Auth).IsRequired();
            entity.HasOne(e => e.Location)
                  .WithMany()
                  .HasForeignKey(e => e.LocationId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<WeatherCheck>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.WeatherCondition).HasMaxLength(100);
            entity.Property(e => e.WeatherIcon).HasMaxLength(10);
            entity.Property(e => e.ScoreDescription).HasMaxLength(50);
            entity.HasOne(e => e.Location)
                  .WithMany(l => l.WeatherChecks)
                  .HasForeignKey(e => e.LocationId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
