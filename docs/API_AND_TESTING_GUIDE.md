# TaskFlow – API Documentation & Testing Guide

This document provides complete REST API documentation, a Postman testing workflow, and a functional testing checklist for **TaskFlow**.

Base URL (local development): `http://localhost:5000/api`

---

## 1. REST API Documentation

All protected endpoints require the `Authorization` header:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Health Check

#### `GET /api/health`
Verify that the Express server is running.
- **Auth:** Public
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "TaskFlow API is running",
  "timestamp": "2026-12-11T08:00:00.000Z"
}
```

---

### Authentication Endpoints

#### `POST /api/auth/register`
Register a new user account.
- **Auth:** Public
- **Request Body:**
```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "password": "password123"
}
```
- **Validation Rules:**
  - `name`: string, minimum 2 characters
  - `email`: valid email format, unique
  - `password`: string, minimum 6 characters
- **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "6759a1b2c3d4e5f678901234",
      "name": "Alex Morgan",
      "email": "alex@example.com",
      "createdAt": "2026-12-11T08:05:00.000Z"
    },
    "token": "<jwt_token>"
  }
}
```
- **Error Responses:** `400 Bad Request` (validation failure), `409 Conflict` (duplicate email)

#### `POST /api/auth/login`
Authenticate an existing user and obtain a JWT.
- **Auth:** Public
- **Request Body:**
```json
{
  "email": "alex@example.com",
  "password": "password123"
}
```
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "6759a1b2c3d4e5f678901234",
      "name": "Alex Morgan",
      "email": "alex@example.com",
      "createdAt": "2026-12-11T08:05:00.000Z"
    },
    "token": "<jwt_token>"
  }
}
```
- **Error Responses:** `400 Bad Request` (missing fields), `401 Unauthorized` (invalid credentials)

#### `GET /api/auth/me`
Retrieve the currently authenticated user's profile.
- **Auth:** Bearer Token required
- **Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "6759a1b2c3d4e5f678901234",
      "name": "Alex Morgan",
      "email": "alex@example.com",
      "createdAt": "2026-12-11T08:05:00.000Z"
    }
  }
}
```
- **Error Responses:** `401 Unauthorized` (missing or invalid token)

---

### Task Management Endpoints

#### `POST /api/tasks`
Create a new task owned by the authenticated user.
- **Auth:** Bearer Token required
- **Request Body:**
```json
{
  "title": "Prepare Sprint Demo",
  "description": "Record demo walkthrough and update API docs",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-12-20"
}
```
- **Field Constraints:**
  - `title` *(required)*: 2–120 characters
  - `description` *(optional)*: max 1000 characters
  - `priority` *(optional, default `"Medium"`)*: `"Low" | "Medium" | "High"`
  - `status` *(optional, default `"Pending"`)*: `"Pending" | "In Progress" | "Completed"`
  - `dueDate` *(optional)*: ISO date string or `null`
- **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "task": {
      "_id": "6759a2c3d4e5f678901235",
      "userId": "6759a1b2c3d4e5f678901234",
      "title": "Prepare Sprint Demo",
      "description": "Record demo walkthrough and update API docs",
      "priority": "High",
      "status": "Pending",
      "dueDate": "2026-12-20T00:00:00.000Z",
      "createdAt": "2026-12-11T08:10:00.000Z",
      "updatedAt": "2026-12-11T08:10:00.000Z"
    }
  }
}
```

#### `GET /api/tasks`
Fetch all tasks belonging to the authenticated user.
- **Auth:** Bearer Token required
- **Optional Query Parameters:**
  - `search`: case-insensitive substring match against `title`
  - `status`: `"Pending" | "In Progress" | "Completed" | "All"`
  - `priority`: `"Low" | "Medium" | "High" | "All"`
  - `sortBy`: `"createdAt" | "dueDate"` (default `"createdAt"`)
  - `order`: `"asc" | "desc"` (default `"desc"`)
- **Example:** `GET /api/tasks?status=Pending&priority=High&sortBy=dueDate&order=asc`
- **Response (`200 OK`):**
```json
{
  "success": true,
  "count": 1,
  "data": {
    "tasks": []
  }
}
```

#### `GET /api/tasks/stats`
Retrieve live dashboard statistics aggregated from the user's MongoDB task documents.
- **Auth:** Bearer Token required
- **Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalTasks": 4,
      "pendingTasks": 1,
      "inProgressTasks": 1,
      "completedTasks": 2,
      "completionPercentage": 50,
      "priorityOverview": {
        "Low": 1,
        "Medium": 1,
        "High": 2
      },
      "recentTasks": []
    }
  }
}
```

#### `GET /api/tasks/:id`
Fetch a single task by MongoDB ObjectId (owned by the authenticated user).
- **Auth:** Bearer Token required
- **Response (`200 OK`):** `{ "success": true, "data": { "task": { ... } } }`
- **Error Responses:** `400 Bad Request` (invalid ObjectId), `403 Forbidden` (not owner), `404 Not Found`

#### `PUT /api/tasks/:id`
Update an existing task owned by the authenticated user.
- **Auth:** Bearer Token required
- **Request Body:** Any subset of `title`, `description`, `priority`, `status`, `dueDate`.
- **Response (`200 OK`):** `{ "success": true, "message": "Task updated successfully", "data": { "task": { ... } } }`
- **Error Responses:** `400 Bad Request`, `403 Forbidden`, `404 Not Found`

#### `DELETE /api/tasks/:id`
Delete a task owned by the authenticated user.
- **Auth:** Bearer Token required
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```
- **Error Responses:** `400 Bad Request`, `403 Forbidden`, `404 Not Found`

---

## 2. Postman API Testing Guide

1. **Create a Postman Environment** named `TaskFlow Local`:
   - `baseUrl`: `http://localhost:5000/api`
   - `token`: *(leave empty initially)*
   - `taskId`: *(leave empty initially)*
2. **Health Check:**
   - Send `GET {{baseUrl}}/health` and confirm HTTP `200`.
3. **Register a User:**
   - Send `POST {{baseUrl}}/auth/register` with JSON `{ "name": "Test User", "email": "test@example.com", "password": "password123" }`.
   - Copy `data.token` into the `token` environment variable (or add a Postman Post-response script: `pm.environment.set("token", pm.response.json().data.token);`).
4. **Verify Protected Profile Route:**
   - Set Authorization type to **Bearer Token** with `{{token}}`.
   - Send `GET {{baseUrl}}/auth/me` and confirm HTTP `200` with no `password` field returned.
   - Send `GET {{baseUrl}}/auth/me` *without* a token and confirm HTTP `401`.
5. **Create Tasks:**
   - Send `POST {{baseUrl}}/tasks` with valid JSON and confirm HTTP `201`. Save `data.task._id` into `taskId`.
   - Test invalid inputs (missing `title`, invalid `priority`, invalid `dueDate`) and inspect the status code and error payload.
6. **List, Search & Filter Tasks:**
   - Send `GET {{baseUrl}}/tasks`, `GET {{baseUrl}}/tasks?search=Demo`, `GET {{baseUrl}}/tasks?status=Pending`, and `GET {{baseUrl}}/tasks?priority=High`.
7. **Update & Verify Persistence:**
   - Send `PUT {{baseUrl}}/tasks/{{taskId}}` with `{ "status": "Completed" }`, then re-fetch with `GET {{baseUrl}}/tasks/{{taskId}}` to verify persistence.
8. **Dashboard Statistics:**
   - Send `GET {{baseUrl}}/tasks/stats` and compare counts against the database records (also test with a freshly registered user having `0` tasks).
9. **Ownership & ObjectId Validation:**
   - Send `GET {{baseUrl}}/tasks/invalid-id` and confirm HTTP `400`.
   - Register a second user and attempt `GET / PUT / DELETE` against the first user's `taskId` — confirm HTTP `403`.
10. **Delete Task:**
    - Send `DELETE {{baseUrl}}/tasks/{{taskId}}` and confirm HTTP `200`, followed by `GET {{baseUrl}}/tasks/{{taskId}}` returning `404`.

---

## 3. End-to-End Testing Checklist

Use this checklist to verify each workflow manually and record actual observed results before final submission:

| # | Test Area | Test Scenario | Expected Outcome | Status |
|---|-----------|---------------|------------------|--------|
| 1 | User Registration | Register with valid name, email, password | Account created, JWT issued, redirected to Dashboard | `[x]` (API & Browser) |
| 2 | User Registration | Register with existing email | Error message shown, HTTP `409` | `[x]` (API) |
| 3 | User Login | Login with valid credentials | Authenticated, redirected to Dashboard | `[x]` (API) |
| 4 | Invalid Login | Login with wrong password or unknown email | Error banner displayed, HTTP `401`, no token stored | `[x]` (API) |
| 5 | Protected Routes | Visit `/dashboard` or `/tasks` while logged out | Redirected to `/login` | `[x]` (API & Browser) |
| 6 | Task Creation | Create task with title, description, priority, status, due date | Task saved in MongoDB, toast shown, appears in task list | `[x]` (API & Browser) |
| 7 | Invalid Input | Submit empty title or invalid payload to `POST /api/tasks` | Clean `400` validation error returned | `[x]` (API) |
| 8 | Task Listing | View `/tasks` with multiple tasks | Only logged-in user's tasks displayed | `[x]` (API & Browser) |
| 9 | Task Editing | Open Edit Task, modify fields, save | Updated fields persist after page reload | `[x]` (API `PUT`; UI Edit page manual click pending) |
| 10 | Status Update | Change status from task card dropdown and reload page | Status change persists in MongoDB after reload | `[x]` (API & Browser) |
| 11 | Task Deletion | Delete task via confirmation modal | Task removed from UI and MongoDB | `[x]` (API `DELETE`; UI modal manual click pending) |
| 12 | Search | Search by partial title | Matching tasks shown case-insensitively | `[x]` (API) |
| 13 | Status Filtering | Filter by Pending, In Progress, Completed | List updates accurately for every status | `[x]` (API) |
| 14 | Priority Filtering | Filter by Low, Medium, High | List updates immediately to show selected priority | `[x]` (API & Browser) |
| 15 | Dashboard Stats | Check counts & completion % with 0 tasks and >=1 tasks | All counts and completion % match MongoDB records | `[x]` (API & Browser) |
| 16 | Database Persistence | Restart browser / refresh after CRUD actions | All changes remain intact in MongoDB | `[x]` (API & Browser) |
| 17 | Unauthorized Access | Access `/api/tasks` without token or access another user's task | HTTP `401` (no token) or `403` (wrong user) | `[x]` (API) |
