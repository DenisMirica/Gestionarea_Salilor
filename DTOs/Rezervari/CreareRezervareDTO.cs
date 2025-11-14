using licenta.Data;
using licenta.Models;
using licenta.Services;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;

namespace Licenta.DTOs
{
    public class CreareRezervareDTO
    {
        [Required]
        public DateTime DataStart { get; set; }

        [Required]
        public DateTime DataEnd { get; set; }
        [Required]
        public int SalaId { get; set; }

        [Required]
        public int UtilizatorId { get; set; }



    }

}