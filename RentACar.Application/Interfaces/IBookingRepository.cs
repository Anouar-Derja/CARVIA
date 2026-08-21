using RentACar.Domain.Entities;
using System.Linq.Expressions;
using System.Threading.Tasks;

namespace RentACar.Application.Interfaces;

public interface IBookingRepository : IRepository<Booking>
{
    // If you need custom booking methods later, they go here
    Task<IEnumerable<Booking>> GetByCustomerIdAsync(int customerId);
    Task<bool> AnyAsync(Expression<Func<Booking, bool>> predicate);
}