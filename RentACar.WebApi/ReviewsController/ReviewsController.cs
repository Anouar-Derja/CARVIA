using System;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RentACar.Application.DTOs;
using RentACar.Application.Interfaces;
using RentACar.Domain.Entities;
using RentACar.Infrastructure.Data;

namespace RentACar.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReviewsController : ControllerBase
{
    private readonly IReviewRepository _reviewRepository;
    private readonly RentACarDbContext _context;

    public ReviewsController(IReviewRepository reviewRepository,RentACarDbContext context)
    {
        _reviewRepository = reviewRepository;
        _context = context;

    }
    private  int?GetCurrentUserId()
    {
        var claimValue = User.FindFirst(ClaimTypes.NameIdentifier)?.Value??User.FindFirst("nameid")?.Value;
        if (int.TryParse(claimValue,out int userId))
        {
            return userId;
        }
        return null;
    }

    // CREATE: POST /api/reviews/{vehicleId}
    [HttpPost("{vehicleId}")]
    [Authorize]
    public async Task<IActionResult> CreateReview(int vehicleId, [FromBody] CreateReviewDto dto)
    {
       // Checks standard ClaimTypes AND the raw "nameid" string
    var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                      ?? User.FindFirst("nameid")?.Value;

    if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int customerId))
    {
        return Unauthorized(new { message = "Could not find a valid user ID inside your login token." });
    }

    // Now customerId will correctly be '2' instead of defaulting to '1'
    var review = new Review
    {
        VehicleId = vehicleId,
        CustomerId = customerId, //  Saves '2' to your SQL table now!
        Rating = dto.Rating,
        Comment = dto.Comment,
        CreatedAt = DateTime.UtcNow
    };

    await _reviewRepository.AddAsync(review);
    await _reviewRepository.SaveChangesAsync();

    return Ok(new { message = "Review saved successfully!" });
}
    

    //  READ BY VEHICLE: GET /api/reviews/vehicle/{vehicleId}
    [HttpGet("vehicle/{vehicleId}")]
    [AllowAnonymous] 
    public async Task<IActionResult> GetReviewsByVehicle(int vehicleId)
    {
        var reviews = await _reviewRepository.GetByVehicleIdAsync(vehicleId);
        return Ok(reviews);
    }

    //READ MY REVIEWS: GET /api/reviews/my-reviews
    [HttpGet("my-reviews")]
    [Authorize] 
    public async Task<IActionResult> GetMyReviews()
    {
        var nameIdentifier = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(nameIdentifier) || !int.TryParse(nameIdentifier, out int currentCustomerId))
        {
            return Unauthorized(new { message = "Invalid identification token context." });
        }

        var myReviews = await _reviewRepository.GetByCustomerIdAsync(currentCustomerId);
        return Ok(myReviews);
    }

    // DELETE: DELETE /api/reviews/{reviewId}
    [HttpDelete("{reviewId}")]
    [Authorize]
    public async Task<IActionResult> DeleteVehicleReview(int reviewId)
    {
        var nameIdentifier = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var userRole = User.FindFirst(ClaimTypes.Role)?.Value;

        if (string.IsNullOrEmpty(nameIdentifier) || !int.TryParse(nameIdentifier, out int currentCustomerId))
        {
            return Unauthorized(new { message = "Invalid user context tokens." });
        }

        var review = await _reviewRepository.GetByIdAsync(reviewId);
        if (review == null)
        {
            return NotFound(new { message = "The requested review record was not found." });
        }

        // Security check: Only the owner of the comment, or an Admin can delete this record row
        if (review.CustomerId != currentCustomerId && userRole != "Admin")
        {
            return Forbid("You do not have administrative clearance to remove this review entry.");
        }

        await _reviewRepository.DeleteAsync(review);
        await _reviewRepository.SaveChangesAsync();

        return Ok(new { message = "Review entry successfully dropped from SQL Server." });
    }
    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAllReviews()
    {
        var reviews = await _context.Reviews
            .Include(r => r.Customer)
            .Include(r => r.Vehicle)
            .OrderByDescending(r => r.Id)
            .Select(r => new
            {
                id = r.Id,
                rating = r.Rating,
                comment = r.Comment,
                createdAt = r.CreatedAt,
                fullName = r.Customer != null ? $"{r.Customer.FirstName} {r.Customer.LastName}" : "Verified Client",
                vehicleName = r.Vehicle != null ? $"{r.Vehicle.Make} {r.Vehicle.Model}" : "Fleet Vehicle"
            })
            .ToListAsync();

        return Ok(reviews);
    }
}