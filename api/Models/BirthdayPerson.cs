using System.ComponentModel.DataAnnotations;

namespace api.Models
{
    public class BirthdayPerson
    {
        [Key]
        public int Id { get; set; }
        [Required]
        public string FullName { get; set; }
        [Required]
        public DateTime DateOfBirth { get; set; }
        public string? Relation { get; set; }
        public string? ImageUrl { get; set; }
    }
}