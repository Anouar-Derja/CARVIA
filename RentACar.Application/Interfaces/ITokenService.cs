using System.Collections.Generic;
using System.Security.Claims;

namespace RentACar.Application.Interfaces;
public interface ITokenService
{
    string GenerateAccessToken(IEnumerable<Claim> claims);
    string GenerateSecureRefreshToken();
    ClaimsPrincipal? GetPrincipalFromExpiredToken(string token);
}