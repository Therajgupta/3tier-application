# 3-Tier Web Application

A simple user management application demonstrating Docker and DevOps concepts.

## Architecture

- **Frontend**: HTML/CSS/JavaScript served via Nginx
- **Backend**: Node.js with Express
- **Database**: PostgreSQL

## Project Structure

```
.
├── frontend/           # Nginx-served static files
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   ├── nginx.conf
│   └── Dockerfile
├── backend/            # Node.js REST API
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── database/           # PostgreSQL setup
│   └── init.sql
└── docker-compose.yml
```

## Quick Start

1. Make sure Docker and Docker Compose are installed
2. Run the application:

```bash
docker-compose up --build
```

3. Access the application:
   - Frontend: http://localhost:8080
   - Backend API: http://localhost:3000

## API Endpoints

- `GET /users` - Fetch all users
- `POST /users` - Add new user (requires JSON body with `name` and `email`)

## Stopping the Application

```bash
docker-compose down
```

To remove volumes as well:

```bash
docker-compose down -v
```
