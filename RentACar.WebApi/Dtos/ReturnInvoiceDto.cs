using System;

namespace RentACar.Application.Dtos;

public class ReturnInvoiceDto
{
   public int BookingId { get; set; }
    public string VehicleName { get; set; } = string.Empty;
    public DateTime ScheduledEndDate { get; set; }
    public DateTime ActualReturnDate { get; set; }
    public int LateDays { get; set; }
    public decimal LateFees { get; set; }
    public decimal FinalTotalCost { get; set; }
    public string Message { get; set; } = string.Empty;
}