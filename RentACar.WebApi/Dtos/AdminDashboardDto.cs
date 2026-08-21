namespace RentACar.Application.Dtos;

public class AdminDashboardDto
{
    public decimal TotalRevenue {get;set;}
    public int TotalBookingsCount {get;set;}
    public int TotalVehiclesCount{get;set;}
    public double VehicleUtilizationRate{get;set;}
    public string MostPopularCar {get;set;} = "None";
}