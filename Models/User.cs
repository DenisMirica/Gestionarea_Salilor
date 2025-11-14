using System.ComponentModel.DataAnnotations;

namespace licenta.Models
{
    public class User
    {
        public int Id { get; set; }

        [Required]
        public string Nume { get; set; }

        [Required]
        public string Email { get; set; }

        [Required]
        public string Parola { get; set; }

        public string? Telefon { get; set; }
        public string? Companie { get; set; }


        public string Rol { get; set; } = "User";

        public ICollection<Rezervare>? Rezervari { get; set; }
    }
}
