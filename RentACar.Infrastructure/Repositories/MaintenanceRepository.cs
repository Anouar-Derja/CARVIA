using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using RentACar.Application.Interfaces;
using RentACar.Domain.Entities;
using RentACar.Infrastructure.Data;

namespace RentACar.Infrastructure.Repositories;

public class MaintenanceRepository : IMaintenanceRepository
{
    private readonly RentACarDbContext _context;
    public MaintenanceRepository(RentACarDbContext context)
    {
        _context = context;
    }
    public async Task AddAsync(MaintenanceLog log)
    {
        await _context.MaintenanceLogs.AddAsync(log);
    }
    public async Task<IEnumerable<MaintenanceLog>> GetAllWithVehiclesAsync()
    {
        return await _context.MaintenanceLogs.Include(m=>m.Vehicle).OrderByDescending(m=>m.MaintenanceDate)
               .ToListAsync();
    }
    public async Task<IEnumerable<MaintenanceLog>> GetByVehicleIdAsync(int vehicleId)
    {
        return await _context.MaintenanceLogs
            .Where(m => m.VehicleId == vehicleId)
            .OrderByDescending(m => m.MaintenanceDate)
            .ToListAsync();
    }
    public async Task<MaintenanceLog?> GetByIdAsync(int logId)
    {
        return await _context.MaintenanceLogs.FindAsync(logId);
    }
    public async Task DeleteAsync(MaintenanceLog log)
    {
        _context.MaintenanceLogs.Remove(log);
        await Task.CompletedTask;
    }

    public async Task SaveChangesAsync()
    {
        await _context.SaveChangesAsync();
    }
}