# User Registration Management System

React (Vite) + Node.js/Express + MongoDB (Mongoose).

## Features
- Registration form with every required control (text, email, password, tel, number, date, radio, dropdowns, checkboxes, file upload, textarea, terms, submit and reset)
- Frontend and backend validation with field-specific errors
- Duplicate email prevention (backend check plus unique index)
- Password hashing (bcrypt), Active/Inactive status, createdAt/updatedAt timestamps
- Responsive grid with View, Edit, Update, Delete (with confirmation) and Activate/Deactivate
- Search by name or email and status filter
- Loading states, success messages and API error handling

## Setup
Requirements: Node.js 18+, MongoDB running locally (or a MongoDB Atlas URI).

### 1. Backend
```
cd server
npm install
cp .env.example .env      # edit MONGO_URI if needed
npm run dev               # http://localhost:5000
```

### 2. Frontend
```
cd client
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:5000
npm run dev               # http://localhost:5173
```

## Environment variables
| File | Variable | Purpose |
|---|---|---|
| server/.env | PORT | API port |
| server/.env | MONGO_URI | MongoDB connection string |
| server/.env | CLIENT_URL | Allowed CORS origin |
| client/.env | VITE_API_URL | API base URL |

## API documentation
Base URL: `http://localhost:5000/api/users`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/` | Register a user (multipart/form-data) |
| GET | `/?search=&status=` | List users; `search` matches name or email, `status` is Active or Inactive |
| GET | `/:id` | Get one user |
| PUT | `/:id` | Update a user (multipart/form-data; password and picture optional) |
| PATCH | `/:id/status` | Toggle Active/Inactive |
| DELETE | `/:id` | Delete a user |

Form fields: fullName, email, password, confirmPassword, mobile (10 digits), age (18-100), dob, gender (Male/Female/Other), country, state, hobbies (repeatable), profilePicture (JPG/PNG, max 2MB), address, terms (true).

Validation errors return HTTP 400: `{ "message": "Validation failed", "errors": { "email": "..." } }`

## Project structure
```
server/  server.js, models/User.js, routes/users.js, uploads/
client/  src/App.jsx, api.js, data.js, components/{UserForm,UserTable,UserView}.jsx
```

## Demo workflow
1. Submit an invalid form to show errors. 2. Register a user. 3. Try the same email again. 4. Search and filter the grid. 5. View, edit and update a user. 6. Deactivate and activate. 7. Delete with confirmation. 8. Show the data in MongoDB Compass.
