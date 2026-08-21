// Path: RentACar.Infrastructure/Data/Configurations/VehicleConfiguration.cs
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RentACar.Domain.Entities;

namespace RentACar.Infrastructure.Data.Configurations;

public class VehicleConfiguration : IEntityTypeConfiguration<Vehicle>
{
    public void Configure(EntityTypeBuilder<Vehicle> builder)
    {
        builder.ToTable("Vehicles");
        builder.HasKey(v => v.Id);

        builder.Property(v => v.Make).HasMaxLength(50).IsRequired();
        builder.Property(v => v.Model).HasMaxLength(50).IsRequired();
        builder.Property(v => v.PlateNumber).HasMaxLength(20).IsRequired();
        builder.Property(v => v.DailyRate).HasColumnType("decimal(18,2)").IsRequired();

        builder.HasIndex(v => v.PlateNumber).IsUnique();

        // Soft Delete Filter: Automatically excludes items where IsDeleted == true
        builder.HasQueryFilter(v => !v.IsDeleted);
    }
}