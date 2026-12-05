
using EnquiryManagement.API.Data;
using EnquiryManagement.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;

namespace EnquiryManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ServicesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ServicesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/Services
        // Admin and Staff can view services
        [HttpGet]
        public async Task<IActionResult> GetServices()
        {
            var services = await _context.Services.ToListAsync();

            return Ok(services);
        }

        // GET: api/Services/1
        // Admin and Staff can view a service
        [HttpGet("{id}")]
        public async Task<IActionResult> GetServiceById(int id)
        {
            var service = await _context.Services.FindAsync(id);

            if (service == null)
            {
                return NotFound("Service not found");
            }

            return Ok(service);
        }

        // POST: api/Services
        // Only Admin can add services
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AddService(Service service)
        {
            _context.Services.Add(service);

            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetServiceById),
                new { id = service.ServiceId },
                service
            );
        }

        // PUT: api/Services/4
        // Only Admin can update services
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateService(int id, Service updatedService)
        {
            var service = await _context.Services.FindAsync(id);

            if (service == null)
            {
                return NotFound("Service not found");
            }

            service.ServiceName = updatedService.ServiceName;
            service.Description = updatedService.Description;
            service.IsActive = updatedService.IsActive;

            await _context.SaveChangesAsync();

            return Ok(service);
        }

        // DELETE: api/Services/4
        // Only Admin can delete services
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteService(int id)
        {
            var service = await _context.Services.FindAsync(id);

            if (service == null)
            {
                return NotFound("Service not found");
            }

            _context.Services.Remove(service);

            await _context.SaveChangesAsync();

            return Ok("Service deleted successfully");
        }
    }
}
