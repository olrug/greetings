namespace api.Dtos
{
    public class BirthdayPersonCreateDto
    {
        public string FullName { get; set; }
        public DateTime DateOfBirth { get; set; }
        public string? Relation { get; set; }
        public IFormFile? Image { get; set; }
    }
}
    