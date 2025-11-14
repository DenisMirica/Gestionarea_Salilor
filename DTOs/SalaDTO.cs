using licenta.Data;
using licenta.Models;
using licenta.Services;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;

namespace licenta.DTOs
{
    public class SalaDTO
    {

        [Required]
        public string Nume { get; set; }

        [Required]
        public string Descriere { get; set; }

        [Required]
        public int Capacitate { get; set; }

        [Required]
        public string Adresa { get; set; }

        public string? LinkMaps { get; set; }

        public List<IFormFile> Imagini { get; set; }

    }

}