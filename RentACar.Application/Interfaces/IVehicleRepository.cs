
using RentACar.Domain.Entities;

namespace RentACar.Application.Interfaces;



public interface IVehicleRepository : IRepository<Vehicle>
{
    Task<IEnumerable<Vehicle>> GetAvailableVehiclesAsync();
    Task<bool> IsVehicleUnderMaintenanceAsync(int vehicleId, DateTime startDate, DateTime endDate);
    // 👇 ADD THIS LINE TO SUPPORT ADDING LOGS!
    Task AddMaintenanceLogAsync(MaintenanceLog log);
   Task<IEnumerable<Vehicle>> GetFilteredVehiclesAsync(string? make, string? model, decimal? maxPrice);
   Task AddReviewAsync(Review review);

   Task<IEnumerable<Vehicle>> GetAvailableVehiclesByDateRangeAsync(DateTime startDate, DateTime endDate, string? make, string? model);
   Task<Review?> GetReviewByIdAsync(int reviewId);
   Task DeleteReviewAsync(Review review);
}