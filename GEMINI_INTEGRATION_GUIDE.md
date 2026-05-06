# Integrating Gemini API into Your Chat Assistant

This guide explains how Gemini API is integrated into your Health E-Learning chat assistant.

## What Was Changed

Your chat assistant now uses **Google Gemini API as the primary AI service** with these improvements:

### 1. **Gemini as Primary (server-simple.js)**
   - Gemini API is tried first when you send a chat message
   - Falls back to ChatGPT if Gemini key isn't set
   - Falls back to local knowledge base if both API keys are missing

### 2. **Improved System Prompt**
   - Added explicit health-focused instruction to Gemini
   - Ensures responses are "clear, accurate, and concise"
   - Sets friendly, supportive tone

### 3. **New Setup Files**
   - `GEMINI_QUICK_START.md` - Fast setup guide
   - `start-with-gemini.bat` - Windows batch to automate startup
   - Updated `README.md` with Gemini integration info

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│  Frontend (index.html)                                  │
│  - Chat form sends message to backend                   │
└────────────────────────┬────────────────────────────────┘
                         │ POST /api/chat
                         ▼
┌─────────────────────────────────────────────────────────┐
│  Backend (server-simple.js)                             │
├─────────────────────────────────────────────────────────┤
│  1. Receives chat message                               │
│  2. Tries Gemini API first ✓ (PRIMARY)                 │
│  3. Falls back to ChatGPT API                           │
│  4. Falls back to local knowledge base                  │
└────────────────────────┬────────────────────────────────┘
                         │
                         ├─→ Google Gemini API
                         ├─→ OpenAI ChatGPT API
                         └─→ Local rule-based KB
                         │
                         ▼
            Returns response to frontend
```

## Implementation Details

### Backend Code Changes

The server now checks for Gemini API **first** (in `server-simple.js`):

```javascript
// Try Gemini API first (primary)
if (process.env.GOOGLE_GEMINI_API_KEY) {
  const payload = {
    contents: [{parts: [{text: userPrompt}]}],
    systemInstruction: {
      parts: [{
        text: 'You are a helpful health and wellness assistant...'
      }]
    }
  };
  
  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`,
    {method: 'POST', body: JSON.stringify(payload)}
  );
  // Returns AI response
}
```

### Key Parameters

| Parameter | Value | Purpose |
|-----------|-------|---------|
| `model` | `gemini-pro` | Text-only Gemini model |
| `systemInstruction` | Health assistant prompt | Guides response style |
| `contents` | User question + context | Input to Gemini |

## How to Use

### Method 1: Quick Start (Recommended)
```powershell
cd "c:\Users\Imran Khan\Desktop\TDP-01"
$env:GOOGLE_GEMINI_API_KEY = "YOUR_KEY"
node server-simple.js
```

### Method 2: Using the Batch File
1. Get your API key from https://aistudio.google.com/app/apikey
2. Edit `start-with-gemini.bat`
3. Replace `YOUR_API_KEY_HERE` with your actual key
4. Double-click `start-with-gemini.bat` to start

### Method 3: Permanent Environment Variable (Windows)
1. Right-click **This PC** → Properties
2. Click **Advanced system settings**
3. Click **Environment Variables**
4. Click **New** under "User variables"
5. Variable name: `GOOGLE_GEMINI_API_KEY`
6. Variable value: Your API key
7. Click OK and restart terminal
8. Run: `node server-simple.js`

## Testing

### Test Chat Messages

Try these in the Chat section:
- "What are the benefits of regular exercise?"
- "How can I improve my sleep quality?"
- "Tell me about mental health and stress management"
- "What's the importance of balanced nutrition?"
- "Explain CPR first aid techniques"

### Debug Console

The backend logs which service it's using:
```
[CHAT] Trying Gemini API...      ← Gemini is enabled
[CHAT] Gemini API success        ← Response received
```

If you see:
```
[CHAT] Trying ChatGPT API...     ← Falling back (no Gemini key)
[CHAT] Using local knowledge...  ← Falling back (no API keys)
```

## API Comparison

| Feature | Gemini | ChatGPT | Local KB |
|---------|--------|---------|----------|
| **Cost** | Free tier available | $$ | Free |
| **Quality** | Excellent | Excellent | Good |
| **Speed** | Fast | Fast | Instant |
| **Knowledge** | Current | Up to Apr 2024 | Limited |
| **Setup** | 2 minutes | 5 minutes | 0 minutes |

## Troubleshooting

### Issue: "No response" in chat
**Solution:**
- Check API key is correct in Google AI Studio
- Verify env var is set: `echo $env:GOOGLE_GEMINI_API_KEY`
- Check backend console for error logs
- Ensure internet connection

### Issue: Getting local KB responses
**Cause:** Gemini API key not set or expired
**Solution:**
- Set GOOGLE_GEMINI_API_KEY environment variable
- Verify key in backend console logs

### Issue: "Invalid API key" error
**Cause:** Wrong key or disabled API
**Solution:**
- Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
- Click "Enable API" if needed
- Create a new key
- Use the correct key

## Switching Between AI Services

### To Prioritize ChatGPT instead:
Edit `server-simple.js` and swap the API check order (move ChatGPT check before Gemini).

### To use ChatGPT + Gemini:
```powershell
$env:GOOGLE_GEMINI_API_KEY = "gemini-key"
$env:OPENAI_API_KEY = "openai-key"
node server-simple.js
```
Backend will try Gemini first, then ChatGPT, then local KB.

## Pricing Details

### Gemini API (Google)
- **Free Tier**: 60 requests/minute, unlimited
- **Paid**: ~$0.00075 per 1K input tokens, $0.00225 per 1K output tokens
- **Great for**: Learning, testing, low-traffic apps

### ChatGPT API (OpenAI)
- **Pay as you go**: ~$0.005 per 1K tokens
- **Great for**: Production apps, higher reliability needs

### Local Knowledge Base
- **Cost**: Free
- **Great for**: Offline, no API limits, basic responses

## Next Steps

1. ✅ Set up Gemini API key
2. ✅ Start backend with environment variable
3. ✅ Test chat in the app
4. ✅ Customize system prompt if needed (edit `server-simple.js`)
5. ✅ Add more health topics to local KB as fallback

## Summary

Your chat assistant now has intelligent AI responses powered by Google Gemini API! The integration:
- ✅ Is fast and easy to set up
- ✅ Falls back gracefully if API fails
- ✅ Uses health-focused prompts
- ✅ Provides context-aware answers
- ✅ Supports multiple AI services

Enjoy your AI-powered health learning assistant! 🎓
