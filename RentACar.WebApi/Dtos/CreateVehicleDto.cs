namespace RentACar.WebApi.Dtos;

public class CreateVehicleDto
{
    public string Make { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public int Year { get; set; }
    public string PlateNumber { get; set; } = string.Empty;
    public decimal DailyRate { get; set; }
    public int Status { get; set; } // 0 = Available, 1 = Rented
}