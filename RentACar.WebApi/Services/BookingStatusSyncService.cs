using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using RentACar.Domain.Entities;
using RentACar.Infrastructure.Data;

namespace RentACar.WebApi.Services
{
    public class BookingStatusSyncService : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<BookingStatusSyncService> _logger;

        public BookingStatusSyncService(
            IServiceProvider serviceProvider, 
            ILogger<BookingStatusSyncService> logger)
        {
            _serviceProvider = serviceProvider;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("Booking Status Sync Background Service is starting.");

            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    await ProcessBookingStateTransitionsAsync(stoppingToken);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "An error occurred while synchronizing booking and vehicle states.");
                }

                // Runs every 30 minutes
                await Task.Delay(TimeSpan.FromMinutes(30), stoppingToken);
            }
        }

        public async Task<(int activated, int completed)> ProcessBookingStateTransitionsAsync(CancellationToken ct = default)
        {
            using var scope = _serviceProvider.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<RentACarDbContext>(); 
            var today = DateTime.UtcNow.Date;

            // 1. Transition Approved -> Active (Pickup Day reached)
            var dueToStart = await db.Bookings
                .Include(b => b.Vehicle)
                .Where(b => b.Status == "Approved" && b.StartDate.Date <= today)
                .ToListAsync(ct);

            foreach (var booking in dueToStart)
            {
                booking.Status = "Active";

                // Vehicle Status: 0 = Available, 1 = Rented, 2 = Maintenance
                if (booking.Vehicle != null && booking.Vehicle.Status != 2)
                {
                    booking.Vehicle.Status = 1; // Rented
                }
            }

            // 2. Transition Active -> Completed (End Date passed)
            var dueToEnd = await db.Bookings
                .Include(b => b.Vehicle)
                .Where(b => b.Status == "Active" && b.EndDate.Date < today)
                .ToListAsync(ct);

            foreach (var booking in dueToEnd)
            {
                booking.Status = "Completed";

                // Vehicle Status: 0 = Available, 1 = Rented, 2 = Maintenance
                if (booking.Vehicle != null && booking.Vehicle.Status != 2)
                {
                    booking.Vehicle.Status = 0; // Available
                }
            }

            await db.SaveChangesAsync(ct);

            return (dueToStart.Count, dueToEnd.Count);
        }
    }
}