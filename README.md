# MERN Authentication

A full-stack email-verified authentication starter built with MongoDB, Express, React, Vite, Tailwind CSS, JWT, and Nodemailer.

## Features

- Sign up, sign in, sign out, and persisted sessions
- Email verification and resend-verification flow
- Protected dashboard route and API endpoint
- Password hashing with bcrypt, JWT authentication, validation, and centralized errors
- Responsive React interface with toast notifications

## Setup

1. Create a MongoDB database (local or Atlas).
2. Copy `server/.env.example` to `server/.env` and fill in the values. For local testing, use a service such as Mailtrap or set `EMAIL_HOST`, `EMAIL_PORT`, and credentials for your SMTP provider.
3. Copy `client/.env.example` to `client/.env` (the defaults work for local development).
4. Install and run the API:

```bash
cd server
npm install
npm run dev
```

5. In another terminal install and run the client:

```bash
cd client
npm install
npm run dev
```

Open the URL Vite prints (normally `http://localhost:5173`).

## Email verification

The API emails a link in the form `CLIENT_URL/verify-email?token=...`. Tokens expire after 24 hours and are stored hashed in MongoDB. Until the user verifies their address, sign-in is rejected and they can request a replacement email.

## Production notes

- Set a long, random `JWT_SECRET`.
- Use HTTPS. This starter stores the access token in `localStorage` for a simple frontend-only client; for a higher-security deployment, migrate to short-lived tokens held in secure, httpOnly cookies with CSRF protection.
- Restrict `CLIENT_URL` and SMTP settings to production values.

