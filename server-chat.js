const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3002;

const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Health E-Learning backend');
    return;
  }

  if (req.method === 'POST' && req.url === '/api/chat') {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', () => {
      console.log('Chat request body:', body);
      
      let reply = 'I can help with health topics!';
      
      try {
        const data = JSON.parse(body || '{}');
        const msg = (data.message || '').toLowerCase();
        
        if (msg.includes('mental') || msg.includes('depression') || msg.includes('anxiety')) {
          reply = 'Mental health is important. Anxiety and depression are treatable. Steps: (1) Talk to a counselor, (2) Exercise regularly, (3) Get good sleep, (4) Try mindfulness, (5) Seek professional help if needed.';
        } else if (msg.includes('nutrition') || msg.includes('diet') || msg.includes('food')) {
          reply = 'Good nutrition includes: proteins, whole grains, fruits, vegetables, and healthy fats. Drink plenty of water daily!';
        } else if (msg.includes('exercise') || msg.includes('fitness')) {
          reply = 'Exercise is great! Aim for 150 minutes of moderate activity per week. Try walking, swimming, or cycling. Start slow!';
        } else if (msg.includes('hello') || msg.includes('hi')) {
          reply = 'Hello! I can help with health questions about mental health, nutrition, exercise, sleep, first aid, and more!';
        }
      } catch (e) {
        console.error('Parse error:', e);
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, reply: reply }));
    });

    req.on('error', (err) => {
      console.error('Request error:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, message: 'Error' }));
    });

    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n[SERVER] Listening on http://localhost:${PORT}`);
  console.log(`[SERVER] CORS enabled`);
});

server.on('error', (err) => {
  console.error('[ERROR]', err);
  process.exit(1);
});
