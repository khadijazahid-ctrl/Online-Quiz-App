# Quizroom: Online Quiz App (MERN)

A full-stack quiz application where users register, take timed quizzes and see
instant scores with an answer review. Admins create and manage quizzes.

## Features
- Register and login with JWT authentication and bcrypt-hashed passwords
- Protected routes and role-based access (user / admin)
- Quiz dashboard with categories, question count and time limit
- Timed quizzes with auto-submit when time runs out
- Server-side scoring: correct answers are never sent to the browser
- Answer review (correct / wrong) after each attempt
- Per-quiz leaderboard (best attempt per user) and personal result history
- Admin: create and delete quizzes
- Responsive layout with automatic light and dark mode

## Tech stack
React 18 · Vite · React Router · Node.js · Express · MongoDB · Mongoose ·
JSON Web Tokens · bcryptjs

## Project structure
```
server/   Express API, Mongoose models, routes, middleware, seed script
client/   React app (pages, auth context, styles)
```

## Getting started
Requirements: Node.js 18+, and MongoDB (local or Atlas).

```bash
# 1. Backend
cd server
cp .env.example .env      # then fill in MONGO_URI and JWT_SECRET
npm install
npm run seed              # creates an admin account and sample quizzes
npm run dev

# 2. Frontend (new terminal)
cd client
npm install
npm run dev               # http://localhost:5173
```

The seed script creates an admin user (`admin@quiz.app`). Change its password
before deploying anywhere public.

## Environment variables (server/.env)
| Variable | Purpose |
|---|---|
| PORT | API port (default 5000) |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret used to sign tokens |
| CLIENT_URL | Allowed frontend origin for CORS |

## API overview
| Method | Route | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Public |
| GET | /api/auth/me | User |
| GET | /api/quizzes, /api/quizzes/:id | User |
| POST | /api/quizzes/:id/submit | User |
| POST, DELETE | /api/quizzes[/:id] | Admin |
| GET | /api/results/mine, /api/results/leaderboard/:quizId | User |



## Possible improvements
Quiz editing, shuffled questions, explanations, search and filters, rate limiting,
password reset, server-side timer validation, automated tests, deployment.

## Author
Your Name · [LinkedIn or portfolio link]
