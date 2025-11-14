using licenta.Data;
using licenta.Models;
using licenta.Services;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;

namespace licenta.DTOs
{
    public class LoginDTO
    {
        [Required]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Parola { get; set; } = string.Empty;
    }

}