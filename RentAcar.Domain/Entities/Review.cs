using System;

namespace RentACar.Domain.Entities;
public class Review
{
    public int Id { get; set; }
    public int VehicleId { get; set; }
    public int CustomerId { get; set; }
    public int Rating { get; set; } // 1 to 5 Stars
    public string Comment { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation property
    public Vehicle? Vehicle { get; set; }
    public Customer? Customer { get; set; }
}