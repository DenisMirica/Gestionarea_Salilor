using Microsoft.EntityFrameworkCore;
using licenta.Models;
using System.Text.Json;

namespace licenta.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options) { }

        public DbSet<Sala> Sali { get; set; }

        public DbSet<Rezervare> Rezervari { get; set; }

        public DbSet<User> Utilizatori { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<Sala>()
                .Property(s => s.Imagini)
                .HasConversion(
                    v => JsonSerializer.Serialize(v, (JsonSerializerOptions)null),
                    v => JsonSerializer.Deserialize<List<string>>(v, (JsonSerializerOptions)null)
                );
        }
    }
}
