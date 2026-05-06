# Quick Gemini Chat Test

To test the Gemini API integration with the chat feature:

## Option 1: Test via Web UI (Recommended)

1. Open: http://localhost:8000
2. Login (demo mode)
3. Click "Chat" in the nav
4. Type a message and send
5. If Gemini API key is set, you'll get AI responses

## Option 2: Test via Command Line

```powershell
# Set your Gemini API key
$env:GOOGLE_GEMINI_API_KEY = "YOUR_API_KEY_HERE"

# Run test script
C:\nodejs\node.exe test-gemini.js
```

## Chat Feature Details

**File locations:**
- Frontend: [script.js](script.js) - Chat form handler (lines 170-200)
- Backend: [server-simple.js](server-simple.js) - /api/chat endpoint (lines 100-160)
- UI: [index.html](index.html) - Chat section

**How it works:**
1. User types message in Chat page
2. Message sent to `/api/chat` 
3. Backend checks for `GOOGLE_GEMINI_API_KEY` env var
4. If key exists: forward to Gemini API
5. If no key: use rule-based fallback responses
6. Response displayed in chat window

**Current Status:**
- ✓ Backend ready for Gemini
- ✓ Chat UI connected to `/api/chat`
- ⚠️ Waiting for Gemini API key to be set

## Get API Key

Free: https://aistudio.google.com/app/apikey

---

Once you have your Gemini API key, run the test script or restart the backend with the key set to enable full AI chat!
