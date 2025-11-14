using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace licenta.Models
{
    public class Rezervare
    {
        public int Id { get; set; }
        public int UtilizatorId { get; set; }
        public virtual User? Utilizator { get; set; }

        [Required]
        public DateTime DataStart { get; set; }

        [Required]
        public DateTime DataEnd { get; set; }

        public bool rezervat { get; set; }

        [Required]
        public int SalaId { get; set; }

        [ForeignKey("SalaId")]
        public Sala? Sala { get; set; }
    }
}
