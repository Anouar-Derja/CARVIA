using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using RentACar.Application.DTOs;
using RentACar.Application.Interfaces;
using RentACar.Domain.Entities;
using RentACar.Application.Dtos;

namespace RentACar.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ICustomerRepository _customerRepository;
    private readonly ITokenService _tokenService;
    private readonly IConfiguration _configuration;

    public AuthController(
        IConfiguration configuration,
        ICustomerRepository customerRepository, 
        ITokenService tokenService)
    {
        _configuration = configuration;
        _customerRepository = customerRepository;
        _tokenService = tokenService;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        string userEmail = string.Empty;
        string userRole = string.Empty;
        string userIdString = string.Empty;
        Customer? activeCustomer = null;

        // 1. SCENARIO A: Is it the Admin logging in?
        if (request.Email == "admin@rentacar.com" && request.Password == "admin123")
        {
            userEmail = request.Email;
            userRole = "Admin";
            userIdString = "1"; // Maps directly to your Admin row
            
            // Fetch admin profile from DB to persist their refresh token session
            activeCustomer = await _customerRepository.GetCustomerAsync(request.Email);
        }
        else
        {
            // 2. SCENARIO B: Is it a regular Customer logging in?
            
            activeCustomer = await _customerRepository.GetCustomerAsync(request.Email);
            
            if (activeCustomer == null)
            {
                return Unauthorized(new { message = "Invalid email or password." });
            }
            if (activeCustomer.PasswordHash!=null && activeCustomer.PasswordSalt!= null )
            {
                using var Hmac = new System.Security.Cryptography.HMACSHA512(activeCustomer.PasswordSalt);
                var computedHash = Hmac.ComputeHash(System.Text.Encoding.UTF8.GetBytes(request.Password));
              for (int i = 0; i < computedHash.Length; i++)
              {
                if (computedHash[i] != activeCustomer.PasswordHash[i])
                {
                    return Unauthorized(new { message = "Invalid email or password." });
                }
              }
            }

            // (Add your custom password verification here if you have one, e.g., BCrypt/Argon2)

            userEmail = activeCustomer.Email;
            userRole = "User"; // Safe fallback
            userIdString = activeCustomer.Id.ToString();
        }

        // 3. Generate Token Claims List
        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.Email, userEmail),
            new Claim(ClaimTypes.Name, userEmail), // Crucial for reading identity on refresh lifecycle execution
            new Claim(ClaimTypes.Role, userRole),
            new Claim(ClaimTypes.NameIdentifier, userIdString)
        };

        // 4. 🎯 Refactored: Generate Tokens via your cleaner ITokenService abstraction
        var accessToken = _tokenService.GenerateAccessToken(claims);
        var refreshToken = _tokenService.GenerateSecureRefreshToken();

        // 5. Persist the Refresh Token session tracking state down to SQL Server
        if (activeCustomer != null)
        {
            activeCustomer.RefreshToken = refreshToken;
            activeCustomer.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
            
            _customerRepository.Update(activeCustomer);
            await _customerRepository.SaveChangesAsync();
        }

        return Ok(new 
        { 
            Token = accessToken, 
            RefreshToken = refreshToken 
        });
    }

    [HttpPost("refresh")]
    [AllowAnonymous]
    public async Task<IActionResult> Refresh([FromBody] TokenRequestDto tokenDto)
    {
        /// 1. Validate and extract identity safely
    var principal = _tokenService.GetPrincipalFromExpiredToken(tokenDto.AccessToken);
    var email = principal?.Identity?.Name ?? principal?.FindFirst(ClaimTypes.Email)?.Value;

    if (string.IsNullOrEmpty(email)) 
    {
        return BadRequest(new { message = "Invalid access token session structure." });
    }

    // 2. Locate customer tracking identity via repository layer
    var customer = await _customerRepository.GetCustomerAsync(email);

    // 🔒 THE GUARDRAIL: Double-check that the token provided matches exactly what's in the database
    if (customer == null || customer.RefreshToken != tokenDto.RefreshToken || customer.RefreshTokenExpiryTime <= DateTime.UtcNow)
    {
        return BadRequest(new { message = "Invalid or expired token rotation session. Please log in again." });
    }

    // 3. Secure Token Rotation (Create fresh payload sets)
    var newAccessToken = _tokenService.GenerateAccessToken(principal!.Claims);
    var newRefreshToken = _tokenService.GenerateSecureRefreshToken();

    // 4. Update the database properties immediately
    customer.RefreshToken = newRefreshToken;
    customer.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
    
    
    _customerRepository.Update(customer);
    await _customerRepository.SaveChangesAsync();

    // 5. Return the fresh pairs to the user
    return Ok(new 
    { 
        Token = newAccessToken, 
        RefreshToken = newRefreshToken 
    });
    }
}