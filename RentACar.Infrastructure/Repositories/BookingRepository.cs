using Microsoft.EntityFrameworkCore;
using RentACar.Application.Interfaces;
using RentACar.Domain.Entities;
using RentACar.Infrastructure.Data;
using System.Linq.Expressions;
using System.Threading.Tasks;

namespace RentACar.Infrastructure.Repositories;

public class BookingRepository : IBookingRepository 
{
    private readonly RentACarDbContext _context;

    public BookingRepository(RentACarDbContext context)
    {
        _context = context;
    }

    public async Task<Booking?> GetByIdAsync(int id)
    {
        // Added .Include(b => b.Vehicle) so single-item lookups also load vehicle details
        return await _context.Bookings
            .Include(b => b.Vehicle)
            .FirstOrDefaultAsync(b => b.Id == id);
    }

    public async Task<IEnumerable<Booking>> GetAllAsync()
    {
        // Added .Include(b => b.Vehicle) for admin views
        return await _context.Bookings
            .Include(b => b.Vehicle)
            .ToListAsync();
    }

    public async Task AddAsync(Booking entity)
    {
        await _context.Set<Booking>().AddAsync(entity);
    }

    public void Update(Booking entity)
    {
        _context.Set<Booking>().Update(entity);
    }

    public void Delete(Booking entity)
    {
        _context.Set<Booking>().Remove(entity);
    }

    public async Task SaveChangesAsync()
    {
        await _context.SaveChangesAsync();
    }

    public async Task<IEnumerable<Booking>> GetByCustomerIdAsync(int customerId)
    {
        return await _context.Bookings
            .Include(b => b.Vehicle)
            .Where(b => b.CustomerId == customerId)
            .ToListAsync();
    }

    public async Task<bool> AnyAsync(Expression<Func<Booking, bool>> predicate)
    {
        return await _context.Bookings.AnyAsync(predicate);
    }
}