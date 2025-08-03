# Debt Tracker Application

A full-stack web application for tracking and managing personal debts and payments.

## Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [Database Setup](#database-setup)
- [Creating Users](#creating-users)
- [API Documentation](#api-documentation)
- [Development](#development)
- [Project Structure](#project-structure)
- [Troubleshooting](#troubleshooting)

## Features

- User authentication (registration and login)
- Debt tracking with categories (Friend, Family, Business, Bank)
- Payment recording with multiple payment methods
- Debt status management (Active, Paid, Overdue)
- Dashboard with statistics and analytics
- Responsive web interface
- RESTful API with Swagger documentation

## Prerequisites

Before you begin, ensure you have the following installed:

- [Docker](https://www.docker.com/get-started)
- [Docker Compose](https://docs.docker.com/compose/install/)
- Git (optional, for version control)

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd debt-tracker
   ```

2. No additional setup is required. The application is fully containerized.

## Running the Application

To start the application, simply run:

```bash
docker-compose up
```

This will start three services:
- Frontend: Available at http://localhost
- Backend API: Available at http://localhost:4000
- PostgreSQL Database: Available at localhost:5432

To run in detached mode (background):
```bash
docker-compose up -d
```

To stop the application:
```bash
docker-compose down
```

## Database Setup

The database is automatically initialized with the schema defined in `backend/schema.sql`. This includes:

- Users table with authentication
- Debts table for tracking debt records
- Payments table for recording payments
- Automatic triggers to update debt amounts when payments are made

The database is persisted in a Docker volume, so data will persist between container restarts.

## Creating Users

You can create users in two ways:

### 1. Through the Application Interface

- Navigate to http://localhost
- Click "Register" on the login page
- Fill in the registration form with your details

### 2. Manually via SQL

Use the provided script `backend/create-user.sql` to manually insert users into the database:

1. Modify the values in the INSERT statement in `backend/create-user.sql`
2. Run the script using:
   ```bash
   docker-compose exec db psql -U postgres -d debttracker -f /docker-entrypoint-initdb.d/create-user.sql
   ```

The default user in the script has the password "password123".

## API Documentation

The backend API includes comprehensive Swagger documentation:

- API Docs: http://localhost:4000/api-docs
- Base API URL: http://localhost:4000/api

Endpoints include:
- Authentication: `/api/auth`
- Debts: `/api/debts`
- Payments: `/api/payments`
- Analytics: `/api/analytics`

## Development

### Project Structure

```
debt-tracker/
├── backend/
│   ├── index.js          # Main server file
│   ├── db.js             # Database configuration
│   ├── schema.sql        # Database schema
│   ├── create-user.sql   # User creation script
│   ├── routes/           # API route handlers
│   ├── middleware/       # Express middleware
│   ├── package.json      # Backend dependencies
│   └── Dockerfile        # Backend Docker configuration
├── src/                  # Frontend source code
│   ├── DebtTracker.jsx   # Main React component
│   ├── api.js            # API client
│   └── ...               # Other frontend files
├── Dockerfile.frontend   # Frontend Docker configuration
├── docker-compose.yml    # Docker Compose orchestration
├── package.json          # Frontend dependencies
└── README.md             # This file
```

### Making Changes

#### Frontend Development

The frontend is built with React and Vite. Changes to files in the `src/` directory will be reflected when the containers are rebuilt:

```bash
docker-compose build frontend
docker-compose up -d
```

#### Backend Development

The backend code is mounted as a volume in the Docker container, so changes to files in the `backend/` directory will be reflected immediately without rebuilding:

1. Make changes to backend files
2. Restart the backend service:
   ```bash
   docker-compose restart backend
   ```

### Environment Variables

The application uses the following environment variables (configured in `docker-compose.yml`):

- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret for JWT token generation
- `PORT`: Backend server port (default: 4000)

## Troubleshooting

### Common Issues

1. **Port already in use**: If you see port binding errors, ensure no other services are running on ports 80, 4000, or 5432.

2. **Build failures**: If you encounter build errors:
   ```bash
   docker-compose build --no-cache
   ```

3. **Database connection issues**: Ensure the database service is running:
   ```bash
   docker-compose ps
   ```

4. **Permission errors**: On Linux systems, you might need to adjust file permissions for Docker volumes.

### Useful Docker Commands

- View logs: `docker-compose logs [service]`
- Execute commands in containers: `docker-compose exec [service] [command]`
- Rebuild services: `docker-compose build [service]`
- Remove all containers: `docker-compose down -v`

### Resetting the Database

To start with a clean database:
```bash
docker-compose down -v
docker-compose up
```

This will remove all data and recreate the database from the schema.

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

This project is licensed under the MIT License.
