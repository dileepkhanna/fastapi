# Student Profile Registration & Dashboard

A FastAPI application with Jinja2 templates and MySQL database for student profile management.

## Features

- Student registration form with validation
- Profile dashboard with edit functionality
- MySQL database storage with SQLAlchemy ORM
- Responsive design with Tailwind CSS
- RESTful API endpoints
- Separate JavaScript file for better maintainability

## Database Setup

### Prerequisites
- MySQL server running on localhost
- Database: `demo_fast`
- User: `root`
- Password: `9948318650`

### Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Initialize the database:
```bash
python init_db.py
```

3. Run the application:
```bash
python main.py
```

4. Open your browser and go to: `http://localhost:8001`

## API Endpoints

- `GET /` - Main page with registration form
- `GET /dashboard/{user_id}` - Dashboard page for specific user
- `POST /api/users` - Create new user
- `GET /api/users` - Get all users
- `GET /api/users/{user_id}` - Get specific user
- `PUT /api/users/{user_id}` - Update user
- `DELETE /api/users/{user_id}` - Delete user

## Project Structure

```
├── main.py              # FastAPI application with MySQL integration
├── database.py          # SQLAlchemy models and database configuration
├── init_db.py          # Database initialization script
├── requirements.txt     # Python dependencies
├── templates/
│   └── index.html      # Jinja2 template
└── static/
    ├── style.css       # Custom CSS styles
    └── app.js          # JavaScript application logic
```

## Database Schema

### Users Table
- `id` (INT, Primary Key, Auto Increment)
- `name` (VARCHAR(100), Not Null)
- `mobile` (VARCHAR(15), Unique, Not Null)
- `email` (VARCHAR(100), Unique, Not Null)
- `age` (INT, Not Null)
- `gender` (VARCHAR(10), Not Null)
- `program` (VARCHAR(100), Not Null)
- `campus` (VARCHAR(100), Not Null)
- `created_at` (DATETIME, Default: Current Timestamp)

## Usage

1. Fill out the registration form
2. Click "Preview Details" to register
3. View and edit your profile in the dashboard
4. Use the API endpoints for programmatic access