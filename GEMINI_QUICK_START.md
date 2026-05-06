# Quick Start: Gemini API Chat Assistant

## Setup in 3 Steps

### Step 1: Get Your Gemini API Key
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Click **"Create API Key"**
3. Select or create a Google Cloud project
4. Copy your API key (looks like: `AIza...`)

### Step 2: Set Environment Variable and Start Backend

**Windows PowerShell:**
```powershell
cd "c:\Users\Imran Khan\Desktop\TDP-01"
$env:GOOGLE_GEMINI_API_KEY = "YOUR_API_KEY_HERE"
node server-simple.js
```

Replace `YOUR_API_KEY_HERE` with your actual API key.

**Windows Command Prompt:**
```cmd
cd "c:\Users\Imran Khan\Desktop\TDP-01"
set GOOGLE_GEMINI_API_KEY=YOUR_API_KEY_HERE
node server-simple.js
```

### Step 3: Start the App
1. Open frontend: `start-frontend.bat` (opens http://localhost:8000)
2. Or manually open: `http://localhost:8000`
3. Register/Login
4. Go to **Chat** section
5. Ask health questions and get AI-powered responses from Gemini!

## How It Works

- **Frontend**: Sends your message to backend at `/api/chat`
- **Backend**: Forwards to Google Gemini API
- **Gemini API**: Generates health-focused responses
- **Response**: Returns AI answer to chat window

## API Hierarchy

The backend tries AI services in this order:
1. **Gemini API** (Primary - Free tier available)
2. **ChatGPT API** (Fallback - requires OpenAI key)
3. **Local Knowledge Base** (Fallback - no API needed)

## Features

✅ Natural language Q&A about health topics
✅ Context-aware responses for quizzes
✅ Free tier available
✅ Fast responses
✅ Health-focused system prompt

## Pricing

- **Free Tier**: 60 requests per minute
- **Paid**: Generous free quota, then ~$0.00075 per 1K input tokens

## Troubleshooting

**Q: "No response" error?**
- Check API key is correct
- Verify environment variable is set: `echo $env:GOOGLE_GEMINI_API_KEY`
- Check internet connection
- Look at backend console for error details

**Q: Want to use ChatGPT instead?**
- Set `OPENAI_API_KEY` environment variable
- It will be tried after Gemini fails

**Q: Want to switch to ChatGPT as primary?**
- Edit `server-simple.js` line ~130
- Move ChatGPT check before Gemini check

## Example Questions to Try

- "What are the benefits of regular exercise?"
- "How can I improve my sleep quality?"
- "What foods are rich in vitamins?"
- "Explain first aid for burns"
- "How do I manage stress?"

Enjoy your AI-powered health assistant! 🚀
