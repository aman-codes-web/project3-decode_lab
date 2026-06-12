# Secure Authentication System - Project 3

**Internship Project for DecodeLabs**  
**Role:** Backend Developer  
**Batch:** 2026

## Project Overview

This is my submission for Project 3 of the DecodeLabs Backend Development Internship. The objective of this project is to build a robust, secure, and production-ready authentication API. 

Instead of implementing a basic login system, this project focuses on modern security standards, utilizing advanced cryptographic logic to protect user perimeters.

## Features Implemented

- **User Registration**: Secure account creation with robust input validation.
- **User Login**: Stateless authentication returning a JSON Web Token (JWT).
- **Profile Management**: Protected routes to fetch and update user profile information.
- **Password Hashing**: Implemented OWASP-recommended **Argon2id** (Memory Cost: 65536, Time Cost: 3, Parallelism: 1).
- **JWT Implementation**: Standard RFC 7519 JWT generation and verification with a 24-hour expiration.
- **Middleware Logic**: Custom authentication guard to verify Bearer tokens and protect sensitive endpoints.
- **Security Protocols**: Integration of `helmet` for HTTP headers, `cors` for cross-origin requests, and an in-memory rate limiter to prevent brute-force attacks.

## Technologies Used

- Node.js & Express.js
- SQLite (via `better-sqlite3`)
- Argon2 (`argon2`)
- JSON Web Tokens (`jsonwebtoken`)
- Jest & Supertest (for integration testing)

## Folder Structure

The application is structured cleanly for scalability:
- `src/server.js`: Central application entry point, handling middleware, routes, and graceful shutdown.
- `src/config/db.js`: Database configuration and schema creation.
- `src/routes/`: Express routers for `/api/auth` and `/api/profile`.
- `src/middleware/`: Custom middleware for JWT authentication, logging, and rate limiting.
- `src/utils/`: Cryptographic utility functions for hashing and token management.

## Setup Instructions

1. **Clone the repository** and navigate to the project folder.
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Set up Environment Variables**:
   Create a `.env` file in the root directory and add the following keys:
   ```env
   PORT=3000
   JWT_SECRET=your_super_secret_key_here
   CORS_ORIGIN=*
   RATE_LIMIT_WINDOW_MS=60000
   RATE_LIMIT_MAX=20
   ```
4. **Run the server**:
   ```bash
   npm start
   ```
   For development mode:
   ```bash
   npm run dev
   ```

## Testing

This project includes 22 integration tests covering various edge cases and error handling scenarios.
To run the tests:
```bash
npm test
```

## Security & Best Practices

All secrets are managed safely through environment variables (not hardcoded). The implementation follows the Input-Process-Output (IPO) model with strong validation before processing any database operations. Error handling is centralized to avoid leaking stack traces in API responses.
