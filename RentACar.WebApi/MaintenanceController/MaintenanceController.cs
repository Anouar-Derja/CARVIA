using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RentACar.Application.DTOs;
using RentACar.Application.Interfaces;
using RentACar.Domain.Entities;

namespace RentACar.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")] 
public class MaintenanceController : ControllerBase
{
    private readonly IMaintenanceRepository _maintenanceRepository;
    private readonly IVehicleRepository _vehicleRepository;

    public MaintenanceController(IMaintenanceRepository maintenanceRepository, IVehicleRepository vehicleRepository)
    {
        _maintenanceRepository = maintenanceRepository;
        _vehicleRepository = vehicleRepository;
    }

    // 1️⃣ CREATE: POST /api/maintenance/{vehicleId}
    [HttpPost("{vehicleId}")]
    public async Task<IActionResult> AddMaintenanceLog(int vehicleId, [FromBody] CreateMaintenanceDto dto)
    {
        var vehicle = await _vehicleRepository.GetByIdAsync(vehicleId);
        if (vehicle == null)
        {
            return NotFound(new { message = "Vehicle profile not found." });
        }

        var log = new MaintenanceLog
        {
            VehicleId = vehicleId,
            Description = dto.Description,
            MaintenanceDate = dto.MaintenanceDate,
            Cost = dto.Cost
        };

        await _maintenanceRepository.AddAsync(log);
        await _maintenanceRepository.SaveChangesAsync();

        return Ok(new { message = "Maintenance event successfully logged.", logId = log.Id });
    }

    // 2️⃣ READ ALL: GET /api/maintenance
    [HttpGet]
    public async Task<IActionResult> GetAllMaintenanceLogs()
    {
        var logs = await _maintenanceRepository.GetAllWithVehiclesAsync();
        return Ok(logs);
    }

    // 3️⃣ READ BY VEHICLE: GET /api/maintenance/vehicle/{vehicleId}
    [HttpGet("vehicle/{vehicleId}")]
    public async Task<IActionResult> GetLogsByVehicle(int vehicleId)
    {
        var logs = await _maintenanceRepository.GetByVehicleIdAsync(vehicleId);
        return Ok(logs);
    }

    // 4️⃣ DELETE: DELETE /api/maintenance/{logId}
    [HttpDelete("{logId}")]
    public async Task<IActionResult> DeleteMaintenanceLog(int logId)
    {
        var log = await _maintenanceRepository.GetByIdAsync(logId);
        if (log == null)
        {
            return NotFound(new { message = "Maintenance record row not found in SQL Server." });
        }

        await _maintenanceRepository.DeleteAsync(log);
        await _maintenanceRepository.SaveChangesAsync();

        return Ok(new { message = "Maintenance entry permanently dropped from database tracking." });
    }
}