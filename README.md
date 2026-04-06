# Finance Dashboard Backend

Production-quality backend for Finance Dashboard with Role-Based Access Control (RBAC).

## Tech Stack

- **Language**: TypeScript
- **Runtime**: Node.js
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: SQLite (easily switchable to PostgreSQL)
- **Validation**: Zod
- **Auth**: JWT-based authentication

## Project Structure

```
src/
├── config/           # Configuration files
├── middlewares/      # Express middlewares (auth, RBAC, error handling)
├── modules/          # Feature modules
│   ├── user/        # User management (register, login, role assignment)
│   ├── record/      # Financial records CRUD
│   └── dashboard/   # Analytics and aggregations
├── utils/           # Utility functions
└── index.ts         # Application entry point
```

## Features

### User & Role Management
- User registration and login (JWT)
- Roles: Viewer, Analyst, Admin
- User status management (active/inactive)

### Financial Records
- CRUD operations for financial records
- Filter by: date range, category, type
- Pagination support
- Soft delete

### Dashboard APIs
- Total income/expenses aggregation
- Net balance calculation
- Category-wise breakdown (using DB aggregation)
- Monthly trends
- Recent transactions

### Access Control (RBAC)
- **Viewer**: View dashboard summaries only
- **Analyst**: View records + analytics + create/update/delete own records
- **Admin**: Full access (CRUD + user management)

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Generate Prisma Client & Run Migrations
```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 3. Seed Database (Optional)
```bash
npm run prisma:seed
```

### 4. Start Development Server
```bash
npm run dev
```

Server runs on `http://localhost:3000`

## API Documentation

### Authentication

#### POST /api/auth/register
Register a new user.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### POST /api/auth/login
Login user and get JWT token.

**Request:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "name": "...", "email": "...", "role": "VIEWER", "status": "ACTIVE" },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Login successful"
}
```

### Financial Records

All record endpoints require JWT authentication.

#### GET /api/records
Get all records (with filtering and pagination).

**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 20)
- `type` (INCOME | EXPENSE)
- `category` (string)
- `startDate` (ISO date)
- `endDate` (ISO date)
- `search` (string)

#### POST /api/records
Create a new record (Analyst/Admin only).

**Request:**
```json
{
  "amount": 5000,
  "type": "INCOME",
  "category": "Salary",
  "date": "2026-04-01",
  "notes": "Monthly salary"
}
```

#### PUT /api/records/:id
Update a record (Analyst/Admin only).

#### DELETE /api/records/:id
Delete a record (Analyst/Admin only) - soft delete.

### Dashboard APIs

#### GET /api/dashboard/summary
Get total income, expenses, and net balance.

#### GET /api/dashboard/categories
Get category-wise breakdown.

**Query Parameters:**
- `type` (INCOME | EXPENSE)

#### GET /api/dashboard/recent
Get recent transactions.

**Query Parameters:**
- `limit` (default: 10)

#### GET /api/dashboard/trends
Get monthly trends.

**Query Parameters:**
- `months` (default: 6)

#### GET /api/dashboard
Get full dashboard with all data.

### User Management (Admin only)

#### GET /api/auth/users
Get all users.

#### PATCH /api/auth/users/:id/role
Update user role.

**Request:**
```json
{
  "role": "ANALYST"
}
```

#### PATCH /api/auth/users/:id/status
Update user status.

**Request:**
```json
{
  "status": "INACTIVE"
}
```

## Seeded Users

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | admin123 | ADMIN |
| analyst@example.com | analyst123 | ANALYST |
| viewer@example.com | viewer123 | VIEWER |

## Scripts

```bash
npm run dev          # Start development server
npm run build       # Build TypeScript
npm run start       # Start production server
npm run lint        # Run ESLint
npm run format      # Run Prettier
npm run prisma:studio # Open Prisma Studio
```

## Environment Variables

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="24h"
PORT=3000
NODE_ENV=development
```
