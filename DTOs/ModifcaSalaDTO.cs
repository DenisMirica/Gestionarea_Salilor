using licenta.Data;
using licenta.Models;
using licenta.Services;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;

namespace licenta.DTOs
{
    public class ModificaSalaDTO
    {

        public string Nume { get; set; }
        public string Descriere { get; set; }

        public int Capacitate { get; set; }





    }

}