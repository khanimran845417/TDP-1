# TDP-01 - Health E-Learning (local)

This workspace contains a small single-file front-end and a minimal Node.js backend to collect login submissions for demo/testing.

Run backend:

```powershell
cd "c:\Users\Imran Khan\Desktop\TDP-01"
npm install
npm start
```

This starts an Express server on `http://localhost:3000` with endpoint `POST /api/login` which appends received login objects to `logins.json`.

Open the site in browser (front-end):

```text
http://localhost:8000/  (or use any static server)
```

## Features

✅ **Health E-Learning Courses** - Nutrition, First Aid, Mental Health
✅ **Interactive Quizzes** - Test your knowledge with course assessments
✅ **AI-Powered Chat Assistant** - Ask health questions with Gemini API support
✅ **Local Authentication** - Simple login/register for demo purposes

## Setup for AI Chat (Gemini API)

To enable AI-powered responses in the **Chat** section:

### Quick Start
1. Get free API key: [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Set environment variable in PowerShell:
   ```powershell
   $env:GOOGLE_GEMINI_API_KEY = "YOUR_API_KEY_HERE"
   node server-simple.js
   ```
3. Open frontend and start chatting!

For detailed setup, see [GEMINI_QUICK_START.md](GEMINI_QUICK_START.md)

## Architecture

- **Frontend**: `index.html`, `script.js`, `style.css` (SPA with routing)
- **Backend**: `server-simple.js` (Node.js, handles chat and login)
- **AI Integration**: Gemini API (primary), ChatGPT (fallback), Local KB (fallback)
- **Data**: `logins.json` (stores demo login submissions)

## Notes

- This demo stores login submissions in `logins.json` in the project root.
- Do not use this for production authentication; it's only for local testing and demonstration.
- Chat responses require Gemini or ChatGPT API key; without it, uses rule-based fallback.
