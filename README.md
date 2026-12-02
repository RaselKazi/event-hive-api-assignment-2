# EventHive — Event & Ticket Booking Platform

A REST API for managing events and booking tickets, built with **Node.js, Express.js, TypeScript, and PostgreSQL**.

✅ GitHub Repo (Public): https://github.com/RaselKazi/event-hive-api-assignment-2

✅ Live Deployment (Public): https://eventhive-api-black.vercel.app/

✅ Interview Video (Public): https://drive.google.com/drive/folders/1OcTBdPW5aev120M5lUaWVd0yl0_08vRK

## Features

- User registration and login
- Password hashing with bcrypt
- JWT authentication
- Role-based authorization
- Create and manage events
- Browse and search events
- Book and cancel tickets
- Request validation with Zod
- Centralized error handling
- PostgreSQL database integration

## Tech Stack

- Node.js
- Express.js 5
- TypeScript
- PostgreSQL (Neon)
- node-postgres (pg)
- Zod
- bcrypt
- jsonwebtoken
- dotenv
- pnpm

## Project Structure

```text
src/
├── config/
├── middleware/
├── modules/
│   ├── auth/
│   ├── events/
│   └── bookings/
├── types/
├── utils/
├── app.ts
└── server.ts

schema.sql

.env.example
package.json
tsconfig.json
README.md
```

Each feature follows a simple structure:

- **Route:** Defines API endpoints.
- **Controller:** Handles requests and responses.
- **Service:** Contains business logic.
- **Repository:** Handles database queries.
- **Validation:** Validates incoming data.

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/event-hive-api-assignment-2.git

cd event-hive-api-assignment-2
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory.

```env
NODE_ENV=development
PORT=5000

DATABASE_URL=your_postgresql_connection_string

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

### 4. Set up the database

Run the SQL commands from:

```text
schema.sql
```

### 5. Start the development server

```bash
pnpm dev
```

### 6. Build the project

```bash
pnpm build
```

## API Endpoints

Base URL:

```text
http://localhost:5000/api/v1
```

### Authentication

| Method | Endpoint       | Description   |
| ------ | -------------- | ------------- |
| POST   | `/auth/signup` | Register user |
| POST   | `/auth/login`  | Login user    |

### Events

| Method | Endpoint               | Description      |
| ------ | ---------------------- | ---------------- |
| POST   | `/events`              | Create event     |
| GET    | `/events`              | Get all events   |
| GET    | `/events?search=value` | Search events    |
| GET    | `/events/:id`          | Get single event |
| PATCH  | `/events/:id`          | Update event     |
| DELETE | `/events/:id`          | Delete event     |

### Bookings

| Method | Endpoint               | Description       |
| ------ | ---------------------- | ----------------- |
| POST   | `/bookings`            | Book tickets      |
| GET    | `/bookings`            | Get user bookings |
| PATCH  | `/bookings/:id/cancel` | Cancel booking    |

## Authentication

EventHive uses JWT for authentication.

Send the token in the request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### User Roles

- **Attendee:** Browse events and manage bookings.
- **Organizer:** Create and manage own events.

## Database Design

The application uses three main tables:

- **Users:** Stores user information and roles.
- **Events:** Stores event details and seat availability.
- **Bookings:** Stores ticket booking information.

### Relationships

- One organizer can create multiple events.
- One event can have multiple bookings.
- One attendee can make multiple bookings.

## Error Handling

The API uses centralized error handling and standardized responses.

Example:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

## Development Commands

```bash
# Start development server
pnpm dev

# Build project
pnpm build

# Type checking
pnpm typecheck
```

## Future Improvements

- Complete event management APIs
- Complete booking and cancellation APIs
- Prevent ticket overbooking
- Add automated tests
- Add Swagger documentation
- Add rate limiting
- Add Docker support
- Add CI/CD pipeline

## License

Developed as part of a web development assignment.

---

**Built with TypeScript, Express.js, and PostgreSQL.**
