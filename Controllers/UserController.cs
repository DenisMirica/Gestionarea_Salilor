using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using licenta.Data;
using licenta.Models;
using System.Security.Claims;

namespace licenta.Controllers
{
    [Authorize] 
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public UserController(ApplicationDbContext context)
        {
            _context = context;
        }

        [Authorize(Roles = "User,Admin")]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<User>>> GetUsers()
        {
            return await _context.Utilizatori.ToListAsync();
        }

        [Authorize(Roles = "User,Admin")]
        [HttpGet("{id}")]
        public async Task<ActionResult<User>> GetUser(int id)
        {
            var user = await _context.Utilizatori.FindAsync(id);
            if (user == null)
                return NotFound();

            return user;
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _context.Utilizatori.FindAsync(id);
            if (user == null)
                return NotFound();

            _context.Utilizatori.Remove(user);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [Authorize(Roles = "User,Admin")]
        [HttpGet("me/reservations")]
        public async Task<ActionResult<IEnumerable<Rezervare>>> GetMyReservations()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);

            var rezervari = await _context.Rezervari
                .Include(r => r.Sala)
                .Where(r => r.UtilizatorId == userId)
                .ToListAsync();

            return Ok(rezervari);
        }

        [Authorize(Roles = "User,Admin")]
        [HttpGet("available-rooms")]
        public async Task<ActionResult<IEnumerable<Sala>>> GetAvailableRooms([FromQuery] DateTime start, [FromQuery] DateTime end)
        {
            if (start >= end)
                return BadRequest("Data de început trebuie să fie mai mică decât data de sfârșit.");

            var ocupate = await _context.Rezervari
                .Where(r => r.DataStart < end && r.DataEnd > start)
                .Select(r => r.SalaId)
                .ToListAsync();

            var disponibile = await _context.Sali
                .Where(s => !ocupate.Contains(s.Id))
                .ToListAsync();

            return Ok(disponibile);
        }

        [Authorize(Roles = "User,Admin")]
        [HttpGet("filter-users")]
        public async Task<ActionResult<IEnumerable<User>>> FilterAndSortUsers([FromQuery] string? role, [FromQuery] string? orderBy)
        {
            var query = _context.Utilizatori.AsQueryable();

            if (!string.IsNullOrEmpty(role))
                query = query.Where(u => u.Rol == role);

            query = orderBy switch
            {
                "nume" => query.OrderBy(u => u.Nume),
                "email" => query.OrderBy(u => u.Email),
                _ => query.OrderBy(u => u.Id)
            };

            return await query.ToListAsync();
        }

        [Authorize(Roles = "User,Admin")]
        [HttpPut("me")]
        public async Task<IActionResult> UpdateCurrentUser([FromBody] UpdateUserDTO updatedUser)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);
            var user = await _context.Utilizatori.FindAsync(userId);
            if (user == null)
                return NotFound();
            
            if (updatedUser.Nume != null)
            {
                user.Nume = updatedUser.Nume;
            }
            
            if(updatedUser.Email!=null)
                user.Email = updatedUser.Email;

            if(updatedUser.Telefon!=null)
                user.Telefon = updatedUser.Telefon;
            
            if(updatedUser.Companie != null)
               user.Companie = updatedUser.Companie;

            await _context.SaveChangesAsync();

            return Ok("Datele au fost actualizate cu succes.");
        }

        [Authorize(Roles = "User,Admin")]
        [HttpGet("me")]
        public async Task<ActionResult<User>> GetCurrentUser()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);
            var user = await _context.Utilizatori.FindAsync(userId);
            if (user == null)
                return NotFound();

            return Ok(user);
        }

    }
}
