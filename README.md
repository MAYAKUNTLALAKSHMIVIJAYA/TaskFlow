# TaskFlow – Smart Task Management System

TaskFlow is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application designed to help individuals organize daily work, prioritize deliverables, monitor task status, and track productivity through a responsive SaaS dashboard.

### Live Deployment
- **Live Frontend (Vercel):** https://task-flow-nu-five-18.vercel.app
- **Live Backend API (Render):** https://taskflow-np72.onrender.com/api/health
- **GitHub Repository:** https://github.com/MAYAKUNTLALAKSHMIVIJAYA/TaskFlow

---

## Problem Statement

Students, developers, and early-career professionals often juggle multiple deadlines across scattered notes or spreadsheets, making it difficult to prioritize high-impact work, track progress accurately, and visualize completion metrics in one place. **TaskFlow** solves this by providing a secure, user-scoped task workspace with structured priorities, status tracking, search and filtering, and live dashboard statistics backed by MongoDB.

---

## Key Features

- **User Authentication & Isolation**
  - User registration and login with `bcryptjs` password hashing
  - Stateless JWT authentication (`Authorization: Bearer <token>`)
  - Protected frontend routes and backend ownership enforcement (users can access only their own tasks)
- **Full Task CRUD Management**
  - Create, view, edit, and delete tasks
  - Set task priority (`Low`, `Medium`, `High`), status (`Pending`, `In Progress`, `Completed`), description, and due date
  - Overdue task indicator and confirmation dialog before deletion
- **Search, Filtering & Sorting**
  - Case-insensitive search by task title
  - Filter by status and priority
  - Sort by creation date or due date (ascending/descending)
  - One-click clear filters option
- **Productivity Dashboard**
  - Live counts for Total, Pending, In Progress, and Completed tasks aggregated from MongoDB
  - Completion percentage progress bar
  - Priority distribution overview and recent tasks list
- **Modern Responsive UI**
  - Clean SaaS sidebar navigation with mobile drawer support
  - Light and dark theme toggle
  - Inline loading states, empty states, form validation, and toast notifications

---

## Technologies Used

| Layer | Technology |
|-------|------------|
| Frontend | React.js (Vite), React Router DOM, Axios, Lucide React, CSS3 |
| Backend | Node.js, Express.js, REST APIs |
| Authentication | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| Database | MongoDB, Mongoose ODM |
| Development Tools | VS Code, Antigravity, Code0 VS Code Extension |

---

## Application Architecture

TaskFlow follows a decoupled client–server architecture:

```text
+-----------------------+        HTTP / JSON (Axios)        +------------------------+
|   React Frontend      |  ------------------------------>  |   Express REST API     |
|   (Vite + Router)     |     Authorization: Bearer JWT     |   (Node.js)            |
|                       |  <------------------------------  |                        |
| - Pages & Components  |                                   | - Routes & Middleware  |
| - AuthContext & Hooks |                                   | - Controllers & Errors |
+-----------------------+                                   +-----------+------------+
                                                                        |
                                                                   Mongoose ODM
                                                                        |
                                                                        v
                                                            +------------------------+
                                                            |   MongoDB Database     |
                                                            | - users collection     |
                                                            | - tasks collection     |
                                                            +------------------------+
```

1. **Client Layer (`client/`):** React handles routing, state management (`AuthContext`, `ToastContext`, `useTasks`), and communicates with the backend via a centralized Axios instance (`src/services/api.js`) that attaches the stored JWT on every request.
2. **API Layer (`server/`):** Express routes forward requests through `protect` authentication middleware into modular controllers (`authController`, `taskController`). Centralized error middleware formats Mongoose validation, cast, duplicate-key, and operational `ApiError` responses consistently.
3. **Database Layer (`server/models/`):** Mongoose schemas enforce field validation, password hashing (`User` pre-save hook), indexes, and automatic `createdAt` / `updatedAt` timestamps.

---

## Project Folder Structure

```text
TaskFlow/
├── client/
│   ├── src/
│   │   ├── components/       # Reusable UI components (Layout, TaskCard, TaskForm, etc.)
│   │   ├── context/          # AuthContext and ToastContext providers
│   │   ├── hooks/            # Custom hooks (useTasks)
│   │   ├── pages/            # Login, Register, Dashboard, Tasks, Create/Edit pages
│   │   ├── services/         # Axios instance and auth/task API wrappers
│   │   ├── App.jsx           # Application route definitions
│   │   ├── main.jsx          # React entry point
│   │   └── index.css         # Design system and responsive styles
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js             # MongoDB connection setup
│   ├── controllers/
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Task.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── asyncHandler.js
│   │   └── generateToken.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── docs/
│   └── API_AND_TESTING_GUIDE.md
├── .gitignore
└── README.md
```

---

## Installation Instructions

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (local MongoDB Community Server or a MongoDB Atlas cluster URI)

### 1. Clone the Repository

```bash
git clone https://github.com/MAYAKUNTLALAKSHMIVIJAYA/TaskFlow.git
cd TaskFlow
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../client
npm install
```

---

## Environment Variable Configuration

### Backend (`server/.env`)

Create `server/.env` based on `server/.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env`)

Create `client/.env` based on `client/.env.example`:

```env
VITE_API_URL=/api
```

*(During local development, `client/vite.config.js` proxies `/api` requests to `http://localhost:5000`.)*

---

## Running the Application

Open two terminal windows from the project root:

**Terminal 1 – Start Backend Server:**
```bash
cd server
npm run dev
```
The API server will run at `http://localhost:5000`.

**Terminal 2 – Start Frontend Dev Server:**
```bash
cd client
npm run dev
```
The React application will open at `http://localhost:5173`.

---

## API Endpoint Documentation

All `/api/tasks` endpoints and `/api/auth/me` require the `Authorization: Bearer <token>` header.

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Private | Get logged-in user's profile |
| `POST` | `/api/tasks` | Private | Create a new task |
| `GET` | `/api/tasks` | Private | List tasks (`search`, `status`, `priority`, `sortBy`, `order`) |
| `GET` | `/api/tasks/stats` | Private | Get aggregated dashboard statistics |
| `GET` | `/api/tasks/:id` | Private | Get a single task by ObjectId |
| `PUT` | `/api/tasks/:id` | Private | Update an existing task |
| `DELETE` | `/api/tasks/:id` | Private | Delete a task |

For full request/response examples and a step-by-step Postman guide, see [docs/API_AND_TESTING_GUIDE.md](docs/API_AND_TESTING_GUIDE.md).

---

## Screenshots

### Login Page
![TaskFlow Login Page](docs/screenshots/login.png)

### Dashboard Overview
![TaskFlow Dashboard Overview](docs/screenshots/dashboard.png)

### All Tasks & Filtering
![TaskFlow All Tasks View](docs/screenshots/tasks.png)

### Create Task Form
![TaskFlow Create Task Form](docs/screenshots/create-task.png)

---

## Testing Instructions

1. Ensure `server/.env` points to a running MongoDB instance (local MongoDB or MongoDB Atlas) and `JWT_SECRET` is configured.
2. Start both the backend (`server`) and frontend (`client`).
3. Follow the **Postman API Testing Guide** and **End-to-End Testing Checklist** in [docs/API_AND_TESTING_GUIDE.md](docs/API_AND_TESTING_GUIDE.md) to validate registration, login, protected routes, CRUD persistence, filtering, and dashboard statistics.

> **Verification Status:** Production frontend bundling (`vite build`), server syntax checks, live MongoDB Atlas API integration tests (`register`, `login`, `me`, `POST/GET/PUT/DELETE /api/tasks`, `stats`, validation, and `403` ownership checks), and browser verification across registration, dashboard `0%` & `33%` states, task creation, priority filtering, and status reload persistence all passed. See [docs/API_AND_TESTING_GUIDE.md](docs/API_AND_TESTING_GUIDE.md) for the full checklist.

---

## AI Development Experience (Code0)

During development in VS Code, the **Code0 VS Code Extension (`frigga.code0`)** was used to analyze the TaskFlow codebase, diagnose four functional defects across the React frontend and Express backend, and implement targeted fixes:

1. **Activity 1 – Fixing Priority Filtering in the Task List Hook (`client/src/hooks/useTasks.js`)**
   - *How Code0 helped:* Code0 inspected `useTasks` and identified that `filters.priority` was missing from the `useCallback` dependency array of `loadTasks`, preventing the task list from re-fetching when the user changed the Priority filter dropdown.
   - *Fix applied:* Added `filters.priority` to the `loadTasks` dependency array so changes to `search`, `status`, `priority`, `sortBy`, or `order` trigger an updated `GET /api/tasks` query.
   - *Verification:* Verified in the live browser on `/tasks` by selecting `High` in the Priority filter dropdown and confirming only the High-priority task remained visible.

2. **Activity 2 – Fixing Due-Date Input Validation on Task Creation (`server/controllers/taskController.js`)**
   - *How Code0 helped:* Code0 traced `createTask` and `updateTask` and found that calling `new Date(dueDate).toISOString()` without validating the date allowed malformed strings or impossible calendar dates (such as `2026-02-30`) to throw an unhandled `RangeError` (`500`) instead of returning a `400 Bad Request` validation error.
   - *Fix applied:* Added a `parseDueDate` helper validating ISO date syntax (`YYYY-MM-DD` with optional time) and real UTC calendar validity, returning `400` with `"Due date must be a valid date"` (in `createTask`) or `"Invalid due date format"` (in `updateTask`) on invalid input.
   - *Verification:* Verified against live MongoDB via HTTP requests that `"not-a-valid-date"` and `"2026-02-30"` return HTTP `400`, while valid dates like `"2026-12-25"` succeed with `201`.

3. **Activity 3 – Fixing Task Status Persistence & Optimistic Rollback (`client/src/hooks/useTasks.js`)**
   - *How Code0 helped:* Code0 diagnosed why inline status changes reverted after a page refresh: `updateTaskStatus` sent `{ taskStatus: newStatus }` instead of `{ status: newStatus }` to `PUT /api/tasks/:id`, so the backend ignored the field while the UI kept its optimistic state.
   - *Fix applied:* Updated `updateTaskStatus` to send `{ status: newStatus }`, reload the filtered task list via `await loadTasks()` after persistence, and roll back to `previousTasks` if the API request fails.
   - *Verification:* Verified in the live browser by changing a task's status from `Pending` to `In Progress`, reloading `/tasks`, and confirming `In Progress` persisted from MongoDB.

4. **Activity 4 – Fixing Dashboard Completion Percentage for Zero Tasks (`server/controllers/taskController.js`)**
   - *How Code0 helped:* Code0 reviewed `getTaskStats` and caught a division-by-zero edge case where `Math.round((completedTasks / totalTasks) * 100)` evaluated `0 / 0` (`NaN`, serialized as `null` in JSON) whenever a user had zero tasks.
   - *Fix applied:* Added a zero-task guard (`totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0`) so empty workspaces cleanly return `0`.
   - *Verification:* Verified via `GET /api/tasks/stats` (`completionPercentage: 0` at `0` tasks) and in the live browser Dashboard (`0% Complete` right after registering, updating to `33% Complete` with 1 of 3 tasks completed).

---

## Known Limitations

- **Local MongoDB Dependency:** Requires a local MongoDB server or MongoDB Atlas connection string in `server/.env` before starting the backend.
- **No Automated Browser/DB Test Suite Included Yet:** End-to-end verification currently relies on the Postman guide and manual checklist in `docs/API_AND_TESTING_GUIDE.md`.
- **Single-User Personal Workspace:** Tasks are strictly scoped to individual user accounts; team sharing, comments, and file attachments are outside the current scope.
- **No Email Password Reset:** Password recovery and email verification flows are not implemented in this version.

---

## Deployment

TaskFlow is deployed using **Vercel** (frontend), **Render** (backend API), and **MongoDB Atlas** (database), with production configuration included in [render.yaml](render.yaml) and [client/vercel.json](client/vercel.json):

- **Live Frontend:** https://task-flow-nu-five-18.vercel.app
- **Live Backend Health Check:** https://taskflow-np72.onrender.com/api/health

1. **Backend (Render Web Service):**
   - Root Directory: `server` | Build: `npm install` | Start: `npm start` | Health Check: `/api/health`
   - Environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `NODE_ENV=production`, `CLIENT_URL=http://localhost:5173,https://task-flow-nu-five-18.vercel.app`
2. **Frontend (Vercel Vite Project):**
   - Root Directory: `client` | Build: `npm run build` | Output: `dist`
   - Environment variable: `VITE_API_URL=https://taskflow-np72.onrender.com/api`
