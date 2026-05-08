# Team Task Manager 🚀

A production-ready full-stack web application for team collaboration, project management, and task tracking with role-based access control. Built with **Clean Architecture** principles.

## 🏗️ Architecture

This project follows **Clean Architecture** with clear separation of concerns:

```
Controllers → Services → Queries → Models
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed documentation.

## 🌟 Features

- **Authentication System**: Secure signup/login with JWT tokens
- **Project Management**: Create and manage multiple projects
- **Task Management**: Create, assign, and track tasks with status updates
- **Role-Based Access**: Admin and Member roles with different permissions
- **Dashboard**: Real-time statistics showing total, completed, in-progress, and overdue tasks
- **Task Assignment**: Assign tasks to team members
- **Priority Levels**: Low, Medium, High priority tasks
- **Status Tracking**: Todo, In Progress, Completed statuses
- **Due Date Tracking**: Set and monitor task deadlines

## 🛠️ Tech Stack

**Backend:**
- Node.js with ES Modules
- Express.js
- MongoDB (Mongoose ODM)
- JWT Authentication
- bcryptjs for password hashing
- express-validator for input validation
- helmet for security headers
- morgan for HTTP logging
- cors for cross-origin requests

**Architecture:**
- Clean Architecture (Controllers → Services → Queries → Models)
- Layered separation of concerns
- Async/await error handling
- Centralized error management
- Input validation middleware
- Role-based access control

**Frontend:**
- Vanilla JavaScript (ES6+)
- HTML5
- CSS3

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## 🚀 Installation & Setup

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd team-task-manager
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
- Copy `.env.example` to `.env`
- Update the values:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/task-manager
JWT_SECRET=your_super_secret_jwt_key
NODE_ENV=development
CORS_ORIGIN=*
```

4. **Start MongoDB**
```bash
# If using local MongoDB
mongod
```

5. **Run the application**
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

6. **Access the application**
Open your browser and navigate to: `http://localhost:5000`

## 📦 Deployment on Railway

1. **Create a Railway account** at [railway.app](https://railway.app)

2. **Install Railway CLI**
```bash
npm install -g @railway/cli
```

3. **Login to Railway**
```bash
railway login
```

4. **Initialize project**
```bash
railway init
```

5. **Add MongoDB**
- Go to Railway dashboard
- Click "New" → "Database" → "MongoDB"
- Copy the connection string

6. **Set environment variables**
```bash
railway variables set MONGO_URI=<your-mongodb-connection-string>
railway variables set JWT_SECRET=<your-secret-key>
railway variables set NODE_ENV=production
railway variables set CORS_ORIGIN=*
```

7. **Deploy**
```bash
railway up
```

8. **Get your live URL**
```bash
railway domain
```

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create new project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Tasks
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/project/:projectId` - Get tasks by project
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

## 👥 User Roles

**Admin:**
- Full access to all features
- Can create and manage projects
- Can assign tasks to any member

**Member:**
- Can view assigned projects
- Can create and update tasks
- Can view team tasks

## 📱 Usage

1. **Sign Up**: Create an account with name, email, password, and role
2. **Login**: Access your dashboard
3. **Create Project**: Start a new project with description
4. **Add Tasks**: Create tasks within projects
5. **Assign Tasks**: Assign tasks to team members
6. **Track Progress**: Monitor task status and deadlines
7. **Dashboard**: View statistics and recent activities

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- Protected API routes
- Input validation
- Role-based access control

## 📊 Database Schema

**User:**
- name, email, password (hashed), role (ADMIN/MEMBER), timestamps

**Project:**
- name, description, createdBy (User ref), timestamps

**ProjectMember:**
- userId (User ref), projectId (Project ref), role (ADMIN/MEMBER), timestamps

**Task:**
- title, description, status (TODO/IN_PROGRESS/COMPLETED), priority (LOW/MEDIUM/HIGH), projectId (Project ref), assignedTo (User ref), createdBy (User ref), dueDate, timestamps

## 🎥 Demo Video

[Record a 2-5 minute demo showing:]
- User registration and login
- Creating a project
- Adding tasks
- Assigning tasks to members
- Updating task status
- Dashboard overview

## 📝 License

ISC

## 👨‍💻 Author

Ramana

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## ⭐ Show your support

Give a ⭐️ if you like this project!
