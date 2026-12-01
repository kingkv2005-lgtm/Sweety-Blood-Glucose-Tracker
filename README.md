# Sweety – Blood Glucose Tracker

Sweety is a full-stack web application that allows users to securely record, manage, and visualize their daily blood glucose readings. It provides daily, month-to-date, and previous-month reports through a responsive dashboard.

Developed as part of the Kenpath Junior Full Stack Developer – JavaScript & AI assignment.

## Features

- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Create, view, update, and delete glucose readings.
- Up to four readings per day.
- Duplicate reading prevention.
- Glucose value and date validation.
- User-specific data access and authorization.
- Daily, month-to-date, and previous-month reports.
- Highest, lowest, average, and total reading statistics.
- Interactive charts and responsive user interface.
- Automated backend integration tests.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| HTTP Client | Axios |
| Routing | React Router |
| Visualization | Recharts |
| Icons | Lucide React |
| Testing | Node.js Test Runner, Supertest |

## Architecture

```text
React Frontend
      |
      | HTTP / REST API / JSON
      |
Express.js Backend
      |
      | Authentication and Validation
      | Parameterized SQL Queries
      |
PostgreSQL Database
```

The frontend communicates with the backend through REST APIs. The backend handles authentication, authorization, validation, business logic, and database operations.

## Project Structure

```text
Sweety_Project/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   └── api.test.js
│   ├── seed.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── sweety_schema.sql
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js and npm
- PostgreSQL
- pgAdmin or PostgreSQL command-line tools
- Git

## Installation and Setup

### 1. Clone the repository

Clone this repository using Git and navigate to the project directory.

### 2. Database setup

Create a PostgreSQL database named `sweety_db`.

Open the database using pgAdmin Query Tool and execute the SQL statements provided in `sweety_schema.sql`.

The schema creates two tables:

- `users`: Stores user information and hashed passwords.
- `readings`: Stores glucose readings associated with individual users.

### 3. Backend setup

```bash
cd backend
npm ci
```

Create a `.env` file using `.env.example` as a reference.

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
DB_NAME=sweety_db
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=1d
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Update the environment variables with the appropriate local database credentials and generated JWT secret.

### 4. Seed sample data

From the backend directory, run:

```bash
npm run seed
```

The seed script creates a demonstration user and generates synthetic glucose readings for the previous 30 days, including the current day.

Repeated execution prevents duplicate readings.

Demo account:

- Email: `demo@sweety.example`
- Password: `SweetyDemo@123`

These credentials are intended only for local demonstration. Alternatively, register a new account through the application.

### 5. Start the backend

```bash
npm start
```

Backend URL: http://localhost:5000

### 6. Frontend setup

Open another terminal from the project root.

```bash
cd frontend
npm ci
```

Create a `.env` file using `.env.example` as a reference.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL: http://localhost:5173

Keep both the frontend and backend servers running.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate user and return JWT |

### Glucose Readings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/readings` | Create a reading |
| GET | `/api/readings` | Retrieve user readings |
| GET | `/api/readings/:id` | Retrieve a specific reading |
| PUT | `/api/readings/:id` | Update a reading |
| DELETE | `/api/readings/:id` | Delete a reading |

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Daily report |
| GET | `/api/reports/mtd?date=YYYY-MM-DD` | Month-to-date report |
| GET | `/api/reports/monthly?date=YYYY-MM-DD` | Previous-month report |

Protected endpoints require a valid JWT in the Authorization header.

```text
Authorization: Bearer <token>
```

## Business Rules

- Glucose values must be whole numbers between 40 and 600 mg/dL.
- Future reading dates are not allowed.
- A user can record a maximum of four readings per day.
- Supported time slots are Morning, After breakfast, After lunch, and After dinner.
- Duplicate readings for the same user, date, and time slot are prevented.
- Users can only access and modify their own readings.
- Report averages are rounded to one decimal place.
- Missing readings are not treated as zero.

## Reports and Visualization

### Daily Report

Displays individual time-slot readings, highest and lowest glucose values, average glucose, total readings, and a bar chart.

### Month-to-Date Report

Displays statistics from the first day of the selected month through the selected date, along with a daily average trend chart.

### Previous-Month Report

Displays statistics for the complete calendar month preceding the selected date, along with daily highest, lowest, and average glucose trends.

Empty reports display appropriate empty states.

## Testing

Run the automated backend tests from the backend directory:

```bash
npm test
```

Test coverage includes:

- User registration and duplicate email prevention.
- Successful and unsuccessful login.
- Authentication enforcement.
- Reading creation, retrieval, update, and deletion.
- Duplicate time-slot prevention.
- Invalid glucose values and future dates.
- Cross-user access, modification, and deletion prevention.
- Daily, month-to-date, and previous-month reports.

### Test Results

| Metric | Result |
|---|---|
| Total reported tests | 23 |
| Passed | 23 |
| Failed | 0 |
| Pass rate | 100% |

The test runner reports 21 API test cases, one parent integration test, and one database connectivity script.

Integration tests create temporary users and remove them after execution. Tests should only be executed against a local development or dedicated test database.

## Frontend Production Build

```bash
cd frontend
npm run build
```

The generated production files are placed in the `dist` directory.

## Security Measures

- Password hashing using bcrypt.
- JWT-based authentication.
- Parameterized SQL queries to prevent SQL injection.
- User-level authorization for reading operations.
- Backend and database-level validation.
- Environment-based configuration.
- Sensitive environment files excluded from version control.

## Notes

### Assumptions

- Glucose readings are measured in mg/dL.
- Application dates follow the Asia/Kolkata time zone.
- Each user maintains an independent set of readings.
- Missing readings represent unavailable data rather than zero glucose values.
- Seeded glucose readings are synthetic demonstration data.

### Future Improvements

- Refresh-token authentication and secure HTTP-only cookies.
- Password reset and email verification.
- Export reports as CSV or PDF.
- Dedicated automated frontend tests.
- Separate test database configuration.
- API rate limiting and enhanced production security.
- Docker-based deployment and automated CI/CD pipelines.

This application is intended as an educational and technical demonstration, not as a clinical decision-making tool.

## Author

**Vishal K.**

B.E. Electronics and Instrumentation Engineering  
Madras Institute of Technology, Anna University

Developed for the Kenpath Junior Full Stack Developer assignment.
