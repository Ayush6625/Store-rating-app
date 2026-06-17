# 🌟 RateStore — Store Rating Platform

A full-stack web application built as part of a **FullStack Intern Coding Challenge**. The platform allows users to browse and rate stores, with role-based access for Admins, Normal Users, and Store Owners.

---

## 🚀 Live Demo

> Run locally using the setup instructions below.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js + Vite |
| Backend | Express.js (Node.js) |
| Database | PostgreSQL |
| Auth | JWT (JSON Web Tokens) |
| Password Hashing | bcryptjs |
| Validation | express-validator + custom frontend validation |
| Styling | Custom CSS with CSS Variables (Dark Theme) |

---

## ✨ Features

### 👑 System Administrator
- Dashboard with total users, stores, and ratings count
- Add new stores, normal users, and admin users
- View and filter all users by Name, Email, Address, Role
- View user details (store owners show their average rating)
- Sortable tables (ascending/descending)

### 👤 Normal User
- Self-registration with form validation
- Browse all registered stores
- Search stores by Name and Address
- Submit and modify star ratings (1–5) for stores
- View overall store rating + personal submitted rating
- Change password

### 🏪 Store Owner
- View their store's average rating
- See all users who rated their store with individual ratings
- Change password

---

## 📋 Form Validations

| Field | Rule |
|-------|------|
| Name | Min 20 characters, Max 60 characters |
| Email | Standard email format |
| Password | 8–16 characters, at least one uppercase letter and one special character |
| Address | Max 400 characters |

---

## 🗄️ Database Schema

```
users    → id, name, email, password, address, role, created_at
stores   → id, name, email, address, owner_id (→ users), created_at
ratings  → id, user_id (→ users), store_id (→ stores), rating (1-5), created_at
           UNIQUE(user_id, store_id) — one rating per user per store
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js v22+
- PostgreSQL 15+

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/store-rating-app.git
cd store-rating-app
```

### 2. Setup the database
```sql
-- In pgAdmin or psql:
CREATE DATABASE store_rating_db;
```
Then run `backend/src/config/schema.sql` in the Query Tool.

### 3. Configure environment
```bash
cd backend
cp .env.example .env
```
Edit `.env`:
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=store_rating_db
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
```

### 4. Start the backend
```bash
cd backend
npm install
npm run dev
```

### 5. Start the frontend
```bash
cd frontend
npm install
npm run dev
```

### 6. Open in browser
```
http://localhost:3000
```

---

## 🔐 Default Admin Account

| Field | Value |
|-------|-------|
| Email | admin@storerating.com |
| Password | Admin@123 |

---

## 📁 Project Structure

```
store-rating-app/
├── backend/
│   ├── src/
│   │   ├── config/         # DB connection + schema
│   │   ├── controllers/    # Auth, Admin, Store logic
│   │   ├── middleware/     # JWT auth + validation
│   │   └── routes/         # API route definitions
│   └── .env.example
│
└── frontend/
    └── src/
        ├── api/            # Axios API calls
        ├── components/     # Reusable UI components
        ├── context/        # Auth context
        └── pages/
            ├── admin/      # Dashboard, Users, Stores
            ├── user/       # Browse Stores, Change Password
            └── owner/      # Store Owner Dashboard
```

---

## 📸 Screenshots

### Login Page
> Clean dark-themed login with demo credentials

### Admin Dashboard
> Stats cards showing total users, stores, and ratings

### Store Browsing
> Card-based store listing with star ratings and search

### Store Owner Dashboard
> Average rating display with customer ratings table

---

## 🧠 What I Learned

- Designing a **role-based access control** system with JWT
- Building **RESTful APIs** with Express.js following best practices
- **PostgreSQL schema design** with foreign keys, constraints, and indexes
- Creating a responsive **dark-themed UI** from scratch without any UI library
- Handling **form validation** on both frontend and backend
- Managing **authentication state** with React Context API

---

## 👨‍💻 Author

**Ayush**  
FullStack Intern Candidate  

---

> Built with ❤️ as part of a FullStack Intern Coding Challenge