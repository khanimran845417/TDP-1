#!/usr/bin/env node
/**
 * Test Gemini API Connection
 * Run this to verify your Gemini API key is working
 */

const apiKey = process.env.GOOGLE_GEMINI_API_KEY;

if (!apiKey) {
  console.error('❌ ERROR: GOOGLE_GEMINI_API_KEY environment variable not set!');
  console.error('');
  console.error('To set it in PowerShell:');
  console.error('  $env:GOOGLE_GEMINI_API_KEY = "YOUR_API_KEY_HERE"');
  console.error('');
  console.error('Then run:');
  console.error('  node test-gemini-api.js');
  process.exit(1);
}

console.log('✓ API key found');
console.log('Testing Gemini API connection...\n');

const testPrompt = {
  contents: [
    {
      parts: [
        { text: 'What is the importance of staying hydrated? Give a brief 2-3 sentence answer.' }
      ]
    }
  ],
  systemInstruction: {
    parts: [
      { text: 'You are a helpful health and wellness assistant. Provide clear, accurate, and concise health information.' }
    ]
  }
};

(async () => {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testPrompt)
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error('❌ API Error:', response.status);
      console.error('Response:', error);
      process.exit(1);
    }

    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (reply) {
      console.log('✓ Gemini API is working!\n');
      console.log('Test Response:');
      console.log('─'.repeat(50));
      console.log(reply);
      console.log('─'.repeat(50));
      console.log('\n✓ Your Gemini API is configured correctly!');
      console.log('\nYou can now start the server with:');
      console.log('  node server-simple.js');
      process.exit(0);
    } else {
      console.error('❌ No response from Gemini API');
      console.error('Full response:', JSON.stringify(data, null, 2));
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Connection Error:', error.message);
    console.error('\nPossible causes:');
    console.error('- No internet connection');
    console.error('- Invalid API key');
    console.error('- API not enabled in Google Cloud');
    process.exit(1);
  }
})();
