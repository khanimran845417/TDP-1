const http = require('http');
const fs = require('fs');
const path = require('path');

// Load .env file
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  const envContent = fs.readFileSync(envFile, 'utf8');
  envContent.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value && value !== 'YOUR_API_KEY_HERE') {
      process.env[key.trim()] = value.trim();
    }
  });
}

// Fallback: If .env doesn't have valid key, use this (replace with your real key)
if (!process.env.GOOGLE_GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY === 'YOUR_API_KEY_HERE') {
  // console.warn('[WARNING] No valid Gemini API key found. Using local responses only.');
  // Uncomment below and add your key if needed:
  // process.env.GOOGLE_GEMINI_API_KEY = 'YOUR_ACTUAL_API_KEY_HERE';
}

const PORT = process.env.PORT || 3000;
const LOG_FILE = path.join(__dirname, 'logins.json');

function appendLogin(data) {
  let arr = [];
  try {
    if (fs.existsSync(LOG_FILE)) {
      const raw = fs.readFileSync(LOG_FILE, 'utf8') || '[]';
      arr = JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to read log file', e);
  }
  arr.push({ ...data, receivedAt: new Date().toISOString() });
  try {
    fs.writeFileSync(LOG_FILE, JSON.stringify(arr, null, 2), 'utf8');
    console.log(`[LOGIN] User logged in: ${data.email}`);
  } catch (e) {
    console.error('Failed to write log file', e);
  }
}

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
    res.end('Health E-Learning backend running on port ' + PORT);
    return;
  }

  // POST /api/login
  if (req.method === 'POST' && req.url === '/api/login') {
    console.log('[POST /api/login] Request received');
    let body = '';

    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        const { email, password } = data || {};
        
        if (!email || !password) {
          console.error('Missing email or password');
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, message: 'email and password required' }));
          return;
        }

        appendLogin({ email, password });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
      } catch (err) {
        console.error('Error processing login:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, message: 'Server error' }));
      }
    });
    return;
  }

  // GET /api/logins
  if (req.method === 'GET' && req.url === '/api/logins') {
    try {
      let arr = [];
      if (fs.existsSync(LOG_FILE)) {
        const raw = fs.readFileSync(LOG_FILE, 'utf8') || '[]';
        arr = JSON.parse(raw);
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, count: arr.length, items: arr }));
    } catch (err) {
      console.error('Error reading logins:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, message: 'Unable to read logins' }));
    }
    return;
  }

  // POST /api/chat
  if (req.method === 'POST' && req.url === '/api/chat') {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      console.log('[CHAT] Chat request received');
      let reply = '';
      
      try {
        const data = JSON.parse(body || '{}');
        const userMsg = (data.message || '').trim();
        const context = data.context || '';
        
        if (!userMsg) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true, reply: 'Please enter a question.' }));
          return;
        }

        console.log('[CHAT] User message:', userMsg.substring(0, 50) + '...');
        
        // Try Gemini API first (primary)
        const geminiKey = process.env.GOOGLE_GEMINI_API_KEY;
        if (geminiKey && geminiKey !== 'YOUR_API_KEY_HERE') {
          try {
            console.log('[CHAT] Trying Gemini API...');
            const systemPrompt = 'You are a helpful health and wellness assistant. Provide clear, accurate, and concise health information. Be friendly and supportive.';
            const userPrompt = context ? `Context:\n${context}\n\nQuestion: ${userMsg}` : userMsg;
            
            const payload = {
              contents: [
                {
                  parts: [
                    { text: userPrompt }
                  ]
                }
              ],
              systemInstruction: {
                parts: [
                  { text: systemPrompt }
                ]
              }
            };

            const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GOOGLE_GEMINI_API_KEY}`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(payload)
            });

            if (resp.ok) {
              const j = await resp.json();
              const reply = j.candidates?.[0]?.content?.parts?.[0]?.text || 'No response from Gemini.';
              console.log('[CHAT] Gemini API success');
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ ok: true, reply }));
              return;
            } else {
              console.error('[CHAT] Gemini API error:', await resp.text());
            }
          } catch (err) {
            console.error('[CHAT] Gemini API error:', err.message);
          }
        }

        // Try ChatGPT API as fallback
        if (process.env.OPENAI_API_KEY) {
          try {
            console.log('[CHAT] Trying ChatGPT API...');
            const payload = {
              model: 'gpt-3.5-turbo',
              messages: [
                { role: 'system', content: 'You are a helpful health assistant. Answer concisely and clearly.' },
                { role: 'user', content: context ? `Context:\n${context}\n\nQuestion: ${userMsg}` : userMsg }
              ],
              max_tokens: 500,
              temperature: 0.7
            };

            const resp = await fetch('https://api.openai.com/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + process.env.OPENAI_API_KEY
              },
              body: JSON.stringify(payload)
            });

            if (resp.ok) {
              const j = await resp.json();
              const reply = j.choices?.[0]?.message?.content || 'No response from ChatGPT.';
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ ok: true, reply }));
              return;
            }
          } catch (err) {
            console.error('[CHAT] ChatGPT API error:', err.message);
          }
        }

        // Fallback to local knowledge base
        console.log('[CHAT] Using local knowledge base...');
        const msg = userMsg.toLowerCase();
        
        if (msg.includes('mental') || msg.includes('depression') || msg.includes('anxiety') || msg.includes('stress')) {
          reply = 'Mental health is important. Anxiety and depression are treatable. Steps: (1) Talk to a counselor, (2) Exercise regularly, (3) Get good sleep, (4) Try mindfulness, (5) Seek professional help if needed. Remember: you are not alone and help is available.';
        } else if (msg.includes('nutrition') || msg.includes('diet') || msg.includes('food') || msg.includes('eat')) {
          reply = 'Good nutrition includes: (1) Proteins for growth, (2) Whole grains for energy, (3) Fruits and vegetables for vitamins, (4) Healthy fats, (5) Limited sugar and salt. Drink 8-10 glasses of water daily. Aim for balanced, varied meals.';
        } else if (msg.includes('exercise') || msg.includes('fitness') || msg.includes('workout') || msg.includes('activity')) {
          reply = 'Exercise is great! Benefits: better heart health, weight management, mental clarity, good sleep. Recommended: 150 minutes moderate activity per week. Try walking, swimming, yoga, or cycling. Start slow - 10-15 minutes daily.';
        } else if (msg.includes('sleep') || msg.includes('insomnia') || msg.includes('tired') || msg.includes('rest')) {
          reply = 'Good sleep habits: (1) 7-9 hours nightly, (2) Same sleep/wake time daily, (3) Dark, cool room, (4) No screens 30 min before bed, (5) Avoid caffeine after 3 PM, (6) Relaxation techniques. See doctor if sleep problems persist.';
        } else if (msg.includes('first aid') || msg.includes('emergency') || msg.includes('bleed') || msg.includes('burn') || msg.includes('choking')) {
          reply = 'First aid basics: (1) For bleeding: apply direct pressure, elevate limb, (2) For burns: cool with water immediately, cover with clean cloth, (3) For choking: perform abdominal thrusts, (4) CPR: 30 compressions, 2 breaths, (5) Always call emergency services for severe cases.';
        } else if (msg.includes('heart') || msg.includes('cardiac') || msg.includes('blood pressure')) {
          reply = 'Heart health: (1) Maintain healthy weight, (2) Reduce salt intake, (3) Exercise regularly, (4) Eat heart-healthy foods, (5) Manage stress, (6) Quit smoking. Normal BP: <120/80. High BP increases heart disease risk.';
        } else if (msg.includes('diabetes') || msg.includes('blood sugar') || msg.includes('glucose')) {
          reply = 'Diabetes management: (1) Type 1: insulin therapy needed, (2) Type 2: diet, exercise, medications, (3) Check blood sugar regularly, (4) Healthy eating plan, (5) Physical activity, (6) Weight management. Good control prevents complications.';
        } else if (msg.includes('weight') || msg.includes('obese') || msg.includes('overweight') || msg.includes('lose')) {
          reply = 'Weight management: (1) Balanced diet with portions, (2) Regular exercise (cardio + strength), (3) Drink water instead of sugary drinks, (4) Eat slowly and mindfully, (5) Sleep well, (6) Manage stress. Healthy weight loss: 1-2 pounds per week.';
        } else if (msg.includes('skin') || msg.includes('acne') || msg.includes('dermatology')) {
          reply = 'Skin health: (1) Cleanse twice daily, (2) Moisturize, (3) Use sunscreen SPF 30+, (4) Eat fruits and vegetables, (5) Stay hydrated, (6) Reduce stress. For acne: don\'t squeeze, use salicylic acid or benzoyl peroxide. See dermatologist for persistent issues.';
        } else if (msg.includes('immunity') || msg.includes('immune') || msg.includes('cold') || msg.includes('flu') || msg.includes('virus')) {
          reply = 'Boost immunity: (1) Adequate sleep (7-9 hours), (2) Regular exercise, (3) Fruits and vegetables (vitamin C), (4) Whole grains, (5) Manage stress, (6) Good hygiene (handwashing, cover cough), (7) Limited alcohol. Rest and fluids help fight infections.';
        } else if (msg.includes('headache') || msg.includes('migraine') || msg.includes('pain')) {
          reply = 'Headache management: (1) Identify triggers (stress, food, sleep), (2) Rest in quiet, dark room, (3) Apply warm/cold compress, (4) Stay hydrated, (5) Pain relievers (ibuprofen, acetaminophen). See doctor if severe, frequent, or sudden. Migraines may need specialist treatment.';
        } else if (msg.includes('pregnancy') || msg.includes('pregnant') || msg.includes('prenatal')) {
          reply = 'Pregnancy care: (1) Regular prenatal checkups, (2) Prenatal vitamins (folic acid), (3) Balanced nutrition, (4) Stay active, (5) Avoid smoking/alcohol, (6) Manage stress, (7) Prepare for delivery. Important: regular blood tests, ultrasounds, monitor blood pressure.';
        } else if (msg.includes('baby') || msg.includes('infant') || msg.includes('child') || msg.includes('children') || msg.includes('kid')) {
          reply = 'Child health: (1) Vaccinations on schedule, (2) Balanced nutrition, (3) Regular checkups, (4) Physical activity and play, (5) Good sleep habits, (6) Dental care, (7) Safety measures. Monitor development milestones and growth.';
        } else if (msg.includes('elder') || msg.includes('elderly') || msg.includes('aging') || msg.includes('senior')) {
          reply = 'Elderly health: (1) Regular medical checkups, (2) Bone density and balance exercises, (3) Social engagement, (4) Cognitive activities, (5) Fall prevention, (6) Medication management, (7) Nutrition with calcium and vitamin D. Common: arthritis, hypertension, memory issues.';
        } else if (msg.includes('medicine') || msg.includes('drug') || msg.includes('medication') || msg.includes('treatment')) {
          reply = 'Medicine information: (1) Take as prescribed, (2) Know side effects, (3) Store properly, (4) Don\'t mix without doctor approval, (5) Report adverse effects, (6) Regular dosing, (7) Finish full course. Always consult doctor before starting or stopping any medication.';
        } else if (msg.includes('doctor') || msg.includes('hospital') || msg.includes('clinic') || msg.includes('health care')) {
          reply = 'Healthcare access: (1) Regular checkups even when healthy, (2) Keep records, (3) Ask questions, (4) Follow treatment plans, (5) Communicate symptoms clearly, (6) Report side effects, (7) Emergency: call 911 or go to ER. Find local healthcare providers and clinics.';
        } else if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey') || msg.includes('greet')) {
          reply = 'Hello! I\'m your health assistant. I can help with: Nutrition, Exercise, Sleep, Mental Health, First Aid, Heart Health, Diabetes, Weight Management, Immunity, Headaches, Pregnancy, Child Health, Elderly Care, Medicines, Healthcare, and more. What would you like to know?';
        } else if (msg.includes('thank') || msg.includes('thanks')) {
          reply = 'You\'re welcome! Feel free to ask any health-related questions anytime. Stay healthy!';
        } else if (msg.includes('help') || msg.includes('what') || msg.includes('how')) {
          reply = 'I can help with health topics like: mental health, nutrition, exercise, sleep, first aid, heart health, diabetes, weight management, immunity, medications, pregnancy, child care, elderly care, and more. Ask me any health question!';
        } else {
          // Default fallback response
          reply = 'Great health question! I provide information on nutrition, exercise, mental health, first aid, sleep, immunity, weight management, pregnancy, child health, elderly care, and more. Your health and wellness is important. If you have a specific health concern, please consult with a healthcare professional. Ask me more health-related questions!';
        }
        
        console.log('[CHAT] Response generated:', reply.substring(0, 50) + '...');
      } catch (e) {
        console.error('[CHAT] Parse error:', e);
        reply = 'Sorry, there was an error processing your question. Please try again.';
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

server.listen(PORT, '127.0.0.1', () => {
  console.log(`\n[SERVER] Listening on http://localhost:${PORT}`);
  console.log(`[SERVER] CORS enabled for all origins`);
  console.log(`[SERVER] POST /api/login to submit login data\n`);
});

server.on('error', (err) => {
  console.error('[SERVER ERROR]', err);
  process.exit(1);
});
