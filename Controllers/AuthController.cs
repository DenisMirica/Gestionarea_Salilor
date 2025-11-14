using licenta.Data;
using licenta.Models;
using licenta.Services;
using Microsoft.AspNetCore.Mvc;
using BCrypt.Net;
using licenta.DTOs;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace licenta.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [AllowAnonymous]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly AuthService _authService;

        public AuthController(ApplicationDbContext context, AuthService authService)
        {
            _context = context;
            _authService = authService;
        }

        [HttpPost("register")]
        public IActionResult Register([FromBody] RegisterDTO dto)
        {
            if (_context.Utilizatori.Any(u => u.Email == dto.Email))
                return BadRequest("User already exists");

            var user = new User
            {
                Email = dto.Email,
                Parola = BCrypt.Net.BCrypt.HashPassword(dto.Parola),
                Telefon = dto.Telefon,
                Nume = dto.Nume,
                Rol = "User"
            };

            _context.Utilizatori.Add(user);
            _context.SaveChanges();

            return Ok(new { message = "Registered successfully" });
        }

        [Authorize]
        [HttpPut("user/password")]
        public async Task<IActionResult> ChangePassword([FromBody] PasswordChangeDTO dto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            var user = await _context.Utilizatori.FindAsync(int.Parse(userIdClaim.Value));
            if (user == null)
                return NotFound("Utilizatorul nu a fost găsit.");

            if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, user.Parola))
                return BadRequest(new { message = "Parola curentă este incorectă." });

            if (string.IsNullOrEmpty(dto.NewPassword) || dto.NewPassword.Length < 6)
                return BadRequest(new { message = "Noua parolă trebuie să aibă cel puțin 6 caractere." });

            user.Parola = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);

            _context.Utilizatori.Update(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Parola a fost schimbată cu succes!" });
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginDto dto)
        {
            var user = _context.Utilizatori
                        .FirstOrDefault(u => u.Email == dto.Email);
            if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Parola, user.Parola))
                return Unauthorized("Email sau parolă incorectă");

            var token = _authService.GenerateToken(user);

            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Expires = DateTime.UtcNow.AddHours(24),
                SameSite = SameSiteMode.Lax,
                Secure = false
            };
            Response.Cookies.Append("jwt", token, cookieOptions);

            return Ok(new { message = "Login successful" });
        }

        [HttpPost("logout")]
        public IActionResult Logout()
        {
            Response.Cookies.Append("jwt", "",
                new CookieOptions
                {
                    Expires = DateTime.UtcNow.AddDays(-1),
                    HttpOnly = true,
                    SameSite = SameSiteMode.Lax,
                    Secure = false            
                });
            return Ok(new { message = "Logged out" });

        }

        [Authorize]
        [HttpGet("user/me")]
        public IActionResult GetMe()
        {
            var jwt = Request.Cookies["jwt"];
            if (string.IsNullOrEmpty(jwt))
                return Unauthorized();

            var token = _authService.VerifyToken(jwt);
            if (token == null)
                return Unauthorized(new { message = "Token invalid sau expirat" });

            try
            {
                var userId = token.Claims
                                  .First(c => c.Type == ClaimTypes.NameIdentifier)
                                  .Value;
                var user = _context.Utilizatori.Find(int.Parse(userId));
                return Ok(new
                {
                    id = user.Id,
                    nume = user.Nume,
                    email = user.Email,
                    telefon = user.Telefon,
                    rol = user.Rol,
                    companie = user.Companie
                });
            }
            catch
            {
                return Unauthorized();
            }
        }

        [Authorize]
        [HttpGet("user/info")]
        public IActionResult GetAllInfo()
        {
            var jwt = Request.Cookies["jwt"];
            if (string.IsNullOrEmpty(jwt))
                return Unauthorized();

            var token = _authService.VerifyToken(jwt);
            if (token == null)
                return Unauthorized(new { message = "Token invalid sau expirat" });

            var userId = token.Claims
                              .First(c => c.Type == ClaimTypes.NameIdentifier)
                              .Value;
            var user = _context.Utilizatori.Find(int.Parse(userId));

            return Ok(new
            {
                id = user.Id,
                nume = user.Nume,
                email = user.Email,
                telefon = user.Telefon,
                rol = user.Rol
            });
        }
    }
}
