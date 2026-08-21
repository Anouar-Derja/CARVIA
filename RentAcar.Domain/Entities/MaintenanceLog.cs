// Path: RentACar.Domain/Entities/MaintenanceLog.cs
using RentAcar.Domain.Common;

namespace RentACar.Domain.Entities;

public class MaintenanceLog : BaseEntity
{

    public int VehicleId { get; set; } // Foreign Key link to Vehicle
    public DateTime MaintenanceDate { get; set; }
    public decimal Cost { get; set; }
    public string Description { get; set; } = string.Empty;

    // Navigation property
    public Vehicle Vehicle { get; set; } = null!;
}