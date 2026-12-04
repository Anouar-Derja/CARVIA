# CARVIA - Modern Car Rental Management System

<p align="center">
  <strong>A Full-Stack Car Rental Platform Built with React, ASP.NET Core and SQL Server</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Backend-ASP.NET%20Core-512BD4?style=for-the-badge&logo=dotnet&logoColor=white" alt="ASP.NET Core"/>
  <img src="https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/Language-C%23-239120?style=for-the-badge&logo=csharp&logoColor=white" alt="C#"/>
  <img src="https://img.shields.io/badge/Database-SQL%20Server-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white" alt="SQL Server"/>
</p>

<p align="center">
  <a href="#overview">Overview</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#features">Features</a> •
  <a href="#technology-stack">Tech Stack</a> •
  <a href="#getting-started">Getting Started</a>
</p>

---

## Overview

**CARVIA** is a full-stack car rental management platform designed to provide a modern and streamlined vehicle rental experience.

The project combines a React-based frontend with a structured ASP.NET Core Web API backend, following a layered architecture inspired by Clean Architecture principles.

The main objective is to build a maintainable, secure, and extensible application while applying real-world software engineering practices.

### Project Goals

- Build a complete client-server application.
- Develop RESTful APIs using ASP.NET Core.
- Organize backend responsibilities into independent layers.
- Implement secure authentication and authorization.
- Manage relational data using SQL Server.
- Create a responsive and intuitive user interface.
- Apply maintainable coding practices and separation of concerns.

---

## Architecture

CARVIA uses a layered backend architecture consisting of four main projects.

```text
CARVIA
│
├── RentAcar.Domain
│   └── Core business models and rules
│
├── RentACar.Application
│   └── Application logic and use cases
│
├── RentACar.Infrastructure
│   └── Data access and external implementations
│
├── RentACar.WebApi
│   └── HTTP endpoints and API configuration
│
├── rentacar-frontend
│   └── React user interface
│
├── production.sql
│   └── SQL database script
│
└── RentACarSystem.slnx
    └── .NET solution
```

### Backend Layer Responsibilities

| Layer | Responsibility |
|---|---|
| Domain | Core entities and business rules |
| Application | Use cases, DTOs and application abstractions |
| Infrastructure | Persistence and technical implementations |
| WebApi | Controllers, HTTP requests and API configuration |

### Dependency Direction

The architecture aims to keep business logic independent of infrastructure details.

```text
       WebApi
          |
          v
     Application
          |
          v
        Domain

 Infrastructure
       |
       +------> Implements application abstractions
```

The Domain layer remains independent of external frameworks and database technologies.

---

## Features

CARVIA is designed around the following application capabilities:

- Vehicle rental management.
- Vehicle discovery and search.
- Rental booking workflow.
- User authentication.
- Token-based authentication with JWT.
- Refresh-token authentication flow.
- Backend API and frontend integration.
- Relational database management.
- Responsive frontend experience.

---

## Technology Stack

### Backend

| Technology | Purpose |
|---|---|
| C# | Main programming language |
| ASP.NET Core Web API | Backend API development |
| .NET | Application runtime and platform |
| JWT | Authentication |
| SQL Server | Relational database |
| Entity Framework Core | Include only if used in the current backend |
 
### Frontend

| Technology | Purpose |
|---|---|
| React | Component-based UI |
| JavaScript | Frontend application logic |
| CSS | Styling and responsive layouts |
| HTTP / JSON | Frontend-backend communication |

---

## Engineering Principles

CARVIA emphasizes maintainable software design and clear separation of responsibilities.

### Clean Architecture

Separates the application into independent layers to reduce coupling and improve maintainability.

### SOLID Principles

Uses object-oriented design principles to encourage maintainable and extensible code.

### Separation of Concerns

Each layer has a defined responsibility rather than combining business logic, database operations and HTTP handling.

### Dependency Injection

Supports loosely coupled components through dependency management.

### DTO Pattern

Separates data exchanged through API contracts from internal domain models.

### RESTful API Design

Uses HTTP-based communication between the React frontend and ASP.NET Core backend.

---

## Authentication and Security

Authentication is an important part of CARVIA's backend.

The authentication implementation includes:

- JWT-based authentication.
- Access-token handling.
- Refresh-token flow.
- Protected API endpoints.
- Authentication and authorization separation.

**Security considerations:**

- Keep secrets outside source control.
- Store passwords securely using an appropriate password-hashing mechanism.
- Validate incoming requests.
- Protect sensitive endpoints.
- Use HTTPS in production.
- Handle token expiration and refresh securely.

---

## Database

CARVIA uses Microsoft SQL Server for relational data management.

The repository includes a production SQL script:

```text
production.sql
```

Database responsibilities include storing application data and maintaining relationships between the system's entities.

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

- [.NET SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/)
- [SQL Server](https://www.microsoft.com/en-us/sql-server)
- [Git](https://git-scm.com/)
- Visual Studio or Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/Anouar-Derja/CARVIA.git

cd CARVIA
```

### 2. Configure the Database

Prepare your SQL Server database.

Review the `production.sql` script and configure the appropriate database connection settings for your environment.

### 3. Configure the Backend

Open the backend solution:

```bash
dotnet restore RentACarSystem.slnx
```

Configure the necessary application settings, including:

- Database connection.
- JWT configuration.
- Authentication secrets.

Never commit production credentials or secret keys to GitHub.

### 4. Run the Backend

```bash
dotnet run --project RentACar.WebApi
```

Use the local URL displayed by ASP.NET Core when the application starts.

### 5. Run the Frontend

Open a separate terminal:

```bash
cd rentacar-frontend

npm install

npm run dev
```

Open the local frontend URL displayed by your development server.

---

## Project Screenshots

Visual documentation of the application will be added here.

| Application | Preview |
|---|---|
| Homepage | Add homepage screenshot |
| Vehicle Search | Add vehicle search screenshot |
| Booking Experience | Add booking screenshot |
| User Interface | Add dashboard screenshot |

---

## Future Improvements

Potential areas for continued development:

- Expand automated unit and integration test coverage.
- Improve API documentation.
- Strengthen application security.
- Introduce centralized logging and monitoring.
- Improve error handling and validation.
- Add CI/CD automation.
- Optimize application performance.
- Improve deployment and infrastructure configuration.

---

## Author

**Anouar Derja**

Backend-Focused Software Developer

Focused on building maintainable backend systems, RESTful APIs and production-oriented applications using C# and ASP.NET Core.

- GitHub: [@Anouar-Derja](https://github.com/Anouar-Derja)
- Project: [CARVIA](https://github.com/Anouar-Derja/CARVIA)

---

<p align="center">
  <strong>CARVIA — Building a better car rental experience.</strong>
</p>
