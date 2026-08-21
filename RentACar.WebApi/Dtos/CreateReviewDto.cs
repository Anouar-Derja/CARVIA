using System.ComponentModel.DataAnnotations;

namespace RentACar.Application.DTOs;

public class CreateReviewDto
{
    [Range(1, 5, ErrorMessage = "Rating must be between 1 and 5 stars.")]
    public int Rating { get; set; }

    [Required]
    [StringLength(500, ErrorMessage = "Comment cannot exceed 500 characters.")]
    public string Comment { get; set; } = string.Empty;
    
    }