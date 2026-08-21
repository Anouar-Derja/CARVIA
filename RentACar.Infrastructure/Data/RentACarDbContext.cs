using Microsoft.EntityFrameworkCore;
using RentACar.Domain.Entities; 
namespace RentACar.Infrastructure.Data;

public class RentACarDbContext : DbContext
{
    public RentACarDbContext(DbContextOptions<RentACarDbContext> options ) : base(options)
    {
        
    }
    public DbSet<Customer> Customers{get;set;}
    public DbSet<Vehicle> Vehicles{ get;set;}
    public DbSet<Booking> Bookings {get;set;}
    public DbSet<MaintenanceLog> MaintenanceLogs {get;set;}
    public DbSet<Review> Reviews { get; set; }
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        // This automatic command scans the assembly and applies all Fluent API classes 
        // that implement IEntityTypeConfiguration (which we will create next)
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(RentACarDbContext).Assembly);
    }
    

}