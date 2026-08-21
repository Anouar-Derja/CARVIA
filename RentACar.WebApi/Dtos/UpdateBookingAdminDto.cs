namespace RentACar.WebApi.Dtos;

public class UpdateBookingAdminDto
{
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public decimal TotalCost { get; set; }
    public string PickupLocation { get; set; } = string.Empty;
    public string ReturnLocation { get; set; } = string.Empty;
    public int VehicleId { get; set; }
    public int CustomerId { get; set; }
}