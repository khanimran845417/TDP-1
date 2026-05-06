# Chat Assistant Setup - Quick Start

Your chat assistant is now ready to use ChatGPT API!

## 🚀 Quick Setup (2 minutes)

### 1. Get OpenAI API Key (Free)

Go to: https://platform.openai.com/api-keys
- Sign up (free account)
- Create API key
- Copy it (starts with `sk-`)

### 2. Start Backend with Your Key

Open PowerShell and run:

```powershell
cd "c:\Users\Imran Khan\Desktop\TDP-01"
$env:OPENAI_API_KEY = "sk-YOUR_KEY_HERE"
C:\nodejs\node.exe server-simple.js
```

Replace `sk-YOUR_KEY_HERE` with your actual key.

### 3. Open Chat

Open browser: http://localhost:8000
- Click Login (demo mode)
- Click "Chat"
- Type your question
- Get instant ChatGPT responses!

## 💬 Example Questions

- "What is good nutrition?"
- "How to manage stress?"
- "Explain the quiz question"
- "Health tips for beginners"

## 🔄 API Priority

If you have multiple APIs:
1. **ChatGPT (OPENAI_API_KEY)** ← Best for chat
2. **Gemini (GOOGLE_GEMINI_API_KEY)** ← Fallback
3. **Rule-based** ← No API needed but limited

## 📋 All Features Ready

✅ Health E-Learning Platform
✅ 6 Questions per Course Quiz
✅ Quiz Scoring & Percentage
✅ Follow-up Q&A after Quiz
✅ Dedicated Chat Page
✅ Login/Logout (Protected Routes)
✅ ChatGPT AI Integration
✅ Gemini API Support
✅ Rule-based Fallback

## 🆘 Troubleshooting

**"No response"**: API key not set. Run the PowerShell command above.
**"Invalid key"**: Check your key is correct and not expired.
**"No backend"**: Make sure you ran `C:\nodejs\node.exe server-simple.js`

---

You're all set! Get your OpenAI key and start chatting! 🎉
