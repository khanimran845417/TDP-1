# ChatGPT API Setup for Chat Assistant

To enable AI-powered chat responses using OpenAI's ChatGPT, follow these steps:

## Step 1: Get OpenAI API Key

1. Go to [OpenAI API Keys](https://platform.openai.com/api-keys)
2. Sign up or login to your OpenAI account
3. Click "Create new secret key"
4. Copy your API key (save it securely)

## Step 2: Stop Current Backend

```powershell
# Find and stop the running node process
Get-Process -Name node | Stop-Process -Force
```

## Step 3: Start Backend with ChatGPT API Key

```powershell
cd "c:\Users\Imran Khan\Desktop\TDP-01"
$env:OPENAI_API_KEY = "sk-YOUR_OPENAI_API_KEY_HERE"
C:\nodejs\node.exe server-simple.js
```

Replace `sk-YOUR_OPENAI_API_KEY_HERE` with your actual OpenAI API key.

## Step 4: Test in Chat

1. Open the app: http://localhost:8000
2. Login (demo mode)
3. Click "Chat" in the navigation
4. Type any health-related question
5. Get instant ChatGPT responses!

## API Priority

The chat assistant now checks for APIs in this order:

1. **ChatGPT (OpenAI)** - `OPENAI_API_KEY` (fastest, recommended)
2. **Gemini (Google)** - `GOOGLE_GEMINI_API_KEY` (fallback)
3. **Rule-based** - No API key (simple local responses)

## Example Questions to Ask

- "What are the benefits of exercise?"
- "How do I perform CPR?"
- "What causes anxiety and how to manage it?"
- "Explain question 2 from the quiz"
- "What should I eat for better nutrition?"

## Pricing

**OpenAI ChatGPT:**
- gpt-3.5-turbo: ~$0.0005 per 1K tokens (very cheap)
- Free trial credits available

See [OpenAI Pricing](https://openai.com/pricing) for details.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "API key not set" | Run: `$env:OPENAI_API_KEY = "your_key"` before starting backend |
| "Invalid API key" | Check your key starts with `sk-` and is from openai.com |
| "Rate limit exceeded" | Wait a few seconds before sending more messages |
| "No response" | Check internet connection and API quotas |

## Switch Between APIs

To use Gemini instead:
```powershell
$env:GOOGLE_GEMINI_API_KEY = "your_gemini_key"
C:\nodejs\node.exe server-simple.js
```

---

**Ready to chat with ChatGPT?** Get your free API credits and start asking questions!
