// Path: RentACar.Domain/Entities/Customer.cs
using RentAcar.Domain.Common;
namespace RentACar.Domain.Entities;

public class Customer : BaseEntity
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string DriverLicenceNumber { get; set; } = string.Empty;

    public byte[] PasswordHash { get; set; } = Array.Empty<byte>();
    public byte[] PasswordSalt { get; set; } = Array.Empty<byte>();

    // Navigation Property: Relates one customer to their history of rentals
    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();

    public string?RefreshToken { get; set; }
    public DateTime? RefreshTokenExpiryTime{get;set;}
}