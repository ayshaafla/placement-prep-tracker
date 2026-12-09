# Placement Prep Tracker

A full stack study tracker for placement preparation. Organise everything you study into subjects, topics and entries, and see at a glance what you revised recently and what you have been ignoring.

## Features

- Email and password login with JWT authentication
- Sidebar of subjects, plus your own custom subjects
- Topics inside each subject, entries inside each topic
- Each entry holds notes, code and study material
- A sticky note per entry for quick reminders
- Revision log: revised today, yesterday, or never
- Undo and redo in the workspace
- Delete any topic or entry
- Profile menu with logout at the bottom of the sidebar

## Tech stack

- Frontend: React, React Router, Axios
- Backend: Node.js, Express
- Database: MongoDB Atlas with Mongoose
- Auth: JWT with bcrypt hashed passwords

## Run it locally

### 1. Clone

git clone https://github.com/ayshaafla/placement-prep-tracker.git
cd placement-prep-tracker

### 2. Backend

cd server
npm install

Create server/.env and add:

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=any_long_random_string
PORT=5000

Then:

npm start

### 3. Frontend

cd client
npm install
npm start

The app opens at http://localhost:3000 and talks to the API at http://localhost:5000.

## Project structure

- client/src/pages: Login and Dashboard
- client/src/api.js: the Axios instance
- server/models: Mongoose schemas
- server/routes: Express routes
- server/middleware: JWT auth middleware

## Roadmap

- [ ] AI review of saved notes
- [ ] Auto generated quiz from study material
- [ ] PDF upload for study material
- [ ] Revision progress charts
- [ ] Live deployed version
