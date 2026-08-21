using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RentACar.Domain.Entities;
using RentACar.Application.Interfaces; // Adjust based on your generic repository namespace
using RentACar.WebApi.Dtos;
using RentACar.Application.Dtos;
namespace RentACar.WebApi.Controllers;
using Microsoft.EntityFrameworkCore;
using RentACar.Infrastructure.Data;
using Microsoft.AspNetCore.SignalR;
using RentACar.WebApi.Hubs;
using RentACar.WebApi.Services;

[ApiController]
[Route("api/[controller]")]
public class BookingsController : ControllerBase
{
   private readonly IBookingRepository _bookingRepository; 
   private readonly IHubContext<NotificationHub> _hubContext;

   private readonly RentACarDbContext _context;
   private readonly IVehicleRepository _vehicleRepository;
   private readonly BookingStatusSyncService _syncService;

    public BookingsController(IBookingRepository bookingRepository, IVehicleRepository vehicleRepository,RentACarDbContext context,IHubContext<NotificationHub> hubContext,BookingStatusSyncService syncService)
    {
        _bookingRepository = bookingRepository;
        _vehicleRepository = vehicleRepository;
        _context = context;
        _hubContext = hubContext;
        _syncService = syncService;
    }
     [HttpPost("sync-statuses")]
        public async Task<IActionResult> SyncBookingStatuses(CancellationToken cancellationToken)
        {
            var (activated, completed) = await _syncService.ProcessBookingStateTransitionsAsync(cancellationToken);

            return Ok(new
            {
                message = "Fleet and booking statuses synchronized successfully.",
                activatedBookings = activated,
                completedBookings = completed
            });
        }

    [HttpPost]
    [Authorize] // Any registered user can make a booking request
    public async Task<IActionResult> CreateBooking([FromBody] CreateBookingDto dto)
    {

        // 1. Date Validation Rules
        if(dto.StartDate.Date < DateTime.Today)
        return BadRequest(new {message = "Start date cannot be in the past."});

        if (dto.EndDate <= dto.StartDate)
            return BadRequest(new { message = "End date must be after the start date." });

       var conflictingBooking = await _context.Bookings
    .Where(b =>
        b.VehicleId == dto.VehicleId &&
        b.Status != "Cancelled" &&
        b.Status != "Completed" &&
        dto.StartDate < b.EndDate &&
        dto.EndDate > b.StartDate
    )
    .OrderBy(b => b.StartDate)
    .Select(b => new
    {
        b.Id,
        b.StartDate,
        b.EndDate,
        b.Status
    })
    .FirstOrDefaultAsync();

if (conflictingBooking != null)
{
    return BadRequest(new
    {
        code = "VEHICLE_UNAVAILABLE",
        message = "This vehicle is unavailable for the selected dates.",
        conflictingBookingId = conflictingBooking.Id,
        conflictingStartDate = conflictingBooking.StartDate,
        conflictingEndDate = conflictingBooking.EndDate,
        conflictingStatus = conflictingBooking.Status
    });
}

      // 2. Verify Vehicle Existence
        var vehicle = await _vehicleRepository.GetByIdAsync(dto.VehicleId);
        if(vehicle == null)
        return NotFound(new { message = "Vehicle not found." });

        // 3. Check Vehicle Availability for the Selected Window
        var allBookings = await _bookingRepository.GetAllAsync();
        
        //  CHECK B: Is the vehicle in the shop on maintenance?
        var isVehicleInShop = await _vehicleRepository.IsVehicleUnderMaintenanceAsync(dto.VehicleId, dto.StartDate, dto.EndDate);

        if (isVehicleInShop)
        {
        return BadRequest(new { message = "Booking rejected. This vehicle has a scheduled maintenance day during these dates." });
        }
        
        // 1. Calculate the total number of rental days
        int rentalDays = (dto.EndDate - dto.StartDate).Days;
        if(rentalDays <= 0)
        {
        return BadRequest(new { message = "End date must be at least 1 day after the start date." });
        }

        // 2. Base cost calculation
        decimal baseCost = rentalDays * vehicle.DailyRate;
        decimal discount = 0;

        // 3. Apply a 10% discount if renting for more than 7 days
        if (rentalDays > 7)
        {
          discount = baseCost * 0.10m; // 10% off
        }

        // 4. Add a standard fixed insurance/service fee
        decimal serviceFee = 15.00m;// Represents literal 15%

        // 5. Compute the final modified total cost
        decimal finalTotalCost = baseCost - discount + serviceFee;

        // 3. Extract the unique Customer/User identifier safely out of the JWT claims token payload
        // Get the Customer ID from the token (This successfully gets "1" now!)
        var nameIdentifier = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if(string.IsNullOrEmpty(nameIdentifier) || !int.TryParse(nameIdentifier,out int currentCustomerId))
        return Unauthorized(new { message = "Invalid user identification context." });

        // 6. Build and Map Entity Object Graph
        var newBooking = new Booking
        {
            CustomerId = currentCustomerId,// ◄─── This is set to 1!
            VehicleId = dto.VehicleId,
            StartDate = dto.StartDate,
            EndDate = dto.EndDate,
            TotalCost = finalTotalCost,
            Status = "Pending",//0 = Pending 
            PickupLocation = dto.PickupLocation, 
            ReturnLocation = dto.ReturnLocation
        };
        
        // 7. Save cleanly to Database via Repository Pipeline
        //  Add the object to tracking
        await _bookingRepository.AddAsync(newBooking);
        // The C# code sends the INSERT command to SQL Server.
        // SQL Server checks if Customer 1 exists. If not, it blocks this line.
        await _bookingRepository.SaveChangesAsync();

       // 12. Broadcast to Admins with full Vehicle properties for SweetAlert2 card rendering
        await _hubContext.Clients.Group("Admins")
        .SendAsync("ReceiveBookingNotification", new {
            title = "New Booking Request!",
            message = $"Customer #{currentCustomerId} submitted a new booking request.",
            bookingId = newBooking.Id,
            status = "Pending",
            vehicle = new {
                make = vehicle.Make,
                model = vehicle.Model,
                imageUrl = vehicle.ImageUrl
            }
        });
       
       // 12. Return the success payload along with virtual broken down receipt details
        return Ok(new { 
        message = "Booking submitted successfully!", 
        bookingId = newBooking.Id,
        receiptDetails = new {
            daysRented = rentalDays,
            dailyRate = vehicle.DailyRate,
            grossTotal = baseCost,
            discountApplied = discount,
            mandatoryFees = serviceFee,
            netTotalCost = finalTotalCost,
            
        }
    });
    }
    /// <summary>
    /// Returns all rental requests registered across the entire system.
    /// </summary>
[HttpGet]
[Authorize(Roles = "Admin")]
 public async Task<IActionResult> GetAllBookings()
{
    var bookings = await _context.Bookings
        .Select(b => new
        {
            b.Id,
            b.CustomerId,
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

            b.VehicleId,
            Vehicle = b.Vehicle != null ? new
            {
                b.Vehicle.Id,
                b.Vehicle.Make,
                b.Vehicle.Model,
                Name = $"{b.Vehicle.Make} {b.Vehicle.Model}",
                b.Vehicle.ImageUrl
            } : null,
            VehicleName = b.Vehicle != null ? $"{b.Vehicle.Make} {b.Vehicle.Model}" : "Rental Vehicle",
            VehicleImageUrl = b.Vehicle != null ? b.Vehicle.ImageUrl : null,

            b.StartDate,
            b.EndDate,
            b.TotalCost,
            b.Status,
            b.PickupLocation,
            b.ReturnLocation
        })
        .OrderByDescending(b => b.Id)
        .ToListAsync();

    return Ok(bookings);
}
    /// <summary>
    /// Admin action to transition a booking to Active state.
    /// </summary>
    [HttpPut("{id}/approve")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult>ApproveBooking(int id)
    {
        var booking = await _bookingRepository.GetByIdAsync(id);
        if(booking == null) return NotFound(new { message = "Booking not found." });

        booking.Status = "Approved" ;
        _bookingRepository.Update(booking);

        await SyncVehicleStatusAsync(booking.VehicleId, "Approved");

        // Persist network changes asynchronously
        await _bookingRepository.SaveChangesAsync();

        //  Push real-time notification to the specific Customer
        await _hubContext.Clients.Group($"User_{booking.CustomerId}")
            .SendAsync("ReceiveBookingNotification", new {
                title = "Booking Approved!",
                message = $"Your reservation #{booking.Id} has been approved.",
                bookingId = booking.Id,
                status = "Approved"
            });
        return Ok(new { message = "Booking approved and is now active.", status = booking.Status });

    }
    [HttpPut("{id}/complete")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CompleteBooking(int id)
    {
        var booking = await _bookingRepository.GetByIdAsync(id);
        if(booking == null) return NotFound(new { message = "Booking not found." });

        booking.Status= "Completed" ;// 2 = Completed

        _bookingRepository.Update(booking);

        // Synchronize Vehicle Status (Set to 0 / Available)
    await SyncVehicleStatusAsync(booking.VehicleId, "Completed");

        await _bookingRepository.SaveChangesAsync();

        //  Push real-time notification to the specific Customer
        await _hubContext.Clients.Group($"User_{booking.CustomerId}")
            .SendAsync("ReceiveBookingNotification", new {
                title = "Booking Completed!",
                message = $"Your rental for reservation #{booking.Id} is now completed.",
                bookingId = booking.Id,
                status = "Completed"
            });

        return Ok(new { message = "Booking marked as completed.", status = booking.Status });

    }
    /// <summary>
    /// Cancels an existing booking request record.
    /// </summary>
    [HttpPut("{id}/cancel")]
    [Authorize]
    public async Task<IActionResult> CancelBooking(int id)
    { 
        // 1. Extract the current logged-in user's Customer ID from the JWT token
        var nameIdentifier =User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if(string.IsNullOrEmpty(nameIdentifier)||!int.TryParse(nameIdentifier,out int currentCustomerId))
        {
            return Unauthorized(new { message = "Invalid user identification context." });
        }
        // 2. Look up the targeted booking row
        var booking = await _bookingRepository.GetByIdAsync(id);
        if (booking == null)
        {
        return NotFound(new { message = "Booking record not found." });
        }
        // 3. SECURITY CHECK: Does this booking belong to the logged-in user?
        // Skip this check if the user is an Admin, allowing them to cancel anyone's booking
        var isUserAdmin = User.IsInRole("Admin");
        if (booking.CustomerId != currentCustomerId && !isUserAdmin)
        {
          return Forbid(); // Returns a 403 Forbidden—stops users from altering other people's data
        }

        // 4. Update the status flag
        booking.Status = "Cancelled";
        _bookingRepository.Update(booking);

        // Free up vehicle back to Available status
        await SyncVehicleStatusAsync(booking.VehicleId, "Cancelled");

        // 5. Commit changes to SQL Server
        await _bookingRepository.SaveChangesAsync();
        return Ok(new { message = "Booking successfully cancelled.", bookingId = id, status = booking.Status });
     
    }
    [HttpGet("my-bookings")]
    [Authorize]
    public async Task<IActionResult>GetMyBookings()
    {
        //1. Extract the Customer ID from the security token claims
    var nameIdentifier = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    if (string.IsNullOrEmpty(nameIdentifier) || !int.TryParse(nameIdentifier, out int currentCustomerId))
    {
        return Unauthorized(new { message = "Invalid user identification context." });
    }

    // 2. Query your bookings repository 
    var bookings = await _bookingRepository.GetByCustomerIdAsync(currentCustomerId);

    
    // configured inside it, this endpoint is 100% complete and perfect!
    return Ok(bookings);
    }
 /// <summary>
    /// Quick status update endpoint for Admins.
    /// Route: PUT api/Bookings/{id}/status
    /// </summary>
    [HttpPut("{id}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateBookingStatus(int id, [FromBody] UpdateBookingStatusDto dto)
    {
        // 1. Normalize and validate input string against allowed database statuses
        var validStatuses = new List<string> { "Pending", "Approved", "Active", "Completed", "Cancelled" };
        
        if (string.IsNullOrWhiteSpace(dto.Status) || !validStatuses.Contains(dto.Status, StringComparer.OrdinalIgnoreCase))
        {
            return BadRequest(new { message = $"Invalid status. Allowed values: {string.Join(", ", validStatuses)}" });
        }

        // 2. Fetch booking from EF Core repository
        var booking = await _bookingRepository.GetByIdAsync(id);
        if (booking == null)
        {
            return NotFound(new { message = $"Booking with ID {id} not found." });
        }

        // 3. Match exact string casing before saving to database
        var formattedStatus = validStatuses.First(s => s.Equals(dto.Status, StringComparison.OrdinalIgnoreCase));
        booking.Status = formattedStatus;

        _bookingRepository.Update(booking);

        // Sync vehicle status dynamically based on selected status
       await SyncVehicleStatusAsync(booking.VehicleId, formattedStatus);

        await _bookingRepository.SaveChangesAsync();

        //ADD SIGNALR BROADCAST
        await _hubContext.Clients.Group($"User_{booking.CustomerId}")
            .SendAsync("ReceiveBookingNotification", new {
                title = "Booking Status Updated",
                message = $"Your reservation #{id} status is now '{formattedStatus}'.",
                bookingId = id,
                status = formattedStatus
            });

        return Ok(new { 
            message = $"Booking status updated to '{formattedStatus}'.", 
            bookingId = id,
            status = formattedStatus
        });
    }

/// <summary>
    /// Full entity update endpoint for Admins (matches your modal UI).
    /// Route: PUT api/Bookings/{id}
    /// </summary>
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateBooking(int id, [FromBody] UpdateBookingAdminDto dto)
    {
        var booking = await _bookingRepository.GetByIdAsync(id);

        if (booking == null)
            return NotFound(new { message = "Booking not found." });

        // Keep the old vehicle ID before changing it
    var oldVehicleId = booking.VehicleId;

    // Update booking information
    booking.StartDate = dto.StartDate;
    booking.EndDate = dto.EndDate;
    booking.Status = dto.Status;
    booking.TotalCost = dto.TotalCost;
    booking.PickupLocation = dto.PickupLocation;
    booking.ReturnLocation = dto.ReturnLocation;
    booking.VehicleId = dto.VehicleId;
    booking.CustomerId = dto.CustomerId;

    // If the vehicle was changed,
    // free the old vehicle first
    if (oldVehicleId != dto.VehicleId)
    {
        await SyncVehicleStatusAsync(oldVehicleId, "Cancelled");
    }

       await SyncVehicleStatusAsync(dto.VehicleId, dto.Status);
        _bookingRepository.Update(booking);
        await _bookingRepository.SaveChangesAsync();

        await _hubContext.Clients.Group($"User_{booking.CustomerId}")
        .SendAsync("ReceiveBookingNotification", new {
            title = "Booking Updated",
            message = $"Your reservation #{id} details have been updated by an admin.",
            bookingId = id,
            status = dto.Status
        });

        return Ok(new
        {
            message = "Booking updated successfully.",
            booking
        });
    }
    [HttpPut("{id}/extend")]
    [Authorize]
    public async Task<IActionResult> ExtendBooking(int id,[FromBody]ExtendBookingDto dto)
    {
        // 1. Extract current customer context from JWT token
        var nameIdentifier = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(nameIdentifier) || !int.TryParse(nameIdentifier, out int currentCustomerId))
       {
        return Unauthorized(new { message = "Invalid user identification context." });
       }
       // 2. Locate the existing booking record
       var booking = await _bookingRepository.GetByIdAsync(id);
      if (booking == null)
      {
        return NotFound(new { message = "Booking record not found." });
      }

    // 3. Security Check: Block users from manipulating other customers' accounts
      if (booking.CustomerId != currentCustomerId)
      {
        return Forbid(); // Return 403 Forbidden
      }

    // 4. Validate that the new date is actually in the future compared to the old end date
      if (dto.NewEndDate.Date <= booking.EndDate.Date)
      {
        return BadRequest(new { message = $"The new return date must be later than your current return date ({booking.EndDate:yyyy-MM-dd})." });
      }
 
      // 5. Look up vehicle details to read its DailyRate
      var vehicle = await _vehicleRepository.GetByIdAsync(booking.VehicleId);
      if (vehicle == null)
        {
          return NotFound(new { message = "Associated vehicle could not be tracked." });
        }
        // 6. CHECK A: Will this extension overlap with someone else's future booking?
        // We check the window starting from the old EndDate to the NewEndDate
        var isVehicleBusy = await _bookingRepository.AnyAsync(b =>
        b.VehicleId == booking.VehicleId &&
        b.Id != id && // Skip checking this exact booking row against itself
        b.Status != "Cancelled" &&
        booking.EndDate < b.EndDate && 
        dto.NewEndDate > b.StartDate
    );
    
    if (isVehicleBusy)
    {
        return BadRequest(new { message = "Extension denied. Another customer has already reserved this vehicle during those extended dates." });
    }

    // 7. CHECK B: Is the vehicle scheduled for maintenance during the extension window?
    var isVehicleInShop = await _vehicleRepository.IsVehicleUnderMaintenanceAsync(booking.VehicleId, booking.EndDate, dto.NewEndDate);
    if (isVehicleInShop)
    {
        return BadRequest(new { message = "Extension denied. This vehicle is scheduled for corporate maintenance during those extended dates." });
    }

    // 8. Dynamic Cost Calculations for the extra extension days
    int extraDays = (dto.NewEndDate.Date - booking.EndDate.Date).Days;
    decimal additionalCost = extraDays * vehicle.DailyRate;

    // Apply your standard 10% discount to the *extra days* if the *total combined duration* now exceeds 7 days!
    int totalCombinedDays = (dto.NewEndDate.Date - booking.StartDate.Date).Days;
    if (totalCombinedDays > 7)
    {
        additionalCost -= additionalCost * 0.10m; // 10% off the additional days added
    }

    // 9. Update the entity record
    booking.EndDate = dto.NewEndDate;
    booking.TotalCost += additionalCost; // Append the newly calculated cost safely

    // 10. Persist changes to SQL Server
    await _bookingRepository.SaveChangesAsync();

    return Ok(new { 
        message = "Your rental extension request was successfully approved and processed!", 
        bookingId = booking.Id,
        newReturnDate = booking.EndDate.ToString("yyyy-MM-dd"),
        extensionCostAdded = additionalCost,
        updatedTotalCost = booking.TotalCost
    });

    }
    [HttpPost("{id}/return")]
    [Authorize(Roles = "Admin")]

    public async Task<IActionResult>ReturnVehicle(int id)
    {
        // 1. Fetch the target booking record
        var booking = await _bookingRepository.GetByIdAsync(id);
        if(booking ==null)
        {
            return NotFound(new { message = "Booking record not found." });
        }

        // 2. Validate current state (Can't return an already completed or cancelled rental)
       if (string.Equals(booking.Status, "Completed", StringComparison.OrdinalIgnoreCase))
       {
        return BadRequest(new { message = "This booking has already been processed as Completed." });
       }
       if (string.Equals(booking.Status, "Cancelled", StringComparison.OrdinalIgnoreCase))
       {
       return BadRequest(new { message = "Cannot process a return on a Cancelled booking." });
       }
      // 3. Fetch the linked vehicle;
       var vehicle = await _vehicleRepository.GetByIdAsync(booking.VehicleId);
       if (vehicle == null)
      {
        return NotFound(new { message = "Associated vehicle could not be loaded." });
      } 
      // 4. Calculate Late Fees if they missed their return deadline
      DateTime actualReturnTime = DateTime.UtcNow;
      int lateDays = (actualReturnTime.Date - booking.EndDate.Date).Days;
      decimal lateFees = 0;
      if (lateDays > 0)
      {
           // Penalty fee rule: Charge the standard daily rate per day late + a flat $50 fine
        decimal flatFine = 50.00m;
        lateFees = (lateDays * vehicle.DailyRate) + flatFine;
      }
      else
      {
        lateDays = 0; // Negative days means they returned it early or right on time
      }
      // 5. Execute state changes across your tables
      booking.Status = "Completed";                       // Update Booking to 3 (Completed)
      booking.TotalCost += lateFees;            // Accumulate penalties onto final statement
      vehicle.Status = 0;                       // Update Vehicle to 0 (Available)
      // 6. Commit changes smoothly to SQL Server
      _bookingRepository.Update(booking);
      _vehicleRepository.Update(vehicle);
       await _bookingRepository.SaveChangesAsync();
    // 7. Compile the clean invoice manifest receipt
     var invoice  = new ReturnInvoiceDto
     {
        BookingId = booking.Id,
        VehicleName = $"{vehicle.Make} {vehicle.Model}",
        ScheduledEndDate = booking.EndDate,
        ActualReturnDate = actualReturnTime,
        LateDays = lateDays,
        LateFees = lateFees,
        FinalTotalCost = booking.TotalCost,
        Message = lateDays > 0 
            ? "Vehicle returned past schedule. Penalty fees applied." 
            : "Vehicle successfully returned on schedule. Thank you!"
        
     };
     return Ok(invoice);
    }
    /// <summary>
    /// Permanently deletes a booking record from the database.
    /// Route: DELETE api/bookings/{id}
    /// </summary>
    [HttpDelete("{id}")]
    [Authorize]
    public async Task<IActionResult> DeleteBooking(int id)
    {
        // 1. Extract Customer ID from JWT claims
        var nameIdentifier = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(nameIdentifier) || !int.TryParse(nameIdentifier, out int currentCustomerId))
        {
            return Unauthorized(new { message = "Invalid user identification context." });
        }

        // 2. Locate the booking record
        var booking = await _bookingRepository.GetByIdAsync(id);
        if (booking == null)
        {
            return NotFound(new { message = "Booking record not found." });
        }

        // 3. Security Check: Only allow the owner of the booking or an Admin to delete it
        var isUserAdmin = User.IsInRole("Admin");
        if (booking.CustomerId != currentCustomerId && !isUserAdmin)
        {
            return Forbid();
        }

        // 4. Remove record from Database
        // Note: If your repository exposes a Delete/Remove method, use _bookingRepository.Delete(booking);
        // Direct DbContext removal fallback:
        _context.Bookings.Remove(booking);
        await _context.SaveChangesAsync();

        return NoContent(); // 204 Success response
    }
    private async Task SyncVehicleStatusAsync(int vehicleId, string newBookingStatus)
{
    var vehicle = await _vehicleRepository.GetByIdAsync(vehicleId);
    if (vehicle == null) return;

    if (newBookingStatus.Equals("Approved", StringComparison.OrdinalIgnoreCase) || 
        newBookingStatus.Equals("Active", StringComparison.OrdinalIgnoreCase))
    {
        vehicle.Status = 1; // Rented / Unavailable
        _vehicleRepository.Update(vehicle);
    }
    else if (newBookingStatus.Equals("Completed", StringComparison.OrdinalIgnoreCase) || 
             newBookingStatus.Equals("Cancelled", StringComparison.OrdinalIgnoreCase))
    {
        vehicle.Status = 0; // Available
        _vehicleRepository.Update(vehicle);
    }
}
  

}
