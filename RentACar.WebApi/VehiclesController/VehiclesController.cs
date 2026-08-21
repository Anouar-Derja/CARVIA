using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RentACar.Application.Interfaces;
using RentACar.Domain.Entities;
using RentACar.WebApi.Dtos;


namespace RentACar.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class VehiclesController : ControllerBase
{
    private readonly IVehicleRepository _vehicleRepository;

    public VehiclesController(IVehicleRepository vehicleRepository)
    {
        _vehicleRepository = vehicleRepository;
    }


    // POST: /api/vehicles
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateVehicle([FromBody] Vehicle vehicle)
    {
        if (vehicle == null)
            return BadRequest("Vehicle data is required.");

        await _vehicleRepository.AddAsync(vehicle);
        await _vehicleRepository.SaveChangesAsync();
        return Ok(new { message = "Vehicle created successfully!", vehicleId = vehicle.Id });
    }

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAllVehicles()
    {
        var vehicle = await _vehicleRepository.GetFilteredVehiclesAsync(null,null,null);
        return Ok(vehicle);
    }

    // GET: /api/vehicles/available
    [HttpGet("available")]
    [AllowAnonymous]
    public async Task<IActionResult> GetAvailableVehicles(
        [FromQuery] string? make, 
        [FromQuery] string? model, 
        [FromQuery] decimal? maxPrice)
    {
        var vehicles = await _vehicleRepository.GetFilteredVehiclesAsync(make, model, maxPrice);
        return Ok(vehicles);
    }

    // GET: /api/vehicles/search
    [HttpGet("search")]
    [AllowAnonymous]
    public async Task<IActionResult> SearchVehiclesByDate(
        [FromQuery] string startDate, 
        [FromQuery] string endDate, 
        [FromQuery] string? make, 
        [FromQuery] string? model)
    {
        if (!DateTime.TryParse(startDate, out DateTime start) || !DateTime.TryParse(endDate, out DateTime end))
        {
            return BadRequest("Invalid dates. Please use YYYY-MM-DD format.");
        }

        if (start > end)
        {
            return BadRequest("Start date cannot be after the end date.");
        }

        var availableCars = await _vehicleRepository.GetAvailableVehiclesByDateRangeAsync(start, end, make, model);
        return Ok(availableCars);
    }

    // PUT: /api/vehicles/{id}
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateVehicle(int id, [FromBody] Vehicle updatedVehicleDto)
    {
        if (id != updatedVehicleDto.Id)
        {
            return BadRequest("Vehicle ID mismatch.");
        }

        var existingVehicle = await _vehicleRepository.GetByIdAsync(id);
        if (existingVehicle == null)
        {
            return NotFound(new { message = $"Vehicle with ID {id} not found." });
        }

        if (existingVehicle.PlateNumber != updatedVehicleDto.PlateNumber)
        {
            var allVehicles = await _vehicleRepository.GetFilteredVehiclesAsync(null, null, null);
            var plateExists = allVehicles.Any(v => v.PlateNumber == updatedVehicleDto.PlateNumber && v.Id != id);
            
            if (plateExists)
            {
                return BadRequest(new { message = $"The license plate '{updatedVehicleDto.PlateNumber}' is already assigned to another vehicle." });
            }
        }

        existingVehicle.Make = updatedVehicleDto.Make;
        existingVehicle.Model = updatedVehicleDto.Model;
        existingVehicle.Year = updatedVehicleDto.Year;
        existingVehicle.PlateNumber = updatedVehicleDto.PlateNumber;
        existingVehicle.DailyRate = updatedVehicleDto.DailyRate;
        existingVehicle.Status = updatedVehicleDto.Status;
        existingVehicle.ImageUrl = updatedVehicleDto.ImageUrl;

        await _vehicleRepository.SaveChangesAsync();

        return Ok(new { message = "Vehicle updated successfully!", vehicle = existingVehicle });
    }
    // PATCH: /api/vehicles/{id}/image (Update Vehicle Image specifically)
    [HttpPatch("{id}/image")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateVehicleImage(int id, [FromBody] UpdateVehicleImageDto dto)
    {
        if (dto == null || string.IsNullOrWhiteSpace(dto.ImageUrl))
        {
            return BadRequest(new { message = "Valid ImageUrl is required." });
        }

        var vehicle = await _vehicleRepository.GetByIdAsync(id);
        if (vehicle == null)
        {
            return NotFound(new { message = $"Vehicle with ID {id} not found." });
        }

        vehicle.ImageUrl = dto.ImageUrl;
        await _vehicleRepository.SaveChangesAsync();

        return Ok(new { message = "Vehicle image updated successfully!", vehicleId = id, imageUrl = vehicle.ImageUrl });
    }
    // PATCH:  
     [HttpPatch("{id}/status")]
[Authorize(Roles = "Admin")]
public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateVehicleStatusDto dto)
{
    var vehicle = await _vehicleRepository.GetByIdAsync(id);

    if (vehicle == null || vehicle.IsDeleted)
        return NotFound();

    vehicle.Status = dto.Status;

    await _vehicleRepository.SaveChangesAsync();

    return Ok(new
    {
        message = "Vehicle status updated successfully.",
        status = vehicle.Status
    });
}
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteVehicle(int id)
    {
        var vehicle = await _vehicleRepository.GetByIdAsync(id);
        if (vehicle == null)
        {
            return NotFound(new { message = $"Vehicle with ID {id} not found." });
        }

        vehicle.IsDeleted = true;
        await _vehicleRepository.SaveChangesAsync();

        return Ok(new { message = $"Vehicle with ID {id} deleted successfully." });
    }
}