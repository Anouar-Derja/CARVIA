using System.ComponentModel.DataAnnotations;

namespace RentACar.WebApi.Dtos;
public class CreateBookingDto
{
    [Required]
    public int VehicleId { get; set; }

    [Required]
    public DateTime StartDate { get; set; }

    [Required]
    public DateTime EndDate { get; set; }

    [Required]
    public string PickupLocation { get; set; } = string.Empty;
    
    [Required]
    public string ReturnLocation { get; set; } =string.Empty;
}