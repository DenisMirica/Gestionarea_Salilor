using licenta.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace licenta.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class GoogleController : ControllerBase
    {
        private readonly GoogleService _mapsService;
        public GoogleController(GoogleService mapsService)
        {
            _mapsService = mapsService;
        }

        [HttpGet("coordinates")]
        public async Task<IActionResult> GetCoordinates(string location)
        {
            if (string.IsNullOrEmpty(location))
            {
                return BadRequest("Location parameter is required.");
            }

            try
            {
                var (latitude, longitude) = await _mapsService.GetCoordinatesAsync(location);
                return Ok(new { Latitude = latitude, Longitude = longitude });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Error: {ex.Message}");
            }
        }
        [HttpGet("id")]
        public async Task<IActionResult> GetId(string location)
        {
            if (string.IsNullOrEmpty(location))
            {
                return BadRequest("Location parameter is required.");
            }

            try
            {
                var id = await _mapsService.GetIdfromLocationAsync(location);
                return Ok(id);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Error: {ex.Message}");
            }
        }
        [HttpGet("location")]
        public async Task<IActionResult> GetLocation(double latitude, double longitude)
        {
            try
            {
                var location = await _mapsService.getLocationFromCoordinates(latitude, longitude);
                return Ok(location);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Error: {ex.Message}");
            }
        }
    }
}