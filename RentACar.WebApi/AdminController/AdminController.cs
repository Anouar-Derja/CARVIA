using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Threading.Tasks;
using RentACar.Infrastructure.Data;
using RentACar.Application.Dtos;
using RentACar.WebApi.Services;
namespace RentACar.WebApi.Controllers;
[ApiController]
[Route("api/[controller]")]
[Authorize(Roles ="Admin")]//  Strict Admin protection for the entire controller
public class AdminController : ControllerBase
{
    private readonly RentACarDbContext _context;
    public AdminController(RentACarDbContext context)
    {
        _context = context;
    }
    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboardStats()
    {
        // 1. Calculate Total Revenue from all non-cancelled bookings
       decimal totalRevenue = await _context.Bookings
        .Where(b => b.Status != "Cancelled")
        .SumAsync(b => (decimal?)b.TotalCost) ?? 0m; // Fix null handle if empty

    // 2. Count total booking records
    int totalBookings = await _context.Bookings.CountAsync();

    // 3. FIX: Count total active vehicles (was incorrectly querying Bookings)
    int totalVehicles = await _context.Vehicles.CountAsync(v => !v.IsDeleted);

    // 4. Calculate Car Utilization Rate
    double utilizationRate = 0;
    if (totalVehicles > 0)
    {
        int rentedCarsCount = await _context.Vehicles.CountAsync(v => !v.IsDeleted && v.Status == 1);
        utilizationRate = ((double)rentedCarsCount / totalVehicles) * 100;
    }

    // 5. Find the most booked Car Make/Model
    var popularCarGroup = await _context.Bookings
        .Where(b => b.Vehicle != null)
        .GroupBy(b => new { b.Vehicle.Make, b.Vehicle.Model })
        .OrderByDescending(g => g.Count())
        .Select(g => new { Name = g.Key.Make + " " + g.Key.Model, Count = g.Count() })
        .FirstOrDefaultAsync();

    string mostPopularCar = popularCarGroup != null 
        ? $"{popularCarGroup.Name} ({popularCarGroup.Count} bookings)" 
        : "No bookings yet";

    // 6. Build response
    var dashboardData = new AdminDashboardDto
    {
        TotalRevenue = totalRevenue,
        TotalBookingsCount = totalBookings,
        TotalVehiclesCount = totalVehicles,
        VehicleUtilizationRate = System.Math.Round(utilizationRate, 2),
        MostPopularCar = mostPopularCar
    };

    return Ok(dashboardData);
    }
    [HttpGet("customers")]
    public async Task<IActionResult> GetCustomers()
    {
        var customers = await _context.Customers
            .Where(c => c.Email.ToLower() != "admin@rentacar.com" && c.Id != 1)
            .Select(c => new
            {
                c.Id,
                c.FirstName,
                c.LastName,
                fullName = $"{c.FirstName} {c.LastName}",
                c.Email,
                c.PhoneNumber,
                c.DriverLicenceNumber
            })
            .ToListAsync();

        return Ok(customers);
    }

    //  Delete Customer Account
    [HttpDelete("customers/{id:int}")]
    public async Task<IActionResult> DeleteCustomer(int id)
    {
        if (id == 1) return BadRequest(new { message = "Cannot delete root admin account." });

        var customer = await _context.Customers.FindAsync(id);
        if (customer == null) return NotFound(new { message = "Customer not found." });

        _context.Customers.Remove(customer);
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Customer #{id} deleted." });
    }
    
[HttpGet("bookings")]
    public async Task<IActionResult> GetBookings()
    {
        var bookings = await _context.Bookings
            .Select(b => new
            {
                b.Id,
                b.StartDate,
                b.EndDate,
                b.PickupLocation,
                b.ReturnLocation,
                b.TotalCost,
                b.Status,

                // Load Full Name dynamically from dbo.Customers table
                Customer = b.Customer != null ? new
                {
                    b.Customer.Id,
                    b.Customer.FirstName,
                    b.Customer.LastName,
                    FullName = $"{b.Customer.FirstName} {b.Customer.LastName}",
                    b.Customer.Email,
                    b.Customer.PhoneNumber,
                    b.Customer.DriverLicenceNumber
                } : null,

                CustomerName = b.Customer != null 
                    ? $"{b.Customer.FirstName} {b.Customer.LastName}" 
                    : "Unspecified Customer",

                // Load stored ImageUrl from dbo.Vehicles table
                Vehicle = b.Vehicle != null ? new
                {
                    b.Vehicle.Id,
                    b.Vehicle.Make,
                    b.Vehicle.Model,
                    Name = $"{b.Vehicle.Make} {b.Vehicle.Model}",
                    b.Vehicle.Year,
                    b.Vehicle.PlateNumber,
                    b.Vehicle.DailyRate,
                    b.Vehicle.ImageUrl
                } : null
            })
            .OrderByDescending(b => b.Id)
            .ToListAsync();

        return Ok(bookings);
    }
    // 2. PUT: Allows Admin to Update Vehicle Image URL in DB
    [HttpPut("vehicles/{id:int}/image")]
    public async Task<IActionResult> UpdateVehicleImage(int id, [FromBody] UpdateVehicleImageDto dto)
    {
        var vehicle = await _context.Vehicles.FindAsync(id);
        if (vehicle == null || vehicle.IsDeleted)
        {
            return NotFound(new { message = "Vehicle not found." });
        }

        vehicle.ImageUrl = dto.ImageUrl;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Vehicle image updated successfully.", imageUrl = vehicle.ImageUrl });
    }
    [HttpGet]
    public async Task<IActionResult> GetAllCustomers()
    {
        var customers = await _context.Customers.ToListAsync();
        return Ok(customers);
    }

}