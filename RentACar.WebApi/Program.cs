using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using RentACar.Application.Interfaces;
using RentACar.Infrastructure.Data;
using RentACar.Infrastructure.Repositories;
using Scalar.AspNetCore;
using Microsoft.OpenApi;
using RentACar.Infrastructure.Services;
using RentACar.WebApi.Hubs;
using RentACar.WebApi.Services;


var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSignalR();

// 1️ REGISTER CORS SERVICES FIRST (BEFORE BUILD)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins("http://localhost:5173","https://localhost:5173/CARVIA/") // Your exact Vite frontend URL
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
        
    });
    options.AddPolicy("AllowGitHubPages",
        policy => policy.WithOrigins("http://anouarderja.com", "https://anouarderja.com")
                        .AllowAnyHeader()
                        .AllowAnyMethod());
});

// Get the connection string from appsettings.json
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
var jwtKey = builder.Configuration["Jwt:Key"] ?? "DefaultFallbackSecretKeySecretKey!";

// Register your DbContext
builder.Services.AddDbContext<RentACarDbContext>(options =>
    options.UseSqlServer(connectionString, b => 
        b.MigrationsAssembly("RentACar.Infrastructure")));

// Register Security & Authentication Services
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
}).AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
    };
    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];
            var path = context.HttpContext.Request.Path;

            // If the request is for our SignalR Hub hub route, pull token from query string
            if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs/notifications"))
            {
                context.Token = accessToken;
            }
            return Task.CompletedTask;
        }
    };
});
builder.Services.AddAuthorization();

// Register Repositories

builder.Services.AddScoped<IVehicleRepository, VehicleRepository>();
builder.Services.AddScoped<IBookingRepository, BookingRepository>();
builder.Services.AddScoped<ICustomerRepository, CustomerRepository>();
builder.Services.AddScoped<IMaintenanceRepository, MaintenanceRepository>();
builder.Services.AddScoped<IReviewRepository, ReviewRepository>();
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<INotificationService, SignalRNotificationService>();
builder.Services.AddSingleton<BookingStatusSyncService>();

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
        options.JsonSerializerOptions.WriteIndented = true; 
    });

// Modern .NET 9/10 way to register API Documentation
builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer((document, context, cancellationToken) =>
    {
        var scheme = new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Name = "Authorization",
            In = ParameterLocation.Header,
            Scheme = "bearer",
            BearerFormat = "JWT",
            Description = "Enter your JWT token to authorize requests."
        };

        document.Components ??= new OpenApiComponents();
        document.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();
        
        if (!document.Components.SecuritySchemes.ContainsKey("Bearer"))
        {
            document.Components.SecuritySchemes.Add("Bearer", scheme);
        }

        document.SetReferenceHostDocument();
        return Task.CompletedTask;
    });

    options.AddOperationTransformer((operation, context, cancellationToken) =>
    {
        var hasAuthorize = context.Description.ActionDescriptor.EndpointMetadata
            .Any(m => m.GetType().Name == "AuthorizeAttribute");

        if (hasAuthorize)
        {
            operation.Security ??= new List<OpenApiSecurityRequirement>();
            operation.Security.Add(new OpenApiSecurityRequirement
            {
                { new OpenApiSecuritySchemeReference("Bearer"), new List<string>() }
            });
        }

        return Task.CompletedTask;
    });
});
builder.Services.AddHostedService(provider => provider.GetRequiredService<BookingStatusSyncService>());

var app = builder.Build();


// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

//  REMOVED HTTPS REDIRECTION TO PREVENT THE SSL SECURITY WALL FOR LOCAL DEV
// app.UseHttpsRedirection(); 

// 2️ DOCK THE CORS MIDDLEWARE PIPELINE (CRITICAL ORDER)
app.UseRouting();

// 👇 MUST be placed right here: after routing, but BEFORE authentication!
app.UseCors("AllowReactApp"); 
app.UseCors("AllowGitHubPages");
app.UseAuthentication();
app.UseAuthorization();

app.MapHub<NotificationHub>("/hubs/notifications");

app.MapControllers();

app.Run();