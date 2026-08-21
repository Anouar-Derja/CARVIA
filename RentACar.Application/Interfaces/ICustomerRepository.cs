using System.Threading.Tasks;
using RentACar.Domain.Entities;

namespace RentACar.Application.Interfaces; 
public interface ICustomerRepository : IRepository<Customer>
{
    Task<Customer?>GetCustomerAsync(string email);
}