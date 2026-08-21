public class CreateMaintenanceDto
{
    public string Description { get; set; } = string.Empty;
    public DateTime MaintenanceDate { get; set; } 
    public decimal Cost { get; set; }
}