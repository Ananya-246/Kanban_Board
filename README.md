# Kanban Task Management Board

A full-stack task management application built with the MERN stack, featuring a beautiful 5-column Kanban workflow, drag-and-drop functionality, and secure user authentication.

## Features

- **Secure Authentication** - JWT-based user registration and login
- **5-Stage Workflow** - Backlog → To Do → In Progress → Review → Done
- **Drag & Drop** - Intuitive task movement between columns
- **CRUD Operations** - Create, read, update, and delete tasks
- **Data Persistence** - MongoDB database with user-specific task isolation
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- **Modern UI** - Clean, beautiful interface with smooth animations

## Tech Stack

### Frontend
- **React** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB Atlas account (free tier works)
- npm or yarn package manager

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/kanban-board.git
cd kanban-board
```

2. **Setup Backend**
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
```

3. **Setup Frontend**
```bash
cd ../frontend
npm install
```

Create a `.env` file in the `frontend` directory:
```env
VITE_API_URL=http://localhost:5000/api
```

4. **Run the Application**

Open two terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

5. **Access the Application**

Open your browser and navigate to:
```
http://localhost:5173
```


## API Endpoints

### Authentication
```
POST   /api/auth/signup      # Create new user
POST   /api/auth/login       # Login user
GET    /api/auth/me          # Get current user
```

### Tasks (Protected Routes)
```
GET    /api/tasks            # Get all user tasks
POST   /api/tasks            # Create new task
PUT    /api/tasks/:id        # Update task
PATCH  /api/tasks/:id/move   # Move task to different column
DELETE /api/tasks/:id        # Delete task
```

## Usage

1. **Sign Up** - Create a new account with name, email, and password
2. **Login** - Access your personal Kanban board
3. **Create Tasks** - Click the '+' button in any column to add tasks
4. **Drag & Drop** - Move tasks between columns by dragging
5. **Edit Tasks** - Click the edit icon to modify task details
6. **Delete Tasks** - Remove tasks using the trash icon

## Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Protected API routes with middleware
- User-specific data isolation
- Input validation and sanitization

## Kanban Columns

1. **Backlog** - Ideas and future tasks
2. **To Do** - Committed work ready to start
3. **In Progress** - Currently being worked on
4. **Review** - Awaiting approval/testing
5. **Done** - Completed tasks
