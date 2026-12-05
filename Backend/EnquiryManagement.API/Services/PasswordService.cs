
using EnquiryManagement.API.Models;
using Microsoft.AspNetCore.Identity;

namespace EnquiryManagement.API.Services
{
    public class PasswordService
    {
        private readonly PasswordHasher<User> _passwordHasher;

        public PasswordService()
        {
            _passwordHasher = new PasswordHasher<User>();
        }

        // Convert plain password into a secure hash
        public string HashPassword(User user, string password)
        {
            return _passwordHasher.HashPassword(user, password);
        }

        // Verify entered password against stored hash
        public bool VerifyPassword(User user, string hashedPassword, string enteredPassword)
        {
            var result = _passwordHasher.VerifyHashedPassword(
                user,
                hashedPassword,
                enteredPassword
            );

            return result == PasswordVerificationResult.Success ||
                   result == PasswordVerificationResult.SuccessRehashNeeded;
        }
    }
}
