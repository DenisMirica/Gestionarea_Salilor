using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using licenta.Data;
using licenta.Models;
using licenta.DTOs;
using licenta.Services;
using Microsoft.Extensions.Hosting;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
namespace licenta.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class SalaController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly GoogleService _googleService;
        private readonly IHostEnvironment _hostEnvironment;

        public SalaController(ApplicationDbContext context, GoogleService googleService, IHostEnvironment hostEnvironment)
        {
            _context = context;
            _googleService = googleService;
            _hostEnvironment = hostEnvironment; 
        }

        // LGTM
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Sala>>> GetSali()
        {
            List<Sala> sali = await _context.Sali.ToListAsync();
            return sali;
        }

        // LGTM
        [HttpGet("{id}")]
        public async Task<ActionResult<Sala>> GetSala(int id)
        {
            var sala = await _context.Sali.FindAsync(id);
            if (sala == null)
                return NotFound();
            return sala;
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<ActionResult<Sala>> PostSala([FromForm] SalaDTO salaDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            Sala s = new Sala
            {
                Nume = salaDto.Nume,
                Descriere = salaDto.Descriere,
                Capacitate = salaDto.Capacitate
            };

            double lat, longitudine;
            (lat, longitudine) = await _googleService.GetCoordinatesAsync(salaDto.Adresa);
            s.Adresa = await _googleService.getLocationFromCoordinates(lat, longitudine);
            s.LinkMaps = _googleService.getLocationURL(s.Adresa);
            s.URLMaps = _googleService.getLocation(s.Adresa);
            if (salaDto.Imagini != null && salaDto.Imagini.Any())
            {
                string uploadPath = Path.Combine(_hostEnvironment.ContentRootPath, "wwwroot", "imagini", "sali");

                if (!Directory.Exists(uploadPath))
                {
                    Directory.CreateDirectory(uploadPath);
                }

                foreach (var imagineFile in salaDto.Imagini)
                {
                    if (imagineFile.Length > 0)
                    {
                        string numeFisierUnic = Guid.NewGuid().ToString() + "_" + Path.GetFileName(imagineFile.FileName);
                        string caleFisier = Path.Combine(uploadPath, numeFisierUnic);

                        using (var fileStream = new FileStream(caleFisier, FileMode.Create))
                        {
                            await imagineFile.CopyToAsync(fileStream);
                        }
                        s.Imagini.Add(Path.Combine("imagini", "sali", numeFisierUnic).Replace('\\', '/'));
                    }
                }
            }

            _context.Sali.Add(s);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetSala), new { id = s.Id }, s);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> PutSala(int id, [FromBody] ModificaSalaDTO sala)
        {

            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            Sala s = await _context.Sali.FindAsync(id);
            if (s == null)
                return NotFound();
            var areRezervari = await _context.Rezervari.AnyAsync(r => r.SalaId == id);
            if (areRezervari)
                return BadRequest("Sala are rezervări active și nu poate fi modificată.");
            if (sala.Nume.CompareTo("") != 0)
            {
                s.Nume = sala.Nume;
            }
            if (sala.Descriere.CompareTo("") != 0)
            {
                s.Descriere = sala.Descriere;
            }
            if (sala.Capacitate != s.Capacitate)
            {
                s.Capacitate = sala.Capacitate;
            }
            _context.Entry(s).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Sali.Any(s => s.Id == id))
                    return NotFound();
                throw;
            }

            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSala(int id)
        {
            var sala = await _context.Sali.FindAsync(id);
            if (sala == null)
                return NotFound();

            var areRezervari = await _context.Rezervari.AnyAsync(r => r.SalaId == id);
            if (areRezervari)
                return BadRequest("Sala are rezervări active și nu poate fi ștearsă.");

            _context.Sali.Remove(sala);
            await _context.SaveChangesAsync();

            return NoContent();
        }



        

         [HttpGet("filter")]
        public async Task<ActionResult<IEnumerable<Sala>>> FilterSali(
            [FromQuery] int? minCap,
            [FromQuery] int? maxCap,
            [FromQuery] string? search)
        {
            var query = _context.Sali.AsQueryable();

            if (minCap.HasValue)
                query = query.Where(s => s.Capacitate >= minCap.Value);
            if (maxCap.HasValue)
                query = query.Where(s => s.Capacitate <= maxCap.Value);
            if (!string.IsNullOrEmpty(search))
                query = query.Where(s => s.Nume.Contains(search) || s.Descriere.Contains(search));

            return await query.ToListAsync();
        }
        [HttpGet("test-deserialization")]
        public IActionResult TestDeserialization()
        {
            string jsonFromDb = @"[""imagini/sali/your-file-name.jpg""]";

            try
            {
                var deserializedList = System.Text.Json.JsonSerializer.Deserialize<List<string>>(jsonFromDb);
                return Ok(new
                {
                    message = "Success!",
                    itemCount = deserializedList.Count,
                    firstItem = deserializedList.FirstOrDefault()
                });
            }
            catch (System.Text.Json.JsonException ex)
            {
                return BadRequest(new
                {
                    message = "Deserialization failed!",
                    error = ex.Message,
                    path = ex.Path,
                    bytePosition = ex.BytePositionInLine
                });
            }
        }
    }
}
