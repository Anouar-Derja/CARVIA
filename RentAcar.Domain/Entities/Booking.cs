using RentAcar.Domain.Common;

namespace RentACar.Domain.Entities;

public class Booking : BaseEntity
{
    public int CustomerId { get; set; } // Foreign Key link to Customer
    public int VehicleId { get; set; }  // Foreign Key link to Vehicle
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public decimal TotalCost { get; set; }
    public string Status { get; set; } = "Pending";

    public string PickupLocation { get; set; } = string.Empty;
    public string ReturnLocation { get; set; } = string.Empty;


    // Navigation properties: Allows EF Core to fetch related objects easily
    public Customer Customer { get; set; } = null!;
    public Vehicle Vehicle { get; set; } = null!;
}