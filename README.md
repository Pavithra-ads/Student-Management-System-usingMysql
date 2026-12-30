# Student Management System

Student Management System is a full-stack web application for managing student records. The backend is a REST API built with Node.js, Express, and MySQL that provides secure JWT login, role-based access, student search and paging, CSV export, and dashboard statistics. The React frontend adds login, student search, add/edit forms, and the dashboard.

## Project Structure

- `student-api/`: Express REST API with MySQL
- `client/`: React frontend built with Vite

## Backend Setup

1. Go to the backend folder and install packages:
   ```bash
   cd student-api
   npm install
   ```
2. Create the database and tables by running the SQL files in `student-api/sql` against MySQL.
3. Create a `.env` file in `student-api` with:

```bash
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=student_management
JWT_SECRET=your_secret_key
```

4. Start the server:
   ```bash
   npm run dev
   ```

## Frontend Setup

1. Go to the client folder and install packages:
   ```bash
   cd client
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.

## API Endpoints

- `POST /api/auth/register` and `POST /api/auth/login`
- `GET /api/students` (search, page, limit), `GET /api/students/:id`, `POST /api/students`, `PUT /api/students/:id`, `DELETE /api/students/:id`
- `GET /api/students/export` (CSV download)
- `GET /api/dashboard`

Student routes require a Bearer token from the login endpoint.
