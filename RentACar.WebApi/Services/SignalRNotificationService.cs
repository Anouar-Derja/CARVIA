using Microsoft.AspNetCore.SignalR;
using RentACar.Application.Interfaces;
using RentACar.WebApi.Hubs;

namespace RentACar.WebApi.Services;

public class SignalRNotificationService : INotificationService
{
    private readonly IHubContext<NotificationHub> _hubContext;
    public SignalRNotificationService(IHubContext<NotificationHub> hubContext)
    {
        _hubContext = hubContext;
    }

    public async Task SendBookingStatusNotificationAsync(int customerId, int bookingId, string status, string title, string message)
    {
        await _hubContext.Clients.Group($"User_{customerId}")
            .SendAsync("ReceiveBookingNotification", new {
                title = title,
                message = message,
                bookingId = bookingId,
                status = status
            });
    }
}