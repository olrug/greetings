using api.Models;
using api.Data;
using api.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using YandexCloudStorageApp.Services;

namespace api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BirthdayPersonsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly YandexStorageService _storageService;

        public BirthdayPersonsController(AppDbContext context, YandexStorageService storageService)
        {
            _context = context;
            _storageService = storageService;
        }

        // GET: api/BirthdayPersons
        [HttpGet]
        public async Task<ActionResult<IEnumerable<BirthdayPerson>>> GetAll()
        {
            return await _context.BirthdayPersons.ToListAsync();
        }

        // GET: api/BirthdayPersons/5
        [HttpGet("{id}")]
        public async Task<ActionResult<BirthdayPerson>> GetById(int id)
        {
            var person = await _context.BirthdayPersons.FindAsync(id);
            if (person == null)
                return NotFound();

            return person;
        }

        // POST: api/BirthdayPersons
        [HttpPost]
        public async Task<ActionResult<BirthdayPerson>> Create([FromForm] BirthdayPersonCreateDto dto)
        {
            try
            {
                var person = new BirthdayPerson
                {
                    FullName = dto.FullName,
                    DateOfBirth = DateTime.SpecifyKind(dto.DateOfBirth, DateTimeKind.Utc), 
                    Relation = dto.Relation
                };

                if (dto.Image != null)
                {
                    var fileKey = $"{Guid.NewGuid()}_{dto.Image.FileName}";
                    using (var stream = dto.Image.OpenReadStream())
                    {
                        await _storageService.UploadFileAsync(fileKey, stream);
                    }
                    person.ImageUrl = _storageService.GetFileUrl(fileKey);
                }

                _context.BirthdayPersons.Add(person);
                var result = await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetById), new { id = person.Id }, person);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"💥 Ошибка при сохранении в БД: {ex}");
                return StatusCode(500, "Ошибка при сохранении данных в БД");
            }
        }

        // PUT: api/BirthdayPersons/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromForm] BirthdayPersonUpdateDto dto)
        {
            var person = await _context.BirthdayPersons.FindAsync(id);
            if (person == null)
                return NotFound();

            person.FullName = dto.FullName;
            person.DateOfBirth = DateTime.SpecifyKind(dto.DateOfBirth, DateTimeKind.Utc); 
            person.Relation = dto.Relation;

            if (dto.Image != null)
            {
                // Удаляем старый файл, если был
                if (!string.IsNullOrEmpty(person.ImageUrl))
                {
                    var oldKey = Path.GetFileName(new Uri(person.ImageUrl).LocalPath);
                    await _storageService.DeleteFileAsync(oldKey);
                }

                var fileKey = $"{Guid.NewGuid()}_{dto.Image.FileName}";
                using (var stream = dto.Image.OpenReadStream())
                {
                    await _storageService.UploadFileAsync(fileKey, stream);
                }
                person.ImageUrl = _storageService.GetFileUrl(fileKey);
            }

            _context.Entry(person).State = EntityState.Modified;
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/BirthdayPersons/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var person = await _context.BirthdayPersons.FindAsync(id);
            if (person == null)
                return NotFound();

            if (!string.IsNullOrEmpty(person.ImageUrl))
            {
                var key = Path.GetFileName(new Uri(person.ImageUrl).LocalPath);
                await _storageService.DeleteFileAsync(key);
            }

            _context.BirthdayPersons.Remove(person);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}