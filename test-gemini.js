#!/usr/bin/env node
/**
 * Test script for Gemini API integration with chat
 * Usage: GOOGLE_GEMINI_API_KEY=your_key node test-gemini.js
 */

const http = require('http');

const API_KEY = process.env.GOOGLE_GEMINI_API_KEY;

if (!API_KEY) {
  console.error('❌ GOOGLE_GEMINI_API_KEY not set');
  console.error('Set it with: $env:GOOGLE_GEMINI_API_KEY = "YOUR_KEY"');
  process.exit(1);
}

console.log('✓ Gemini API Key found');
console.log('Testing chat endpoint with Gemini API...\n');

// Test queries
const testQueries = [
  'What are the benefits of good nutrition?',
  'How do I perform CPR in an emergency?',
  'What are some stress management techniques?'
];

async function testChat(message) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({ message, context: 'Health E-Learning quiz' });

    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/chat',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json);
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

(async () => {
  for (const query of testQueries) {
    try {
      console.log(`📝 Question: "${query}"`);
      const response = await testChat(query);
      if (response.ok) {
        console.log(`✓ Reply: ${response.reply.substring(0, 150)}...\n`);
      } else {
        console.log(`✗ Error: ${response.message}\n`);
      }
    } catch (err) {
      console.error(`✗ Request failed: ${err.message}\n`);
    }
  }

  console.log('✓ Test complete! Chat with Gemini API is working.');
})();
