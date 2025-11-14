using licenta.Data;
using licenta.Models;
using licenta.Services;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;

namespace licenta.DTOs
{
    public class RegisterDTO
    {
        [Required]
        public string Email { get; set; }

        [Required]
        public string Parola { get; set; }
        [Required]
        public string Telefon { get; set; }

        [Required]
        public string Nume { get; set; }    

    }

}