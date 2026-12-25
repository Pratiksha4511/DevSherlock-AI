# DevSherlock AI 🐞

**AI-Powered Bug Investigation and Debugging Platform**

DevSherlock AI is an intelligent bug investigation platform built using the MERN stack. It helps developers and QA engineers manage bug reports, investigate errors, understand possible root causes, and get AI-assisted debugging suggestions.

## 🚀 Features

- User Registration and Login
- Bug Report Creation and Management
- Bug Details with Error Messages and Code Snippets
- Bug Severity and Status Tracking
- AI-Based Bug Analysis using Google Gemini API
- Root Cause Analysis and Debugging Suggestions
- Bug History and Dashboard
- Secure Authentication

## 🛠️ Technology Stack

**Frontend**
- React.js
- TypeScript
- Vite
- Tailwind CSS
- Axios

**Backend**
- Node.js
- Express.js
- JavaScript
- MongoDB
- Mongoose
- JWT Authentication

**AI Integration**
- Google Gemini API

**Development Tools**
- Visual Studio Code
- Git and GitHub
- Postman

## 🏗️ Project Architecture

```text
DevSherlock-AI/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── main.tsx
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── services/
│   └── .env
│
├── .gitignore
└── PLAN.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Pratiksha4511/DevSherlock-AI.git
cd DevSherlock-AI
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

### 3. Start Backend

```bash
npm run dev
```

### 4. Setup Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🔐 Environment Variables

Keep API keys, database credentials, and JWT secrets inside the server `.env` file. Never upload secrets to GitHub.

## 🤖 AI Development Experience

AI-assisted development was used during selected development activities, including:

1. Exploring the project architecture and implementation approach.
2. Generating initial application components and backend structure.
3. Integrating the Gemini API securely through the backend.
4. Investigating API configuration and debugging errors.

The generated code and configuration were reviewed and tested independently. AI suggestions were treated as assistance, not as a replacement for developer verification.

## 🧪 Testing

The application was checked through local development runs and browser-based testing. Authentication, bug management, API responses, and AI analysis were considered during testing.

## ⚠️ Known Limitations

- AI analysis requires a valid Gemini API key and an eligible Google AI project with the required API access.
- AI-generated debugging suggestions should always be reviewed by a developer.
- Further testing and improvements may be required before production deployment.

## 👩‍💻 Developer

**Pratiksha Anil Gadekar**

GitHub: [Pratiksha4511](https://github.com/Pratiksha4511)

---

*DevSherlock AI – Don't just find bugs. Understand, investigate and resolve them.*
