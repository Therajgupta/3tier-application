# 3-Tier Web Application

A simple user management application demonstrating Docker and DevOps concepts with a complete 3-tier architecture.

## Architecture

- **Frontend**: HTML/CSS/JavaScript served via Nginx
- **Backend**: Node.js with Express
- **Database**: PostgreSQL

---

## Project Structure

```
3-tier-application/
├── frontend/              # Tier 1: Presentation Layer
│   ├── index.html        # Main HTML page
│   ├── style.css         # Styling
│   ├── app.js            # Frontend JavaScript logic
│   ├── nginx.conf        # Nginx server configuration
│   └── Dockerfile        # Docker image for frontend
│
├── backend/               # Tier 2: Application/Logic Layer
│   ├── server.js         # Express API server
│   ├── package.json      # Node.js dependencies
│   ├── .env              # Environment variables
│   └── Dockerfile        # Docker image for backend
│
├── database/              # Tier 3: Data Layer
│   └── init.sql          # Database initialization script
│
├── docker-compose.yml     # Orchestrates all 3 tiers
├── .gitignore            # Git ignore rules
└── README.md             # Documentation
```

---

## Quick Start

### Using Docker (Recommended)

1. Make sure Docker and Docker Compose are installed
2. Run the application:

```bash
docker-compose up --build
```

3. Access the application:
   - Frontend: http://localhost:8080
   - Backend API: http://localhost:3000

### Local Setup (Without Docker)

See [setup-local.md](setup-local.md) for detailed instructions.

---

## API Endpoints

- `GET /users` - Fetch all users
- `POST /users` - Add new user (requires JSON body with `name` and `email`)

---

## Detailed File Breakdown

### 1. FRONTEND TIER (User Interface)

#### `frontend/index.html`

The main page users see. Contains:
- A form to add new users (Name + Email inputs)
- A section to display all users from the database
- Links to CSS and JavaScript files

**Key Elements**:
```html
<form id="userForm">
    <input type="text" id="name" placeholder="Name" required>
    <input type="email" id="email" placeholder="Email" required>
    <button type="submit">Add User</button>
</form>
<div id="usersList"></div>  <!-- Users displayed here -->
```

---

#### `frontend/app.js`

Handles all frontend logic - form submission, API calls, and displaying data.

**Key Functions**:

1. **`loadUsers()`** - Fetches all users from backend
   ```javascript
   const response = await fetch(`${API_URL}/users`);
   const users = await response.json();
   // Display users on page
   ```

2. **`addUser()`** - Sends new user data to backend
   ```javascript
   await fetch(`${API_URL}/users`, {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({ name, email })
   });
   ```

**Flow**:
- When page loads → calls `loadUsers()` → fetches data from backend
- User fills form → clicks submit → calls `addUser()` → sends data to backend
- After adding → refreshes the list automatically

---

#### `frontend/style.css`

Makes the application look good with:
- Responsive layout (max-width: 800px, centered)
- Form styling with proper spacing
- User cards with colored borders
- Success/error message styling

---

#### `frontend/nginx.conf`

Configures Nginx web server:
```nginx
server {
    listen 80;                          # Listen on port 80
    server_name localhost;
    root /usr/share/nginx/html;         # Where files are stored
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;  # Serve files
    }
}
```

---

#### `frontend/Dockerfile`

Instructions to build a Docker container for the frontend:
```dockerfile
FROM nginx:alpine                                    # Use Nginx base image
COPY . /usr/share/nginx/html                        # Copy frontend files
COPY nginx.conf /etc/nginx/conf.d/default.conf      # Copy config
EXPOSE 80                                            # Expose port 80
```

---

### 2. BACKEND TIER (API Server)

#### `backend/server.js`

The brain of the application. Handles API requests, validates data, and talks to the database.

**Key Components**:
- `express`: Web framework for creating API endpoints
- `cors`: Allows frontend (port 8080) to talk to backend (port 3000)
- `pg`: PostgreSQL client for database operations
- `Pool`: Manages database connections efficiently

**API Endpoints**:

1. **GET /users** - Fetch all users
   ```javascript
   app.get('/users', async (req, res) => {
       const result = await pool.query('SELECT * FROM users ORDER BY id');
       res.json(result.rows);
   });
   ```

2. **POST /users** - Add new user
   ```javascript
   app.post('/users', async (req, res) => {
       const { name, email } = req.body;
       const result = await pool.query(
           'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *',
           [name, email]
       );
       res.status(201).json(result.rows[0]);
   });
   ```

---

#### `backend/package.json`

Defines project metadata and dependencies:
```json
{
  "dependencies": {
    "express": "^4.18.2",      // Web framework
    "pg": "^8.11.3",            // PostgreSQL client
    "cors": "^2.8.5",           // Cross-origin support
    "dotenv": "^16.3.1"         // Environment variables
  }
}
```

When you run `npm install`, it installs these packages.

---

#### `backend/.env`

Configuration file for environment-specific settings:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=userdb
DB_USER=postgres
DB_PASSWORD=postgres
PORT=3000
```

**Note**: Never commit passwords to Git in production!

---

#### `backend/Dockerfile`

Instructions to build a Docker container for the backend:
```dockerfile
FROM node:18-alpine              # Use Node.js base image
WORKDIR /app                     # Set working directory
COPY package.json .              # Copy package file
RUN npm install                  # Install dependencies
COPY . .                         # Copy all backend files
EXPOSE 3000                      # Expose port 3000
CMD ["npm", "start"]             # Run the server
```

---

### 3. DATABASE TIER (Data Storage)

#### `database/init.sql`

Initializes the database when PostgreSQL container starts:

```sql
-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,        -- Auto-incrementing ID
    name TEXT NOT NULL,           -- User's name
    email TEXT NOT NULL           -- User's email
);

-- Insert sample data
INSERT INTO users (name, email) VALUES 
    ('John Doe', 'john@example.com'),
    ('Jane Smith', 'jane@example.com');
```

**Purpose**: Creates the table structure and adds sample data for testing.

---

### 4. DOCKER ORCHESTRATION

#### `docker-compose.yml`

Orchestrates all three tiers. One command (`docker-compose up`) starts everything.

```yaml
services:
  frontend:
    build: ./frontend              # Build from frontend/Dockerfile
    ports:
      - "8080:80"                  # Map host:container ports
    depends_on:
      - backend                    # Start after backend

  backend:
    build: ./backend               # Build from backend/Dockerfile
    ports:
      - "3000:3000"
    environment:                   # Pass environment variables
      DB_HOST: database
      DB_PORT: 5432
      DB_NAME: userdb
      DB_USER: postgres
      DB_PASSWORD: postgres
    depends_on:
      - database                   # Start after database

  database:
    image: postgres:15-alpine      # Use official PostgreSQL image
    environment:
      POSTGRES_DB: userdb
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - ./database/init.sql:/docker-entrypoint-initdb.d/init.sql
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:                   # Named volume for data persistence
```

---

## Application Flow

### 1. Starting the Application

```
docker-compose up
    ↓
Starts 3 containers:
    ↓
1. PostgreSQL (database) - Port 5432
   - Runs init.sql
   - Creates users table
   - Inserts sample data
    ↓
2. Node.js Backend (backend) - Port 3000
   - Connects to database
   - Starts Express server
   - Waits for API requests
    ↓
3. Nginx Frontend (frontend) - Port 8080
   - Serves HTML/CSS/JS files
   - Ready for users
```

---

### 2. User Visits Application

```
User opens http://localhost:8080
    ↓
Nginx serves index.html
    ↓
Browser loads style.css (styling)
    ↓
Browser loads app.js (JavaScript)
    ↓
app.js runs loadUsers() function
    ↓
Sends GET request to http://localhost:3000/users
    ↓
Backend receives request
    ↓
Backend queries PostgreSQL: SELECT * FROM users
    ↓
PostgreSQL returns user data
    ↓
Backend sends JSON response to frontend
    ↓
Frontend displays users on page
```

---

### 3. User Adds New User

```
User fills form (Name: "Alice", Email: "alice@example.com")
    ↓
User clicks "Add User" button
    ↓
app.js calls addUser() function
    ↓
Sends POST request to http://localhost:3000/users
Body: { "name": "Alice", "email": "alice@example.com" }
    ↓
Backend receives request
    ↓
Backend validates data (checks name and email exist)
    ↓
Backend executes SQL: INSERT INTO users (name, email) VALUES ('Alice', 'alice@example.com')
    ↓
PostgreSQL inserts data and returns new user
    ↓
Backend sends success response to frontend
    ↓
Frontend shows "User added successfully!" message
    ↓
Frontend automatically calls loadUsers() to refresh list
    ↓
New user appears on page
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         USER'S BROWSER                       │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Frontend (HTML/CSS/JS) - Port 8080                    │ │
│  │  - Displays UI                                         │ │
│  │  - Handles user interactions                           │ │
│  │  - Makes HTTP requests                                 │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTP (GET/POST)
┌─────────────────────────────────────────────────────────────┐
│                    Backend API - Port 3000                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Express Server (Node.js)                              │ │
│  │  - Receives API requests                               │ │
│  │  - Validates data                                      │ │
│  │  - Executes business logic                             │ │
│  │  - Sends responses                                     │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            ↕ SQL Queries
┌─────────────────────────────────────────────────────────────┐
│                   Database - Port 5432                       │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  PostgreSQL                                            │ │
│  │  - Stores user data                                    │ │
│  │  - Executes SQL queries                                │ │
│  │  - Returns results                                     │ │
│  │                                                        │ │
│  │  Table: users                                          │ │
│  │  ┌────┬──────────┬─────────────────────┐              │ │
│  │  │ id │   name   │       email         │              │ │
│  │  ├────┼──────────┼─────────────────────┤              │ │
│  │  │ 1  │ John Doe │ john@example.com    │              │ │
│  │  │ 2  │ Jane     │ jane@example.com    │              │ │
│  │  └────┴──────────┴─────────────────────┘              │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## Why 3-Tier Architecture?

### 1. Separation of Concerns
Each tier has a specific job:
- **Frontend**: User interface
- **Backend**: Business logic
- **Database**: Data storage

### 2. Scalability
Can scale each tier independently:
- Need more frontend servers? Add more Nginx containers
- Backend slow? Add more Node.js instances
- Database overloaded? Upgrade PostgreSQL

### 3. Maintainability
Changes in one tier don't affect others:
- Change UI? Only modify frontend
- Change database? Only update backend queries
- Add new API? Only modify backend

### 4. Security
Database is isolated from direct user access:
- Users can't directly query database
- Backend validates all requests
- SQL injection protection

---

## Stopping the Application

```bash
docker-compose down
```

To remove volumes as well:

```bash
docker-compose down -v
```

---

## Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Web Server**: Nginx
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Containerization**: Docker, Docker Compose
- **Database Client**: node-postgres (pg)

---

## Features

- Add new users with name and email
- View all users stored in the database
- Real-time updates after adding users
- Responsive design
- RESTful API architecture
- Containerized deployment
- Data persistence with PostgreSQL volumes

---

## Learning Objectives

This project demonstrates:
- 3-tier application architecture
- RESTful API design
- Docker containerization
- Docker Compose orchestration
- Frontend-backend communication
- Database integration
- CORS handling
- Environment variable management
- SQL database operations

---

## Future Enhancements

- Add user deletion functionality
- Implement user editing
- Add input validation on backend
- Implement pagination for large user lists
- Add search/filter functionality
- User authentication
- Unit and integration tests
- CI/CD pipeline
- Production-ready security measures

---

## License

MIT License - Feel free to use this project for learning purposes.
