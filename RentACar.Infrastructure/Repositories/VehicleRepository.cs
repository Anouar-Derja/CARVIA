using Microsoft.EntityFrameworkCore;
using RentACar.Application.Interfaces;
using RentACar.Domain.Entities;
using RentACar.Infrastructure.Data; 
namespace RentACar.Infrastructure.Repositories;

public class VehicleRepository : IVehicleRepository
{
    private readonly RentACarDbContext _context;
    public VehicleRepository(RentACarDbContext context) 
    {
        _context = context;
    }
    public async Task<Vehicle?> GetByIdAsync(int id)
    {
        return await _context.Vehicles.FindAsync(id);
    }

    public async Task<IEnumerable<Vehicle>> GetAllAsync()
    {
        return await _context.Vehicles.ToListAsync();
    }

    public async Task AddAsync(Vehicle entity)
    {
        await _context.Vehicles.AddAsync(entity);
    }

    public void Update(Vehicle entity)
    {
      _context.Set<Vehicle>().Update(entity);
    }

    public void Delete(Vehicle entity)
    {
      _context.Set<Vehicle>().Remove(entity);
    }

    public async Task SaveChangesAsync()
    {
        await _context.SaveChangesAsync();
    }

    // Custom query matching our specific interface requirement
    public async Task<IEnumerable<Vehicle>> GetAvailableVehiclesAsync()
    {
        // Status 0 means Available. Because of our Fluent API Global Filter,
        // soft-deleted items (IsDeleted = true) are automatically left out!
        return await _context.Vehicles
            .Where(v => v.Status == 0)
            .ToListAsync();
    }
    public async Task<bool> IsVehicleUnderMaintenanceAsync(int vehicleId, DateTime startDate, DateTime endDate)
    {
        return await _context.MaintenanceLogs.AnyAsync(m =>
            m.VehicleId == vehicleId &&
            m.MaintenanceDate >= startDate && 
            m.MaintenanceDate <= endDate
        );
    }
    // 👇 ADD THIS METHOD TO SAVE LOGS TO THE DATABASE CONTEXT
    public async Task AddMaintenanceLogAsync(MaintenanceLog log)
    {
        await _context.MaintenanceLogs.AddAsync(log);
        await _context.SaveChangesAsync();
    }
    public async Task<IEnumerable<Vehicle>> GetFilteredVehiclesAsync(string? make , string? model,decimal? maxPrice)
    {
        // 1. Create a queryable base expression against your SQL Server Context
        IQueryable<Vehicle> query = _context.Vehicles.Include(v => v.Reviews).Where(v=>!v.IsDeleted);
        // 2. Conditionally apply filters if values are passed in the URL
        if(!string.IsNullOrWhiteSpace(make))
        {
            query = query.Where(v=>v.Make.Contains(make));
        }
        if(!string.IsNullOrWhiteSpace(model))
        {
            query = query.Where(v => v.Model.Contains(model));
        }
        if (maxPrice.HasValue)
        {
            query = query.Where(v => v.DailyRate <= maxPrice.Value);
        }
        return await query.ToListAsync();
    }
    // 👇 ADD THIS METHOD IMPLEMENTATION HERE:
    public async Task AddReviewAsync(Review review)
    {
        await _context.Set<Review>().AddAsync(review);
        await _context.SaveChangesAsync();
    }
   public async Task<IEnumerable<Vehicle>> GetAvailableVehiclesByDateRangeAsync(DateTime startDate, DateTime endDate, string? make, string? model)
{
    // 1. Find all bookings that overlap, matching "Confirmed" OR "Completed"
    var overlappingBookings = await _context.Bookings
        .Where(b => (b.Status == "Confirmed" || b.Status == "Completed") && 
                    !(endDate < b.StartDate || startDate > b.EndDate))
        .Select(b => b.VehicleId)
        .Distinct()
        .ToListAsync();

    // 2. Find vehicles undergoing maintenance during this window
    var vehiclesInMaintenance = await _context.MaintenanceLogs
        .Where(m => !(endDate < m.MaintenanceDate || startDate > m.MaintenanceDate))
        .Select(m => m.VehicleId)
        .Distinct()
        .ToListAsync();

    // 3. Combine both exclusion lists
    var unavailableIds = overlappingBookings.Concat(vehiclesInMaintenance).Distinct().ToList();

    // 4. Query vehicles that are available and not deleted
    var query = _context.Vehicles
        .Where(v => !v.IsDeleted && !unavailableIds.Contains(v.Id));

    if (!string.IsNullOrEmpty(make))
        query = query.Where(v => v.Make.Contains(make));

    if (!string.IsNullOrEmpty(model))
        query = query.Where(v => v.Model.Contains(model));

    return await query.ToListAsync();
  }
  //ADD THIS METHOD to fetch the review from SQL Server
    public async Task<Review?> GetReviewByIdAsync(int reviewId)
    {
        return await _context.Reviews.FirstOrDefaultAsync(r => r.Id == reviewId);
    }

    //  ADD THIS METHOD to drop the review row from SQL Server
    public async Task DeleteReviewAsync(Review review)
    {
        _context.Reviews.Remove(review);
        await Task.CompletedTask; // Generic matching helper
    }
}