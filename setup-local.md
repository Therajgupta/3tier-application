# Local Setup Instructions

## Prerequisites

1. **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
2. **PostgreSQL** (v12 or higher) - [Download](https://www.postgresql.org/download/)

## Setup Steps

### 1. Install PostgreSQL

If you don't have PostgreSQL installed:
- Download and install from https://www.postgresql.org/download/windows/
- During installation, set password for postgres user (use 'postgres' for simplicity)
- Note the port (default is 5432)

### 2. Create Database

Open PostgreSQL command line (psql) or pgAdmin and run:

```sql
CREATE DATABASE userdb;
```

Then connect to the database and run the init script:

```bash
psql -U postgres -d userdb -f database/init.sql
```

Or manually execute the SQL from `database/init.sql`

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Start Backend Server

```bash
cd backend
npm start
```

Backend will run on http://localhost:3000

### 5. Serve Frontend

Open a new terminal and run:

```bash
cd frontend
npx http-server -p 8080 --cors
```

Or use Python:

```bash
cd frontend
python -m http.server 8080
```

Frontend will be available at http://localhost:8080

## Quick Test

1. Open http://localhost:8080 in your browser
2. Add a new user using the form
3. Click "Refresh Users" to see all users

## Troubleshooting

- If backend can't connect to database, check PostgreSQL is running and credentials in `backend/.env`
- If frontend can't reach backend, ensure backend is running on port 3000
- Check CORS is enabled if you get cross-origin errors
