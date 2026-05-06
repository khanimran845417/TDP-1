const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8000;

const server = http.createServer((req, res) => {
  try {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }

    // Route to files
    let filePath = req.url === '/' ? '/index.html' : req.url;
    filePath = path.join(__dirname, filePath);

    // Prevent directory traversal
    if (!filePath.startsWith(__dirname)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }

    // Read and serve file
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Set content type
    let contentType = 'text/plain';
    if (filePath.endsWith('.html')) contentType = 'text/html';
    if (filePath.endsWith('.css')) contentType = 'text/css';
    if (filePath.endsWith('.js')) contentType = 'application/javascript';
    if (filePath.endsWith('.json')) contentType = 'application/json';

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  } catch (err) {
    console.error('[FRONTEND ERROR]', err.message);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Server error' }));
  }
});

// Graceful error handling
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[FRONTEND] Port ${PORT} is already in use. Retrying in 3 seconds...`);
    setTimeout(() => {
      server.close();
      server.listen(PORT);
    }, 3000);
  } else {
    console.error('[FRONTEND ERROR]', err.message);
    setTimeout(() => {
      console.log('[FRONTEND] Attempting to restart...');
      server.close();
      server.listen(PORT);
    }, 2000);
  }
});

server.listen(PORT, () => {
  console.log(`[FRONTEND] ✓ Listening on http://localhost:${PORT}`);
  console.log(`[FRONTEND] ✓ Chat app ready!`);
  console.log(`[FRONTEND] ✓ Auto-recovery enabled!\n`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[FRONTEND] Shutting down...');
  server.close(() => {
    console.log('[FRONTEND] Server closed');
    process.exit(0);
  });
  
  setTimeout(() => {
    console.error('[FRONTEND] Force closing...');
    process.exit(1);
  }, 10000);
});

process.on('uncaughtException', (err) => {
  console.error('[FRONTEND CRITICAL]', err.message);
});

process.on('unhandledRejection', (reason) => {
  console.error('[FRONTEND CRITICAL]', reason);
});
