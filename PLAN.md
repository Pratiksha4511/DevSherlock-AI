# DevSherlock AI - Implementation Plan

## Goal
Build a functional MERN stack MVP for a bug tracking and AI-powered debugging platform with React + Vite frontend, Node.js + Express backend, MongoDB + Mongoose, and Gemini API for AI analysis.

## Out of Scope
- Production-grade authentication (will use simple session-based approach)
- Real-time updates (will use polling)
- Advanced UI animations (focus on functional UI)
- Multi-user role management (single user/developer focus)

## Repository Structure

```
DevSherlock-AI/
├─ client/           # React + Vite + Tailwind
│   ├─ src/
│   │   ├─ components/
│   │   │   ├─ Dashboard/
│   │   │   ├─ BugForm/
│   │   │   ├─ BugCard/
│   │   │   ├─ Analysis/
│   │   │   └─ History/
│   │   ├─ pages/
│   │   │   └─ DashboardPage.jsx
│   │   ├─ api/
│   │   │   └─ api.js
│   │   └─ main.jsx
│   ├─ index.html
│   ├─ tailwind.config.js
│   ├─ vite.config.js
│   └─ package.json
├─ server/           # Node.js + Express + Mongoose
│   ├─ src/
│   │   ├─ routes/
│   │   │   ├─ bugs.js
│   │   │   └─ auth.js
│   │   ├─ models/
│   │   │   └─ BugReport.js
│   │   ├─ config/
│   │   │   └─ db.js
│   │   ├─ services/
│   │   │   └─ aiAnalysis.js
│   │   ├─ app.js
│   │   └─ index.js
│   ├─ .env
│   └─ package.json
└─ README.md
```

## Phase 1: Server Infrastructure
1. Set up Node.js + Express server
2. Connect to MongoDB with Mongoose
3. Define BugReport schema
4. Create API routes for bug CRUD
5. Implement Gemini AI analysis endpoint
6. Set up environment variables

## Phase 2: Client - React + Vite
1. Set up Vite project with Tailwind CSS
2. Create professional dark dashboard
3. Build bug submission form
4. Implement AI analysis UI
5. Build bug history view
6. Add dashboard analytics

## Phase 3: Integration
1. Connect frontend API calls to backend
2. Test main workflow: submit bug → AI analysis → save to DB
3. Test bug history retrieval

## Database Schema (BugReport)
- title: String (required)
- description: String (required)
- codeSnippet: String
- aiAnalysis: Object (title, rootCauses, severity, recommendations, testCases)
- status: Enum [open, in_progress, resolved, closed] (default: open)
- createdAt: Date
- updatedAt: Date

## API Endpoints
- POST /api/bugs - Create new bug report
- GET /api/bugs - Get all bug reports
- GET /api/bugs/:id - Get single bug report
- PUT /api/bugs/:id - Update bug status
- DELETE /api/bugs/:id - Delete bug report
- POST /api/bugs/:id/analyze - AI analysis

## Gemini API Integration
- Send code + error to Gemini
- Parse response for: root causes, severity, recommendations, test cases
- Return structured data to frontend

## Run Instructions
1. `cd server && npm install && npm run dev`
2. `cd client && npm install && npm run dev`
3. MongoDB running locally
4. Set GEMINI_API_KEY in server/.env

## Success Criteria
- Bug can be submitted via form
- AI analysis returns root causes, severity, recommendations, test cases
- Bug report saves to MongoDB and retrievable
- Dashboard shows bug list with status badges
- Analytics show basic counts