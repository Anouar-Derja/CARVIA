using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using RentACar.Application.Interfaces;
using Microsoft.EntityFrameworkCore.Metadata.Internal;

namespace RentACar.Infrastructure.Services;
public class TokenService : ITokenService
{
    private readonly IConfiguration _configuration;
    public TokenService(IConfiguration configuration)
    {
        _configuration = configuration;
    }
    public string GenerateAccessToken(IEnumerable<Claim> claims)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]??"YourSuperSecretBackupKey"));
        var creds= new SigningCredentials(key,SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(15), // Access token lasts 15 mins
            signingCredentials: creds
        );
        return new JwtSecurityTokenHandler().WriteToken(token);

    }

     //creates a completely un-guessable long string to store in the database for long-term authentication.
    public string GenerateSecureRefreshToken()
    {
        var randomNumber = new byte[62];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(randomNumber);//It fills your empty 62-byte bucket with complete random noise
        return Convert.ToBase64String(randomNumber);
    }
    //allows your /refresh endpoint to bypass expiration rules safely, check that the signature is still authentic, 
    // and read who the user is so you can hand them a fresh new token combo!
    public ClaimsPrincipal? GetPrincipalFromExpiredToken(string token)
    {
        var tokenHandler = new JwtSecurityTokenHandler();
        var validationParameters = new TokenValidationParameters
        {
            ValidateAudience = false,
            ValidateIssuer = false,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"] ?? "YourSuperSecretBackupKey")),
            ValidateLifetime = false // Crucial to read expired tokens
        };
        try
        {
            var principal = tokenHandler.ValidateToken(token,validationParameters , out SecurityToken securityToken);
            if(securityToken is JwtSecurityToken jwtToken && jwtToken.Header.Alg.Equals(SecurityAlgorithms.HmacSha256,StringComparison.InvariantCultureIgnoreCase))
            {
                return principal;
            }
        }
        catch
        {
            return null;
        }
        return null;
        
    }

}