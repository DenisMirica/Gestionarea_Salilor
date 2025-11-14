using System.ComponentModel.DataAnnotations;

public class LoginDto
{
    [Required]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string Parola { get; set; } = string.Empty;
}
