using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RentACar.Infrastructure.Data;
using RentACar.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace RentACar.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")] 
[Authorize]

public class CustomersController : ControllerBase
{
    private readonly RentACarDbContext _context;
    public CustomersController(RentACarDbContext context)
    {
        _context = context;
    }
    [HttpPost]
    [AllowAnonymous]
    public async Task<IActionResult> RegisterCustomer([FromBody]CreateCustomerDto dto)
    {
          // 1. Validate if email is already taken

         var emailExists = await _context.Customers.AnyAsync(c=>c.Email ==dto.Email);
        if(emailExists)
        {
            return BadRequest(new { message = "Email is already registered." });
        }
        using var hmac = new System.Security.Cryptography.HMACSHA512();
        byte[] passwordSalt = hmac.Key;
        byte[] passwordHash = hmac.ComputeHash(System.Text.Encoding.UTF8.GetBytes(dto.Password));

        var customer = new Customer
        {
        FirstName = dto.FirstName,
        LastName = dto.LastName,
        Email = dto.Email,
        PhoneNumber = dto.PhoneNumber,
        DriverLicenceNumber = dto.DriverLicenceNumber,
        PasswordHash = passwordHash,
        PasswordSalt = passwordSalt

       };
      _context.Customers.Add(customer);
       await _context.SaveChangesAsync();

       return Ok(customer);
       
    }
    [HttpGet]
[Authorize(Roles = "Admin")]
public async Task<IActionResult> GetAllCustomers()
{
    var customers = await _context.Customers
        .Select(c => new
        {
            id = c.Id,
            firstName = c.FirstName,
            lastName = c.LastName,
            fullName = $"{c.FirstName} {c.LastName}",
            email = c.Email,
            phoneNumber = c.PhoneNumber,
            driverLicenceNumber = c.DriverLicenceNumber
        })
        .ToListAsync();

    return Ok(customers);
}
    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> GetCurrentCustomer()
    {
        var userEmail = User.FindFirstValue(ClaimTypes.Email) ?? User.FindFirstValue("sub") ?? User.Identity?.Name;
        if (string.IsNullOrEmpty(userEmail)) return Unauthorized();

        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Email == userEmail);
        if (customer == null) return NotFound(new { message = "Customer record not found." });

        return Ok(new
        {
            id = customer.Id,
            firstName = customer.FirstName,
            lastName = customer.LastName,
            fullName = $"{customer.FirstName} {customer.LastName}",
            email = customer.Email,
            phoneNumber = customer.PhoneNumber,
            driverLicenceNumber = customer.DriverLicenceNumber
        });
    }
    [HttpPut("me")]
    [Authorize]
    public async Task<IActionResult> UpdateCurrentCustomer([FromBody] UpdateCustomerDto dto)
    {
        var userEmail = User.FindFirstValue(ClaimTypes.Email) ?? User.FindFirstValue("sub") ?? User.Identity?.Name;
        if (string.IsNullOrEmpty(userEmail)) return Unauthorized();

        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Email == userEmail);
        if (customer == null) return NotFound(new { message = "Customer profile not found." });

        // Check if new email is taken by another account
        if (dto.Email != customer.Email)
        {
            var emailTaken = await _context.Customers.AnyAsync(c => c.Email == dto.Email && c.Id != customer.Id);
            if (emailTaken) return BadRequest(new { message = "Email is already in use by another account." });
        }

        customer.FirstName = dto.FirstName;
        customer.LastName = dto.LastName;
        customer.Email = dto.Email;
        customer.PhoneNumber = dto.PhoneNumber;
        customer.DriverLicenceNumber = dto.DriverLicenceNumber;

        _context.Customers.Update(customer);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Profile updated successfully!", fullName = $"{customer.FirstName} {customer.LastName}" });
    }

    // 3. DELETE Account Record
    [HttpDelete("me")]
    [Authorize]
    public async Task<IActionResult> DeleteAccount()
    {
        var userEmail = User.FindFirstValue(ClaimTypes.Email) ?? User.FindFirstValue("sub") ?? User.Identity?.Name;
        if (string.IsNullOrEmpty(userEmail)) return Unauthorized();

        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Email == userEmail);
        if (customer == null) return NotFound(new { message = "Customer profile not found." });

        // Remove active customer record
        _context.Customers.Remove(customer);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Account successfully purged from system." });
    }
    [HttpPut("change-password")]
    [Authorize]
    public async Task <IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
    {
        var userEmail = User.FindFirstValue(ClaimTypes.Email)??User.FindFirstValue("sub")??User.Identity?.Name;
        if(string.IsNullOrEmpty(userEmail))
        {
            return Unauthorized();
        }
        var customer = await _context.Customers.FirstOrDefaultAsync(c=>c.Email==userEmail);
        if(customer ==null)return NotFound(new { message = "Customer not found." });

        // 1. Verify Current Password (If Hash Exists)
       // 1. Verify Current Password directly against stored Salt and Hash
       using (var hmac = new System.Security.Cryptography.HMACSHA512(customer.PasswordSalt))
       {
          var computedHash = hmac.ComputeHash(System.Text.Encoding.UTF8.GetBytes(dto.CurrentPassword));
        for (int i = 0; i < computedHash.Length; i++)
        {
            if (computedHash[i] != customer.PasswordHash[i])
            {
                return BadRequest(new { message = "Current password is incorrect." });
            }
        }
       }
        // 2. Hash and Salt New Password
        using (var newHmac = new System.Security.Cryptography.HMACSHA512())
       {
        customer.PasswordSalt = newHmac.Key;
        customer.PasswordHash = newHmac.ComputeHash(System.Text.Encoding.UTF8.GetBytes(dto.NewPassword));
       }

        _context.Customers.Update(customer);
        await _context.SaveChangesAsync();

         return Ok(new { message = "Password updated successfully!" });
        
    }

    // Public endpoint for "Forgot Password" flow
    [HttpPut("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto dto)
    {
        // 1. Verify user identity using Email AND DriverLicenceNumber
        var customer = await _context.Customers.FirstOrDefaultAsync(c => 
            c.Email.ToLower() == dto.Email.ToLower() && 
            c.DriverLicenceNumber.ToLower() == dto.DriverLicenceNumber.ToLower());

        if (customer == null)
        {
            return BadRequest(new { message = "Details do not match database records." });
        }

        // 2. Hash and Salt New Password
        using (var newHmac = new System.Security.Cryptography.HMACSHA512())
        {
            customer.PasswordSalt = newHmac.Key;
            customer.PasswordHash = newHmac.ComputeHash(System.Text.Encoding.UTF8.GetBytes(dto.NewPassword));
        }

        _context.Customers.Update(customer);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Password updated successfully!" });
    }




}