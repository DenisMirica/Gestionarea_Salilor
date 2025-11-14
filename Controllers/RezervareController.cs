using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using licenta.Data;
using licenta.Models;
using licenta.DTOs;
using System.Security.Claims;
using Licenta.DTOs;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using licenta.Services;
using Microsoft.Extensions.Hosting;
using System.ComponentModel.DataAnnotations;


namespace licenta.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class RezervareController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly GoogleService _googleService;
        private readonly IHostEnvironment _hostEnvironment;
        public RezervareController(ApplicationDbContext context,GoogleService googleService, IHostEnvironment hostEnvironment)
        {
            _context = context;
            _googleService = googleService;
            _hostEnvironment = hostEnvironment;
        }

        [Authorize(Roles = "User,Admin")]
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var rezervari = await _context.Rezervari
                .Include(r => r.Sala)
                .Where(r => r.UtilizatorId == userId)
                .ToListAsync();

            return Ok(rezervari);
        }

        [HttpPut("setrezervat/{id}")]
        public async Task<IActionResult> setRezervat(int id)
        {
            Rezervare rezervare=await _context.Rezervari
                .Include(r => r.Sala)
                .Where(r =>r.Id == id)
                .FirstOrDefaultAsync();

            if(rezervare == null)
                return NotFound();

            rezervare.rezervat = false;

            await _context.SaveChangesAsync();

            return Ok(rezervare);

        }

        [Authorize(Roles = "User,Admin")]
        [HttpGet("all")] 
        public async Task<IActionResult> GetAllReservationsForAdmin()
        {
            var rezervari = await _context.Rezervari
                .Include(r => r.Sala)
                .ToListAsync(); 
            return Ok(rezervari);
        }

        [Authorize(Roles = "User,Admin")] 
        [HttpGet("all-for-stats")]
        public async Task<IActionResult> GetAllReservationsForStats()
        {
            var rezervari = await _context.Rezervari
                .Include(r => r.Sala)
                .ToListAsync();
            return Ok(rezervari);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
          
            var rezervare = await _context.Rezervari
                .Include(r => r.Sala)
                .FirstOrDefaultAsync(r => r.Id == id && r.UtilizatorId == userId);

            if (rezervare == null)
                return NotFound();

            return Ok(rezervare);
        }


        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreareRezervareDTO rezervare)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null) return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);
            rezervare.UtilizatorId = userId;



            var sala = await _context.Sali.FindAsync(rezervare.SalaId);
            if (sala == null) return BadRequest("Sala nu exista.");

            var conflict = await _context.Rezervari
                .AnyAsync(r =>
                    r.SalaId == rezervare.SalaId &&
                    r.DataStart <= rezervare.DataEnd &&
                    r.DataEnd >= rezervare.DataStart);

            if (conflict) return BadRequest("Exista deja o rezervare in acel interval.");

            Rezervare rez = new Rezervare
            {
                UtilizatorId = rezervare.UtilizatorId,
                DataStart = rezervare.DataStart,
                DataEnd = rezervare.DataEnd,
                SalaId = rezervare.SalaId
            };  
            _context.Rezervari.Add(rez);
            await _context.SaveChangesAsync();

            return Ok(rezervare);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Rezervare updatedRezervare)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var rezervare = await _context.Rezervari.FindAsync(id);
            if (rezervare == null || rezervare.UtilizatorId != userId)
                return NotFound();

            rezervare.DataStart = updatedRezervare.DataStart;
            rezervare.DataEnd = updatedRezervare.DataEnd;

            await _context.SaveChangesAsync();

            return NoContent();
        }
        [HttpGet("export")]
        public async Task<IActionResult> ExportToPdf()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            var rezervari = await _context.Rezervari
                .Include(r => r.Sala)
                .Where(r => r.UtilizatorId == userId)
                .ToListAsync();
            if (rezervari.Count == 0)
                return NotFound("Nu exista rezervari pentru acest utilizator.");
            var document = Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Margin(50);
                    page.Header().Text("Lista Rezervarilor").FontSize(20).Bold();
                    page.Content().Table(table =>
                    {
                        table.ColumnsDefinition(columns =>
                        {
                            columns.RelativeColumn();
                            columns.RelativeColumn();
                            columns.RelativeColumn();
                            columns.RelativeColumn();
                        });
                        foreach (var rezervare in rezervari)
                        {
                            table.Cell().Text(rezervare.DataStart.ToString("g"));
                            table.Cell().Text(rezervare.DataEnd.ToString("g"));
                            table.Cell().Text(rezervare.Sala.Nume);
                            table.Cell().Text(rezervare.Sala.Descriere);
                        }
                    });
                });
            });
            var pdfBytes = document.GeneratePdf();
            return File(pdfBytes, "application/pdf", "rezervari.pdf");
        }

        [HttpGet("disponibile")]
        public async Task<ActionResult<List<Sala>>> GetSalasDisponibile(
           [FromQuery] string? search,
           [FromQuery] DateTime? dataStart,
           [FromQuery] DateTime? dataEnd,
           [FromQuery] int? capacity)
        {
            if (dataEnd <= dataStart)
                return BadRequest("DataEnd trebuie să fie după DataStart.");

            var query = _context.Sali.AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(s =>
                    EF.Functions.Like(s.Nume, $"%{search}%") ||
                    EF.Functions.Like(s.Descriere, $"%{search}%"));
            }

            if (capacity.HasValue)
            {
                query = query.Where(s => s.Capacitate >= capacity.Value);
            }

            if(dataStart.HasValue && dataEnd.HasValue)
            query = query.Where(s =>
                !_context.Rezervari.Any(r =>
                    r.SalaId == s.Id &&
                    r.DataStart < dataEnd &&
                    r.DataEnd > dataStart));

            var disponibile = await query.ToListAsync();
            return Ok(disponibile);
        }
   

    [HttpGet("export/{id}")]
        public async Task<IActionResult> ExportToPDF(int id)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            var rezervare = await _context.Rezervari
                .Include(r => r.Sala)
                .FirstOrDefaultAsync(r => r.Id == id && r.UtilizatorId == userId);

            if (rezervare == null)
                return NotFound("Rezervarea nu a fost gasita.");

            var sala = await _context.Sali.FirstOrDefaultAsync(r => r.Id == rezervare.SalaId);
            if (sala == null)
                return NotFound("Sala inexistenta");

            (double lat, double longitudine) = await _googleService.GetCoordinatesAsync(sala.Adresa);
            List<String> links = sala.Imagini;

            byte[] locationImageBytes;
            using (HttpClient client = new HttpClient())
            {
                var imageUrl = _googleService.getLocationImageFromCoordinates(lat, longitudine);
                try
                {
                    locationImageBytes = await client.GetByteArrayAsync(imageUrl);
                }
                catch (Exception ex)
                {
                    return Problem($"Could not download location image: {ex.Message}");
                }
            }

            var document = Document.Create(container =>
            {
                container.Page(page =>
                {
                    var headerStyle = TextStyle.Default.FontSize(20).SemiBold().FontColor(Colors.Blue.Medium);
                    var titleStyle = TextStyle.Default.FontSize(12).SemiBold().FontColor(Colors.Grey.Darken4);
                    var contentStyle = TextStyle.Default.FontSize(10).FontColor(Colors.Grey.Darken2);
                    var tableHeaderStyle = TextStyle.Default.SemiBold().FontColor(Colors.White);

                    page.Margin(50);

                    page.Header()
                        .ShowOnce()
                        .Row(row =>
                        {
                            row.RelativeItem().Column(column =>
                            {
                                column.Item().Text($"Confirmare Rezervare #{rezervare.Id}").Style(headerStyle);
                                column.Item().Text(DateTime.Now.ToString("dd.MM.yyyy")).FontSize(9);
                            });
                        });

                    page.Content().Column(column =>
                    {
                        column.Spacing(20);

                        column.Item().Border(1).BorderColor(Colors.Grey.Lighten2).Table(table =>
                        {
                            table.ColumnsDefinition(columns =>
                            {
                                columns.ConstantColumn(100);
                                columns.RelativeColumn();
                            });

                            table.Header(header =>
                            {
                                header.Cell().ColumnSpan(2).Background(Colors.Blue.Medium).Padding(5)
                                        .Text("Detalii Rezervare").Style(tableHeaderStyle.FontSize(14));
                            });

                            Action<string, string> AddTableRow = (label, value) =>
                            {
                                table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text(label).Style(titleStyle);
                                table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text(value).Style(contentStyle);
                            };

                            AddTableRow("Data Start:", rezervare.DataStart.ToString("dd MMMM yyyy, HH:mm"));
                            AddTableRow("Data Sfârșit:", rezervare.DataEnd.ToString("dd MMMM yyyy, HH:mm"));
                            AddTableRow("Sală:", rezervare.Sala.Nume);
                            AddTableRow("Adresă:", rezervare.Sala.Adresa);
                            AddTableRow("Descriere:", rezervare.Sala.Descriere);
                        });

                        column.Item().PaddingTop(20).Text("Locație pe Hartă").Style(titleStyle.FontSize(14));
 
                        column.Item().Border(1).BorderColor(Colors.Grey.Lighten2).Image(locationImageBytes, ImageScaling.FitArea);

                        if (links.Any())
                        {
                            column.Item().PaddingTop(20).Text("Imagini Sală").Style(titleStyle.FontSize(14));
                            foreach (string s in links)
                            {
                                string imagePath = Path.Combine(_hostEnvironment.ContentRootPath, "wwwroot", s.Replace("/", Path.DirectorySeparatorChar.ToString()));

                                if (System.IO.File.Exists(imagePath))
                                {
                                    column.Item().PaddingTop(5).Border(1).BorderColor(Colors.Grey.Lighten2).Image(imagePath, ImageScaling.FitArea);
                                }
                            }
                        }
                    });

                    page.Footer()
                        .AlignCenter()
                        .Text(x =>
                        {
                            x.Span("Pagina ");
                            x.CurrentPageNumber();
                            x.Span(" din ");
                            x.TotalPages();
                        });
                });
            });

            var pdfBytes = document.GeneratePdf();
            return File(pdfBytes, "application/pdf", $"Rezervare_{id}_{rezervare.Sala.Nume}.pdf");
        }
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var rezervare = await _context.Rezervari.FindAsync(id);

            if (rezervare == null)
            {
                return NotFound();
            }

            var currentUserId = User.FindFirst(ClaimTypes.NameIdentifier).Value;

            var isUserAdmin = User.IsInRole("Admin");

            if (rezervare.Id.ToString() != currentUserId && !isUserAdmin)
            {
                return Forbid(); 
            }

            _context.Rezervari.Remove(rezervare);
            await _context.SaveChangesAsync();

            return NoContent(); 
        }
    }
}
