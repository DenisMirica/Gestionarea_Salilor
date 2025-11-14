using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Licenta.Migrations
{
    /// <inheritdoc />
    public partial class AddUserModel : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ParolaHash",
                table: "Utilizatori");

            migrationBuilder.RenameColumn(
                name: "Rol",
                table: "Utilizatori",
                newName: "Parola");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Parola",
                table: "Utilizatori",
                newName: "Rol");

            migrationBuilder.AddColumn<string>(
                name: "ParolaHash",
                table: "Utilizatori",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }
    }
}
