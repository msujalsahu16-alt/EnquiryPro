
using System.ComponentModel.DataAnnotations;

namespace EnquiryManagement.API.Models
{
    public class Enquiry
    {
        public int EnquiryId { get; set; }

        [Required(ErrorMessage = "Customer name is required.")]
        [StringLength(100, ErrorMessage = "Customer name cannot exceed 100 characters.")]
        public string CustomerName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Email is required.")]
        [EmailAddress(ErrorMessage = "Please enter a valid email address.")]
        [StringLength(150, ErrorMessage = "Email cannot exceed 150 characters.")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Mobile number is required.")]
        [RegularExpression(@"^[6-9][0-9]{9}$",
            ErrorMessage = "Enter a valid 10-digit Indian mobile number.")]
        public string Mobile { get; set; } = string.Empty;

        [Range(1, int.MaxValue, ErrorMessage = "Please select a valid service.")]
        public int ServiceId { get; set; }

        [StringLength(1000, ErrorMessage = "Message cannot exceed 1000 characters.")]
        public string? Message { get; set; }

        [Required]
        [StringLength(20)]
        public string Status { get; set; } = "Pending";

        // Navigation property
        public Service? Service { get; set; }
    }
}
