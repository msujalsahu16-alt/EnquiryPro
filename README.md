# EnquiryPro – Enquiry Management System

A full-stack Enquiry Management System built using **ASP.NET Core Web API, Angular, and Microsoft SQL Server**. EnquiryPro helps organizations manage customer enquiries, track their status, and manage staff access through role-based authentication.

## Live Demo

**Live Application:** https://enquirypro-ui.runasp.net

**GitHub Repository:** https://github.com/msujalsahu16-alt/EnquiryPro

## Features

### Enquiry Management
- Create, view, update, and manage customer enquiries.
- View detailed enquiry information.
- Search enquiries by customer name, email, and mobile number.
- Filter enquiries by service and status.
- Sort and paginate enquiry records.
- Export enquiry data to CSV.
- Track enquiry statuses: Pending, In Progress, and Completed.

### Authentication & Authorization
- Secure login using JWT authentication.
- Password hashing using ASP.NET Core Identity.
- Role-based access control for Admin and Staff.
- Admin-only enquiry deletion.
- Admin-only staff management.
- Protected API endpoints.

### Service Management
- View available services.
- Admin can add, update, and delete services.
- Staff can view services but cannot modify them.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Angular, TypeScript, HTML, CSS |
| Backend | ASP.NET Core Web API, C# |
| Database | Microsoft SQL Server |
| ORM | Entity Framework Core |
| Authentication | JWT |
| API Testing | Swagger |
| Version Control | Git and GitHub |

## Project Structure

```text
EnquiryPro/
├── Backend/
│   └── EnquiryManagement.API/
│       ├── Controllers/
│       ├── Data/
│       ├── Migrations/
│       ├── Models/
│       ├── Services/
│       ├── Program.cs
│       └── appsettings.json
│
├── Frontend/
│   ├── src/
│   │   └── app/
│   │       ├── components/
│   │       ├── guards/
│   │       ├── interceptors/
│   │       ├── models/
│   │       └── services/
│   ├── package.json
│   └── angular.json
│
└── README.md
```

## Prerequisites

Install the following before running the project:

- .NET 10 SDK.
- Node.js and npm.
- Angular CLI.
- Microsoft SQL Server.
- SQL Server Management Studio (SSMS).

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/msujalsahu16-alt/EnquiryPro.git
cd EnquiryPro
```

### 2. Configure the Database

Open the backend project and configure the `DefaultConnection` connection string according to your local SQL Server setup.

### 3. Configure JWT Settings

Configure the following JWT settings using .NET User Secrets or environment variables:

- `Jwt:Key`
- `Jwt:Issuer`
- `Jwt:Audience`

Never commit your actual JWT signing key, database passwords, or other secrets to GitHub.

### 4. Run the Backend

Open a terminal in the backend project directory:

```bash
cd Backend/EnquiryManagement.API
dotnet restore
dotnet ef database update
dotnet run
```

The API is configured to run locally at:

`https://localhost:7132`

Swagger documentation:

`https://localhost:7132/swagger/index.html`

### 5. Run the Frontend

Open another terminal:

```bash
cd Frontend
npm install
ng serve
```

Open the application:

`http://localhost:4200`

**Note:** Configure the Angular API service URLs to point to your locally running backend before testing the application locally.

## User Roles

| Feature | Admin | Staff |
|---|---|---|
| View enquiries | Yes | Yes |
| Add enquiries | Yes | Yes |
| Edit enquiries | Yes | Yes |
| Delete enquiries | Yes | No |
| Export CSV | Yes | Yes |
| View services | Yes | Yes |
| Manage services | Yes | No |
| Manage staff | Yes | No |

## Future Improvements

- Add automated testing.
- Improve reporting and analytics.

## Author

**Sujal Sahu**

- **GitHub:** https://github.com/msujalsahu16-alt
- **LinkedIn:** https://www.linkedin.com/in/sujal-sahu-0ba5a125b

---

*EnquiryPro – Simplifying Customer Enquiry Management.*

## Application Screenshots

### Dashboard

![EnquiryPro Dashboard](screenshots/dashboard.png)

### Login Page

![EnquiryPro Login](screenshots/login.png)

### Services Page

![EnquiryPro Services](screenshots/services.png)

### Enquiries Page

![EnquiryPro Enquiries](screenshots/enquiries.png)
