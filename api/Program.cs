using api.Data;
using Microsoft.EntityFrameworkCore;
using DotNetEnv;
using Amazon.S3;
using Amazon.S3.Model;
using YandexCloudStorageApp.Services;

var builder = WebApplication.CreateBuilder(args);

string? dbName = Environment.GetEnvironmentVariable("POSTGRES_DB");
string? dbUser = Environment.GetEnvironmentVariable("POSTGRES_USER");
string? dbPass = Environment.GetEnvironmentVariable("POSTGRES_PASSWORD");

string connectionString = $"Host=db;Port=5432;Database={dbName};Username={dbUser};Password={dbPass}";

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));

string? serviceUrl = Environment.GetEnvironmentVariable("SERVICE_URL");
string? accessKey = Environment.GetEnvironmentVariable("ACCESS_KEY");
string? secretKey = Environment.GetEnvironmentVariable("SECRET_KEY");

builder.Services.AddSingleton<IAmazonS3>(sp =>
{
    var s3Config = new AmazonS3Config
    {
        ServiceURL = serviceUrl,
        ForcePathStyle = true
    };
    return new AmazonS3Client(accessKey, secretKey, s3Config);
});

builder.Services.AddScoped<YandexStorageService>();
builder.Services.AddControllers();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy
            .AllowAnyOrigin()
            .AllowAnyMethod()
            .AllowAnyHeader();
    });
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

    try
    {
        await db.Database.MigrateAsync();
        if (await db.Database.CanConnectAsync())
        {
            Console.WriteLine("✅ Подключение к PostgreSQL успешно");
        }
        else
        {
            Console.WriteLine("❌ Не удалось подключиться к PostgreSQL");
        }
    }
    catch (Exception ex)
    {
        Console.WriteLine("❌ Ошибка подключения к PostgreSQL: " + ex.Message);
    }

    var s3 = scope.ServiceProvider.GetRequiredService<IAmazonS3>();
    var bucketName = Environment.GetEnvironmentVariable("BUCKET_NAME");

    try
    {
        var objects = await s3.ListObjectsV2Async(new ListObjectsV2Request
        {
            BucketName = bucketName,
            MaxKeys = 5
        });

        Console.WriteLine("✅ Подключение к S3 успешно.");
    }
    catch (Exception ex)
    {
        Console.WriteLine("❌ Ошибка подключения к S3: " + ex.Message);
    }
}

app.UseCors();
app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();