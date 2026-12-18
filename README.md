# Sweety — Blood Glucose Tracker

Sweety is a full-stack web application that allows users to
record, manage, and analyze their daily blood glucose readings.

The application provides secure user authentication, glucose
reading management, and statistical reports through a
responsive and user-friendly interface.

## Features

### Authentication

- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected frontend routes and backend APIs
- Persistent login sessions
- User-specific data isolation

### Glucose Reading Management

- Add, view, update, and delete glucose readings
- Four predefined daily reading slots:
  - Morning (fasting)
  - After breakfast
  - After lunch
  - After dinner
- Maximum four readings per user per day
- Prevention of duplicate date and slot combinations
- Integer glucose values between 40 and 600 mg/dL
- Prevention of future reading dates
- Clear validation and error messages

### Reports and Analytics

- Daily Report
- Month-to-Date Report
- Previous Month Report

Each report provides:

- Highest glucose reading
- Lowest glucose reading
- Average glucose reading rounded to one decimal place
- Total number of readings
- Friendly empty-state messages

### User Interface

- Responsive design for desktop, tablet, and mobile
- Interactive dashboard
- Date-based report selection
- Loading indicators
- Success and error notifications
- Delete confirmation
- Automatic redirection when authentication expires

## Technology Stack

| Layer | Technologies |
|-------|--------------|
| Frontend | React.js, Vite, Bootstrap, CSS |
| Routing | React Router DOM |
| HTTP Client | Axios |
| State Management | React Context API, React Hooks |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| Testing | Jest, Supertest |
| Version Control | Git, GitHub |

## Application Architecture

```text
React Frontend
      |
      | HTTP / REST API
      | Axios + JWT
      |
Express.js Backend
      |
Authentication Middleware
      |
Controllers and Validation
      |
PostgreSQL Database
```

The application follows a client-server architecture.

The React frontend communicates with Express REST APIs
through Axios. Protected API requests include a JWT in
the Authorization header.

The backend validates incoming requests and uses
parameterized SQL queries to interact with PostgreSQL.

## Project Structure

```text
sweety/
|
|-- client/
|   |-- public/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- constants/
|   |   |-- context/
|   |   |-- pages/
|   |   |-- utils/
|   |   |-- App.jsx
|   |   |-- index.css
|   |   |-- main.jsx
|   |-- .env.example
|   |-- package.json
|
|-- server/
|   |-- config/
|   |-- controllers/
|   |-- database/
|   |   |-- schema.sql
|   |   |-- seed.js
|   |-- middleware/
|   |-- routes/
|   |-- tests/
|   |-- utils/
|   |-- .env.example
|   |-- .env.test.example
|   |-- app.js
|   |-- server.js
|   |-- jest.config.js
|   |-- package.json
||
|-- screenshots/
|   |-- login.webp
|   |-- register.webp
|   |-- dashboard.webp
|   |-- readings.webp
|   |-- edit-reading.webp
|   |-- daily-report.webp
|   |-- month-to-date.webp
|   |-- previous-month.webp
|   |-- validation.webp
|   |-- mobile-dashboard.webp
|   |-- tests.webp
|
|-- .gitignore
|-- README.md
```
## Prerequisites

Before running the application, install:

- Node.js (a version compatible with the project's Vite version)
- npm
- PostgreSQL
- Git

PostgreSQL 17 was used during development.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Vamsikrishna12345678/sweety-blood-glucose-tracker.git
cd sweety-blood-glucose-tracker
```

### 2. Create the PostgreSQL database

Open PostgreSQL using pgAdmin or psql and execute:

```sql
CREATE DATABASE sweety_db;
```

Connect to the newly created `sweety_db` database.

Execute the SQL statements available in:

```text
server/database/schema.sql
```

This creates the required `users` and `readings` tables.

### 3. Configure the backend

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` as a template.

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
DB_NAME=sweety_db

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d
```

Replace the database credentials with your local
PostgreSQL credentials.

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy the generated value into `JWT_SECRET`.

### 4. Seed the database

From the server directory, execute:

```bash
npm run seed
```

The seed script creates a demo account and sample glucose
readings for today, recent days, and the previous month.

Running the script multiple times on the same day does
not create duplicate records.

### 5. Start the backend

```bash
npm run dev
```

Alternatively:

```bash
npm start
```

The backend runs at:

http://localhost:5000

Database connectivity can be verified at:

http://localhost:5000/api/health

### 6. Configure the frontend

Open a separate terminal and navigate to the client directory.

```bash
cd client
npm install
```

Create a `.env` file using `.env.example` as a template.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, typically:

http://localhost:5173

## Demo Account

After successfully running the seed script, use the
following credentials:

| Field | Value |
|-------|-------|
| Email | demo@sweety.com |
| Password | Sweety@123 |

The demo account contains synthetic glucose readings
for demonstrating application functionality.

These credentials are intended for local demonstration
purposes only.

## API Documentation

Base URL:

```text
http://localhost:5000/api
```

Protected endpoints require the following HTTP header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | /auth/register | Register a user | No |
| POST | /auth/login | Authenticate a user | No |
| GET | /auth/profile | Retrieve user profile | Yes |

#### Register User

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "Example@123"
}
```

#### Login User

```json
{
  "email": "user@example.com",
  "password": "Example@123"
}
```

A successful login returns a JWT token and user information.

### Glucose Reading Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /readings | Create a glucose reading |
| GET | /readings | Retrieve all user readings |
| GET | /readings/:id | Retrieve a specific reading |
| PUT | /readings/:id | Update a reading |
| DELETE | /readings/:id | Delete a reading |

All reading endpoints require authentication.

#### Create or Update Reading

```json
{
  "reading_date": "2026-12-10",
  "slot": "Morning (fasting)",
  "value": 120
}
```

Use a valid date that is not in the future.

### Report Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /reports/daily?date=YYYY-MM-DD | Daily report |
| GET | /reports/month-to-date?date=YYYY-MM-DD | Month-to-date report |
| GET | /reports/previous-month?date=YYYY-MM-DD | Previous month report |

All report endpoints require authentication.

Example request:

```http
GET /api/reports/daily?date=2026-12-10
```

Example daily report summary:

```json
{
  "highest": 160,
  "lowest": 110,
  "average": 136.3,
  "total_readings": 4
}
```

### HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid input |
| 401 | Missing or invalid authentication |
| 404 | Resource not found |
| 409 | Duplicate resource |
| 500 | Internal server error |

## Database Design

The application uses two relational database tables.

### Users Table

| Column | Data Type | Description |
|--------|-----------|-------------|
| id | SERIAL | Primary key |
| name | VARCHAR(100) | User name |
| email | VARCHAR(255) | Unique email |
| password_hash | TEXT | Hashed password |
| created_at | TIMESTAMP | Account creation time |

### Readings Table

| Column | Data Type | Description |
|--------|-----------|-------------|
| id | SERIAL | Primary key |
| user_id | INTEGER | Foreign key referencing users |
| reading_date | DATE | Glucose reading date |
| slot | VARCHAR(30) | Reading time slot |
| value | INTEGER | Glucose value in mg/dL |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

### Database Relationship

```text
Users (1) ----------- (Many) Readings
```

Database constraints include:

- Unique user email
- Foreign key relationship between users and readings
- Unique combination of user ID, reading date, and slot
- Allowed glucose value range
- Allowed reading slots
- Cascading deletion of readings when a user is deleted

## Automated Testing

The backend includes 58 automated API test cases using
Jest and Supertest.

All 58 tests across 5 test suites passed successfully,
achieving a 100% test pass rate.

### Test Coverage

| Test Suite | Test Cases |
|------------|-----------:|
| Health Check | 3 |
| Authentication | 12 |
| Glucose CRUD and Validation | 23 |
| Report Calculations | 16 |
| User Data Isolation | 4 |
| Total | 58 |

The tests cover:

- Database connectivity
- Registration and login
- Password hashing
- JWT authentication
- Glucose CRUD operations
- Input validation and boundary values
- Duplicate prevention
- Daily reading limits
- Report calculations
- Empty reports
- Month and year boundaries
- Leap year handling
- Cross-user access prevention

### Configure the Test Database

Create a separate PostgreSQL database:

```sql
CREATE DATABASE sweety_test_db;
```

Connect to `sweety_test_db` and execute the SQL statements
from `server/database/schema.sql`.

Inside the server directory, create `.env.test` using
`.env.test.example` as a template.

```env
NODE_ENV=test
PORT=5001

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
DB_NAME=sweety_test_db

JWT_SECRET=your_test_secret_here
JWT_EXPIRES_IN=1d
```

The automated tests use a separate database to prevent
modification of development data.

### Run All Tests

From the server directory:

```bash
npm test
```

### Run Individual Test Suites

```bash
npm test -- tests/health.test.js
npm test -- tests/auth.test.js
npm test -- tests/readings.test.js
npm test -- tests/reports.test.js
npm test -- tests/isolation.test.js
```

### Frontend Quality Checks

From the client directory:

```bash
npm run lint
npm run build
```

To preview the production build:

```bash
npm run preview
```

## Security Measures

- Passwords are hashed using bcrypt.
- Protected APIs require valid JWT authentication.
- Database queries use parameterized SQL.
- Users can access only their own glucose readings.
- Reports are filtered by authenticated user ID.
- Sensitive environment files are excluded from Git.
- Database constraints prevent invalid and duplicate records.
- Test data is isolated from development data.


## Assumptions and Design Decisions

- Glucose values are measured in mg/dL.
- Only integer values between 40 and 600 are accepted.
- Each user can record one reading per slot per day.
- Reading dates are validated using Indian Standard Time
  (Asia/Kolkata).
- Month-to-date reports include readings from the first
  day of the selected month through the selected date.
- Previous month reports include the entire calendar
  month preceding the selected date.
- Empty reports display unavailable statistics instead
  of misleading zero values.
- Average values are displayed to one decimal place.
- JWT tokens are stored in localStorage for simplicity
  in this demonstration application.
- PostgreSQL is used as the relational database instead
  of MongoDB.

## Future Improvements

- Interactive glucose trend charts
- CSV and PDF report export
- Pagination for large reading histories
- Email verification and password recovery
- Configurable reading reminders
- Refresh token and HTTP-only cookie authentication
- API rate limiting and additional production security
- Docker-based setup
- Cloud deployment and CI/CD integration

## Disclaimer

Sweety is an educational and demonstration project.
It is not intended to provide medical advice, diagnosis,
or treatment recommendations.

The glucose input limits are application validation rules,
not medically recommended glucose ranges.


## Application Screenshots

The following screenshots demonstrate the key features of Sweety – Blood Glucose Tracker using sample demo data.

### 1. User Authentication

| Login Page | Registration Page |
| :---: | :---: |
| ![Login](screenshots/login.webp) | ![Registration](screenshots/register.webp) |

Secure user registration and login with JWT authentication and bcrypt password hashing.

### 2. Dashboard

![Dashboard](screenshots/dashboard.webp)

Displays daily glucose statistics, individual readings and date-based filtering.

### 3. Glucose Readings Management

![Glucose Readings](screenshots/readings.webp)

Users can create, view, update and delete their glucose measurements.

### 4. Edit Glucose Reading

![Edit Reading](screenshots/edit-reading.webp)

Users can modify existing glucose readings with input validation.

### 5. Daily Report

![Daily Report](screenshots/daily-report.webp)

Displays the highest, lowest and average glucose values, total readings and individual measurements for the selected date.

### 6. Month-to-Date Report

![Month-to-Date Report](screenshots/month-to-date.webp)

Displays aggregated glucose statistics from the first day of the selected month through the selected reference date.

### 7. Previous Month Report

![Previous Month Report](screenshots/previous-month.webp)

Displays aggregated glucose statistics for the complete previous calendar month.

### 8. Input Validation

![Input Validation](screenshots/validation.webp)

Validates glucose values, dates, time slots and duplicate readings. The screenshot demonstrates rejection of a decimal glucose value.

### 9. Responsive Mobile Design

<p align="center">
  <img src="screenshots/mobile-dashboard.webp" width="350" alt="Responsive Mobile Dashboard" />
</p>

Responsive layouts support desktop, tablet and mobile devices.

### 10. Automated Backend Testing

![Automated Test Results](screenshots/tests.webp)

All 58 automated backend tests across 5 test suites passed successfully.

| Test Category | Passed | Total |
| --- | ---: | ---: |
| Authentication | 12 | 12 |
| Glucose Readings CRUD and Validation | 23 | 23 |
| Report Generation | 16 | 16 |
| User Data Isolation | 4 | 4 |
| Health and Database Connectivity | 3 | 3 |
| **Total** | **58** | **58** |

- **Testing frameworks:** Jest and Supertest
- **Test suites:** 5/5 passed
- **Test pass rate:** 100%
- **Recorded execution time:** 16.279 seconds

## Author

**K. Vamsi Krishna**

B.Tech — Computer Science and Engineering

Developed as a full-stack software development
assessment project.
