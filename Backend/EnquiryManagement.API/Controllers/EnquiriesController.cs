
using EnquiryManagement.API.Data;
using EnquiryManagement.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace EnquiryManagement.API.Controllers
{

    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class EnquiriesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public EnquiriesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/Enquiries
        [HttpGet]
        public async Task<IActionResult> GetEnquiries()
        {
            var enquiries = await _context.Enquiries
                .Include(e => e.Service)
                .ToListAsync();

            return Ok(enquiries);
        }

        // GET: api/Enquiries/1
        [HttpGet("{id}")]
        public async Task<IActionResult> GetEnquiryById(int id)
        {
            var enquiry = await _context.Enquiries
                .Include(e => e.Service)
                .FirstOrDefaultAsync(e => e.EnquiryId == id);

            if (enquiry == null)
            {
                return NotFound("Enquiry not found");
            }

            return Ok(enquiry);
        }

        // POST: api/Enquiries
        [HttpPost]
        public async Task<IActionResult> AddEnquiry(Enquiry enquiry)
        {
            // Check whether the selected service exists
            var serviceExists = await _context.Services
                .AnyAsync(s => s.ServiceId == enquiry.ServiceId);

            if (!serviceExists)
            {
                return BadRequest("Selected service does not exist.");
            }

            // New enquiries start with Pending status
            enquiry.Status = "Pending";

            _context.Enquiries.Add(enquiry);

            await _context.SaveChangesAsync();

            return Ok(enquiry);
        }

        // PUT: api/Enquiries/1
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateEnquiry(int id, Enquiry updatedEnquiry)
        {
            if (id != updatedEnquiry.EnquiryId)
            {
                return BadRequest("Enquiry ID mismatch.");
            }

            var enquiry = await _context.Enquiries.FindAsync(id);

            if (enquiry == null)
            {
                return NotFound("Enquiry not found");
            }

            // Check whether the selected service exists
            var serviceExists = await _context.Services
                .AnyAsync(s => s.ServiceId == updatedEnquiry.ServiceId);

            if (!serviceExists)
            {
                return BadRequest("Selected service does not exist.");
            }

            // Validate status
            string[] allowedStatuses =
            {
                "Pending",
                "In Progress",
                "Completed"
            };

            if (!allowedStatuses.Contains(updatedEnquiry.Status))
            {
                return BadRequest("Invalid enquiry status.");
            }

            enquiry.CustomerName = updatedEnquiry.CustomerName;
            enquiry.Email = updatedEnquiry.Email;
            enquiry.Mobile = updatedEnquiry.Mobile;
            enquiry.ServiceId = updatedEnquiry.ServiceId;
            enquiry.Message = updatedEnquiry.Message;
            enquiry.Status = updatedEnquiry.Status;

            await _context.SaveChangesAsync();

            return Ok(enquiry);
        }

        // DELETE: api/Enquiries/1
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteEnquiry(int id)
        {
            var enquiry = await _context.Enquiries.FindAsync(id);

            if (enquiry == null)
            {
                return NotFound("Enquiry not found");
            }

            _context.Enquiries.Remove(enquiry);

            await _context.SaveChangesAsync();

            return Ok("Enquiry deleted successfully");
        }
    }
}
