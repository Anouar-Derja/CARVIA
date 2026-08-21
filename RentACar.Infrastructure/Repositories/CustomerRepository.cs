using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;
using RentACar.Application.Interfaces;
using RentACar.Domain.Entities;
using RentACar.Infrastructure.Data;

namespace RentACar.Infrastructure.Repositories;

// 🎯 Simply implement ICustomerRepository since it already includes IRepository<Customer>
public class CustomerRepository : ICustomerRepository
{
    private readonly RentACarDbContext _context;

    public CustomerRepository(RentACarDbContext context)
    {
        _context = context;
    }

    // 1️⃣ Matches your exact ICustomerRepository signature
    public async Task<Customer?> GetCustomerAsync(string email)
    {
        return await _context.Customers.FirstOrDefaultAsync(c => c.Email == email);
    }

    // 2️⃣ Matches your exact IRepository<T> signatures
    public async Task<Customer?> GetByIdAsync(int id)
    {
        return await _context.Customers.FindAsync(id);
    }

    public async Task<IEnumerable<Customer>> GetAllAsync()
    {
        return await _context.Customers.ToListAsync();
    }

    public async Task AddAsync(Customer entity)
    {
        await _context.Customers.AddAsync(entity);
    }

    public void Update(Customer entity)
    {
        _context.Customers.Update(entity);
    }

    public void Delete(Customer entity)
    {
        _context.Customers.Remove(entity);
    }

    public async Task SaveChangesAsync()
    {
        await _context.SaveChangesAsync();
    }
}