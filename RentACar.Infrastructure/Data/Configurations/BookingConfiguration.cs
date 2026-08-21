using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RentACar.Domain.Entities;

namespace RentACar.Infrastructure.Data.Configuration;

public class BookingConfiguration : IEntityTypeConfiguration<Booking>
{
    public void Configure(EntityTypeBuilder<Booking> builder)
    {
        builder.ToTable("Bookings");
        builder.HasKey(b=> b.Id);
        builder.Property(b => b.TotalCost).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(b => b.StartDate).IsRequired();
        builder.Property(b => b.EndDate).IsRequired();
        builder.Property(b => b.Status).IsRequired();

        // One Customer -> Many Bookings 
        builder.HasOne(b => b.Customer)
               .WithMany(c => c.Bookings)
               .HasForeignKey(b => b.CustomerId)
               .OnDelete(DeleteBehavior.Restrict);
         // One Vehicle -> Many Bookings 
        builder.HasOne(b => b.Vehicle)
               .WithMany(v => v.Bookings)
               .HasForeignKey(b => b.VehicleId)
               .OnDelete(DeleteBehavior.Restrict);


    }
}