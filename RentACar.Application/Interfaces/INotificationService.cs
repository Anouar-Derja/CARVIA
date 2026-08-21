namespace RentACar.Application.Interfaces;

public interface INotificationService
{
    Task SendBookingStatusNotificationAsync(int customerId, int bookingId, string status, string title, string message);
}