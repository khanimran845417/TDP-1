const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// CORS configuration
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const LOG_FILE = path.join(__dirname, 'logins.json');

function appendLogin(data){
  let arr = [];
  try{
    if(fs.existsSync(LOG_FILE)){
      const raw = fs.readFileSync(LOG_FILE, 'utf8') || '[]';
      arr = JSON.parse(raw);
    }
  }catch(e){
    console.error('Failed to read log file', e);
  }
  arr.push({ ...data, receivedAt: new Date().toISOString() });
  try{
    fs.writeFileSync(LOG_FILE, JSON.stringify(arr, null, 2), 'utf8');
    console.log(`[LOGIN] User logged in: ${data.email}`);
  }catch(e){
    console.error('Failed to write log file', e);
  }
}

app.options('*', cors());

app.post('/api/login', (req, res) => {
  console.log('[POST /api/login] Request received:', req.body);
  const { email, password } = req.body || {};
  if(!email || !password){
    console.error('Missing email or password');
    return res.status(400).json({ ok:false, message:'email and password required' });
  }
  try{
    appendLogin({ email, password });
    res.json({ ok:true });
  }catch(err){
    console.error('Error processing login:', err);
    res.status(500).json({ ok:false, message:'Server error' });
  }
});

app.get('/', (req,res)=>{
  res.send('Health E-Learning backend running on port ' + PORT);
});

app.listen(PORT, '0.0.0.0', ()=>{
  console.log(`\n[SERVER] Listening on http://localhost:${PORT}`);
  console.log(`[SERVER] CORS enabled for all origins`);
  console.log(`[SERVER] POST /api/login to submit login data\n`);
}).on('error', (err) => {
  console.error('[SERVER ERROR]', err);
  process.exit(1);
});
