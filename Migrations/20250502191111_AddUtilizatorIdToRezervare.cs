using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Licenta.Migrations
{
    /// <inheritdoc />
    public partial class AddUtilizatorIdToRezervare : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "UtilizatorId",
                table: "Rezervari",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Rezervari_UtilizatorId",
                table: "Rezervari",
                column: "UtilizatorId");

            migrationBuilder.AddForeignKey(
                name: "FK_Rezervari_Utilizatori_UtilizatorId",
                table: "Rezervari",
                column: "UtilizatorId",
                principalTable: "Utilizatori",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Rezervari_Utilizatori_UtilizatorId",
                table: "Rezervari");

            migrationBuilder.DropIndex(
                name: "IX_Rezervari_UtilizatorId",
                table: "Rezervari");

            migrationBuilder.DropColumn(
                name: "UtilizatorId",
                table: "Rezervari");
        }
    }
}
