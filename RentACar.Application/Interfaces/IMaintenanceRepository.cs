using System.Collections.Generic;
using System.Threading.Tasks;
using RentACar.Domain.Entities;

namespace RentACar.Application.Interfaces;

public interface IMaintenanceRepository
{
    Task AddAsync(MaintenanceLog log);
    Task<IEnumerable<MaintenanceLog>> GetAllWithVehiclesAsync();
    Task<IEnumerable<MaintenanceLog>> GetByVehicleIdAsync(int vehicleId);
    Task<MaintenanceLog?> GetByIdAsync(int logId);
    Task DeleteAsync(MaintenanceLog log);
    Task SaveChangesAsync();
}