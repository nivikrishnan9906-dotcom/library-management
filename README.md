# Library Management System

A full-stack library management project built with **Angular 19**, **Node.js**, **Express**, and **MongoDB Atlas**. It is structured for deployment to Vercel.

## Features
- Dashboard with book and issue statistics
- Add, view, search, edit and delete books (CRUD)
- ISBN uniqueness and input validation
- Issue books to students
- Return issued books and update available copies
- Active loan history
- Responsive layout for mobile and desktop

## Technology
- Frontend: Angular 19, TypeScript, HTML, CSS
- Backend: Node.js and Express
- Database: MongoDB with Mongoose
- Hosting: Vercel

## Run locally
1. Install Node.js 20 or later.
2. Install dependencies: `npm install`
3. Create `.env` using `.env.example` and add your MongoDB Atlas connection string as `MONGODB_URI`.
4. Run the API: `npm start`
5. In another terminal, run Angular: `npm run dev`
6. Open the local Angular URL shown by the CLI.

## Deploy on Vercel
1. Push this project to a GitHub repository.
2. Import that repository into Vercel.
3. In Vercel project settings, add Environment Variable:
   - Name: `MONGODB_URI`
   - Value: your MongoDB Atlas connection string
4. Deploy. The included `vercel.json` builds Angular and routes `/api/*` to the Express function in `api/index.js`.

## MongoDB Atlas
Create a free cluster, create a database user, and add network access for Vercel. For a learning project, Atlas network access can be configured to allow access from anywhere (`0.0.0.0/0`) with a strong database password. Never commit `.env` or share your database password publicly.

## Main API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API status |
| GET | `/api/books?search=` | List/search books |
| POST | `/api/books` | Add book |
| PUT | `/api/books/:id` | Update book |
| DELETE | `/api/books/:id` | Delete book |
| GET | `/api/issues` | List issue records |
| POST | `/api/issues` | Issue a book |
| PUT | `/api/issues/:id/return` | Return a book |
| GET | `/api/stats` | Dashboard statistics |

## Project workflow
Angular UI → Express API routes → Mongoose models → MongoDB Atlas → JSON response → Angular refreshes the screen.

## Note
The project source and deployment configuration are prepared, but the application still needs to be installed, connected to a real MongoDB Atlas database, built, and deployed. Do not submit a made-up live URL; use the actual Vercel URL after successful deployment.
