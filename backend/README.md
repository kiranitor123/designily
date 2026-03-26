# Booking System API 🚀

This project is a backend built with **NestJS** for managing bookings, secure authentication, and synchronization with **Google Calendar**.

---

## 🛠 Prerequisites

- **Node.js**: v20.x or higher  
- **PostgreSQL**: A running instance (Local or Docker)  
- **Google Cloud Console**: A project with OAuth 2.0 credentials configured  

---

## ⚙️ Environment Configuration (.env)

Create a `.env` file in the root of the project and fill in the following fields, you can use .env.sample as a reference:

```env
# Database Configuration
DATABASE_URL="postgresql://user:password@localhost:5432/booking_db?schema=public"

# Google OAuth2 Credentials
GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET=YOUR_GOOGLE_CLIENT_SECRET
GOOGLE_CALLBACK_URL=http://localhost:3000/google/callback


---

## Installation and Setup

### 1. Clone and Install

```bash
git clone <repository-url>
cd <project-name>
npm install
```

### 2. Database

Make sure PostgreSQL is running and the `booking_db` database exists. Then run:

```bash
npx prisma migrate dev --name init
```

### 3. Start the Server

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

---

## 🛣 API Endpoints Documentation

### Authentication (`/auth`)

| Method | Endpoint        | Description                | Auth |
|--------|----------------|----------------------------|------|
| POST   | /auth/register | Register a new user        | No   |
| POST   | /auth/login    | Login and get JWT          | No   |

---

### Bookings (`/bookings`)

| Method | Endpoint         | Description                         | Auth |
|--------|------------------|-------------------------------------|------|
| POST   | /bookings        | Create a new booking               | JWT  |
| GET    | /bookings        | List user bookings                 | JWT  |
| DELETE | /bookings/:id    | Delete a specific booking          | JWT  |

---

### Google Calendar (`/google`)

| Method | Endpoint           | Description                                 | Auth |
|--------|--------------------|---------------------------------------------|------|
| GET    | /google/connect    | Generate Google connection URL              | JWT  |
| GET    | /google/callback   | Callback to process Google token            | No*  |

---

## Using the Security Token

For protected endpoints, include the token in the request header:

```
Authorization: Bearer <your_jwt_token>
```

---

## Ignored Files (.gitignore)

Make sure to exclude your credentials from the repository:

```plaintext
node_modules/
dist/
.env
```
