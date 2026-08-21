using System.Collections.Generic;
using System.Threading.Tasks;
using RentACar.Domain.Entities;

namespace RentACar.Application.Interfaces;

public interface IReviewRepository
{
    Task AddAsync(Review review);
    Task<Review?> GetByIdAsync(int reviewId);
    Task<IEnumerable<Review>> GetByVehicleIdAsync(int vehicleId);
    Task<IEnumerable<Review>> GetByCustomerIdAsync(int customerId);
    Task DeleteAsync(Review review);
    Task SaveChangesAsync();
}