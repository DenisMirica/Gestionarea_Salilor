namespace licenta.Models
{
    public class Sala
    {
        public int Id { get; set; }
        public string Nume { get; set; } = string.Empty;
        public string Descriere { get; set; } = string.Empty;
        public int Capacitate { get; set; }

        public string Adresa { get; set; }

        public string URLMaps { get; set; }
        public string LinkMaps { get; set; }
        public List<string> Imagini { get; set; } = new List<string>();


    }
}
