using System.ComponentModel.DataAnnotations.Schema;
using RentAcar.Domain.Common;

namespace RentACar.Domain.Entities;

public class Vehicle : BaseEntity
{
    public string Make { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public int Year { get; set; }
    public string PlateNumber { get; set; } = string.Empty;
    public decimal DailyRate { get; set; }
    public int Status { get; set; } // 0 = Available, 1 = Rented, 2 = Maintenance
    public bool IsDeleted { get; set; } // For soft deletes}

    public string? ImageUrl { get; set; }
    public ICollection<Booking> Bookings {get;set;} = new List<Booking>();
    public ICollection<MaintenanceLog> Maintenancelogs {get;set;} = new List<MaintenanceLog>();

    // 1. Navigation property to hold the matching reviews
    public ICollection<Review> Reviews {get ;set;} = new List<Review>();
    // 2. The best part: A dynamic helper property!
    [NotMapped]
    public double AverageRating => Reviews.Any()?Reviews.Average(r=>r.Rating): 0.0;
    [NotMapped]
    public int TotalReviews => Reviews.Count;

}