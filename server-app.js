const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const LOG_FILE = path.join(__dirname, 'logins.json');

// Load .env
const envFile = path.join(__dirname, '.env');
let apiKey = '';
if (fs.existsSync(envFile)) {
  try {
    const content = fs.readFileSync(envFile, 'utf8');
    const lines = content.split('\n');
    for (const line of lines) {
      if (line.startsWith('GOOGLE_GEMINI_API_KEY=')) {
        apiKey = line.split('=')[1].trim();
        break;
      }
    }
  } catch (e) {
    console.error('Error reading .env:', e.message);
  }
}

// Location-based doctor data
const doctorsByLocation = {
  'jaipur': {
    city: 'Jaipur',
    doctors: [
      { name: 'AIIMS Jaipur', type: 'Multi-specialty Hospital', phone: '0141-2217801', link: 'https://jaipur.aiims.edu.in/', address: 'Jagatpura, Jaipur' },
      { name: 'Fortis Jaipur', type: 'Hospital', phone: '0141-3960000', link: 'https://www.fortishealthcare.com/jaipur', address: 'Raja Park, Jaipur' },
      { name: 'Max Healthcare Jaipur', type: 'Hospital', phone: '0141-2222222', link: 'https://www.maxhealthcare.in/', address: 'Jawahar Lal Nehru Marg, Jaipur' },
      { name: 'Rukmani Birla Hospital', type: 'Hospital', phone: '0141-3975555', link: 'https://www.rukmanibirla.org/', address: 'Mahesh Nagar, Jaipur' },
      { name: 'Manipal Hospital', type: 'Hospital', phone: '0141-4042222', link: 'https://www.manipalhospitals.com/', address: 'Govind Marg, Jaipur' }
    ]
  },
  'delhi': {
    city: 'Delhi',
    doctors: [
      { name: 'AIIMS Delhi', type: 'Multi-specialty Hospital', phone: '011-2659-3500', link: 'https://www.aiimsdelhi.edu.in/', address: 'Ansari Nagar, Delhi' },
      { name: 'Max Healthcare Delhi', type: 'Hospital', phone: '011-4141-4141', link: 'https://www.maxhealthcare.in/', address: 'Saket, Delhi' },
      { name: 'Fortis Healthcare Delhi', type: 'Hospital', phone: '011-4137-7777', link: 'https://www.fortishealthcare.com/', address: 'Vasant Kunj, Delhi' },
      { name: 'Apollo Hospital Delhi', type: 'Hospital', phone: '011-2819-1111', link: 'https://www.apollohospitals.com/', address: 'Sarita Vihar, Delhi' },
      { name: 'Manipal Hospital Delhi', type: 'Hospital', phone: '011-4682-9191', link: 'https://www.manipalhospitals.com/', address: 'Dwarka, Delhi' }
    ]
  },
  'mumbai': {
    city: 'Mumbai',
    doctors: [
      { name: 'Lilavati Hospital', type: 'Multi-specialty Hospital', phone: '022-6762-0600', link: 'https://www.lilavatiindia.com/', address: 'Bandra, Mumbai' },
      { name: 'Max Healthcare Mumbai', type: 'Hospital', phone: '022-4141-4141', link: 'https://www.maxhealthcare.in/', address: 'Thane, Mumbai' },
      { name: 'Apollo Hospitals Mumbai', type: 'Hospital', phone: '022-6763-7777', link: 'https://www.apollohospitals.com/', address: 'Navi Mumbai' },
      { name: 'Hinduja Hospital', type: 'Hospital', phone: '022-6604-2000', link: 'https://www.hindujahospital.com/', address: 'Mahim, Mumbai' },
      { name: 'Kokilaben Hospital', type: 'Hospital', phone: '022-6622-3000', link: 'https://www.kokilaben.com/', address: 'Andheri, Mumbai' }
    ]
  },
  'bangalore': {
    city: 'Bangalore',
    doctors: [
      { name: 'Apollo Hospitals Bangalore', type: 'Hospital', phone: '080-4091-9191', link: 'https://www.apollohospitals.com/', address: 'Jayanagar, Bangalore' },
      { name: 'Fortis Hospital Bangalore', type: 'Hospital', phone: '080-4243-0200', link: 'https://www.fortishealthcare.com/', address: 'Bannerghatta, Bangalore' },
      { name: 'Max Healthcare Bangalore', type: 'Hospital', phone: '080-2690-0000', link: 'https://www.maxhealthcare.in/', address: 'Whitefield, Bangalore' },
      { name: 'Manipal Hospital Bangalore', type: 'Hospital', phone: '080-3999-9999', link: 'https://www.manipalhospitals.com/', address: 'Old Airport Road, Bangalore' },
      { name: 'St Johns Hospital', type: 'Hospital', phone: '080-2444-5555', link: 'https://www.stjohnsmedicalcollege.org/', address: 'Sarjapur Road, Bangalore' }
    ]
  },
  'hyderabad': {
    city: 'Hyderabad',
    doctors: [
      { name: 'CARE Hospitals Hyderabad', type: 'Hospital', phone: '040-6688-8888', link: 'https://www.carehospitals.com/', address: 'Banjara Hills, Hyderabad' },
      { name: 'Apollo Hospitals Hyderabad', type: 'Hospital', phone: '040-2355-1111', link: 'https://www.apollohospitals.com/', address: 'Jubilee Hills, Hyderabad' },
      { name: 'Fortis Hospital Hyderabad', type: 'Hospital', phone: '040-6798-0000', link: 'https://www.fortishealthcare.com/', address: 'Madhapur, Hyderabad' },
      { name: 'Max Healthcare Hyderabad', type: 'Hospital', phone: '040-3333-4444', link: 'https://www.maxhealthcare.in/', address: 'Madhapur, Hyderabad' },
      { name: 'Yashoda Hospitals', type: 'Hospital', phone: '040-4499-9999', link: 'https://www.yashodahospitals.com/', address: 'Hitec City, Hyderabad' }
    ]
  }
};

function getDoctorsByCity(city) {
  const cityKey = city.toLowerCase().trim();
  return doctorsByLocation[cityKey] || null;
}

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

  // Root route
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Health E-Learning backend running');
    return;
  }

  // Get doctors by city
  if (req.method === 'POST' && req.url === '/api/doctors') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        const data = JSON.parse(body || '{}');
        const city = (data.city || '').trim();
        
        if (!city) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, message: 'City not provided' }));
          return;
        }

        const doctors = getDoctorsByCity(city);
        if (doctors) {
          console.log(`[DOCTORS] Found doctors for ${doctors.city}`);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true, data: doctors }));
        } else {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, message: `Doctors not found for ${city}. Available cities: Jaipur, Delhi, Mumbai, Bangalore, Hyderabad` }));
        }
      } catch (e) {
        console.error('[DOCTORS] Error:', e.message);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, message: 'Error fetching doctors' }));
      }
    });
    return;
  }

  // Chat route
  if (req.method === 'POST' && req.url === '/api/chat') {
    let body = '';
    
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', async () => {
      try {
        const data = JSON.parse(body || '{}');
        const msg = (data.message || '').toLowerCase().trim();
        const userCity = (data.city || 'Jaipur').trim();
        let reply = '';
        let suggestions = [];
        let doctorLinks = null;

        console.log('[CHAT] User asked:', msg.substring(0, 50), 'from', userCity);

        // Check if user is asking for doctors
        const needsDoctors = msg.includes('doctor') || msg.includes('hospital') || msg.includes('clinic') || msg.includes('treatment') || msg.includes('appointment');
        if (needsDoctors) {
          doctorLinks = getDoctorsByCity(userCity);
        }

        if (!msg) {
          reply = 'Please enter a question.';
          suggestions = ['What is mental health?', 'Benefits of exercise?', 'Nutrition tips?', 'How to sleep better?'];
        } else if (msg.includes('mental') || msg.includes('depression') || msg.includes('anxiety') || msg.includes('stress') || msg.includes('mood')) {
          reply = 'Mental health is a crucial part of overall well-being, just as important as physical health. Mental health includes our emotional, psychological, and social well-being. It affects how we think, feel, and act.\n\nCommon mental health issues include:\n• Anxiety Disorders: Excessive worry and fear\n• Depression: Persistent sadness and loss of interest\n• Stress: Response to pressure or challenges\n• PTSD: Trauma-related disorder\n\nHow to maintain mental health:\n1. Talk to someone (counselor, therapist, or trusted person)\n2. Exercise regularly (30 mins daily)\n3. Get quality sleep (7-9 hours)\n4. Practice mindfulness and meditation\n5. Maintain healthy relationships\n6. Limit stress with relaxation techniques\n7. Seek professional help when needed\n\nRemember: You are not alone. Help is available and mental health conditions are treatable with proper support.';
          suggestions = ['What causes anxiety?', 'Depression treatment options?', 'Stress relief techniques?', 'Meditation for mental health?', 'Find counselor in ' + userCity + '?'];
        } else if (msg.includes('exercise') || msg.includes('fitness') || msg.includes('workout') || msg.includes('gym') || msg.includes('running')) {
          reply = 'Exercise is one of the most important habits for a healthy life. Regular physical activity provides numerous benefits for both physical and mental health.\n\nBenefits of Exercise:\n• Cardiovascular Health: Strengthens heart and improves blood circulation\n• Weight Management: Burns calories and builds muscle\n• Mental Health: Reduces stress, anxiety, and depression\n• Better Sleep: Helps you sleep deeper and longer\n• Energy Levels: Increases overall energy and stamina\n• Disease Prevention: Reduces risk of diabetes, heart disease, and cancer\n• Brain Health: Improves memory and cognitive function\n\nRecommended Exercise:\n• 150 minutes of moderate activity per week (30 mins, 5 days)\n• OR 75 minutes of vigorous activity per week\n• Strength training 2-3 times per week\n\nBest Exercises:\n• Walking or jogging\n• Swimming\n• Cycling\n• Yoga\n• Weight training\n• Team sports\n\nStart slow with 10-15 minutes daily and gradually increase. Consistency is more important than intensity!';
          suggestions = ['Best home exercises?', 'Yoga for beginners?', 'How to start jogging?', 'Weight training guide?', 'Exercise during pregnancy?'];
        } else if (msg.includes('nutrition') || msg.includes('diet') || msg.includes('food') || msg.includes('eat')) {
          reply = 'Good nutrition is the foundation of health. What you eat directly impacts your energy, mood, and long-term health.\n\nMajor Nutrients Your Body Needs:\n• Proteins: Build and repair muscles and tissues (meat, fish, eggs, legumes, nuts)\n• Carbohydrates: Provide energy (whole grains, vegetables, fruits)\n• Fats: Support brain and hormone function (olive oil, nuts, avocados, fish)\n• Vitamins: Support immunity and various body functions (colorful vegetables and fruits)\n• Minerals: Build bones and support body functions (calcium, iron, potassium)\n• Fiber: Aids digestion and prevents diseases (whole grains, vegetables, fruits)\n\nHealthy Eating Guidelines:\n1. Eat balanced meals with protein, carbs, and healthy fats\n2. Include 5+ servings of fruits and vegetables daily\n3. Choose whole grains over refined grains\n4. Limit sugar, salt, and processed foods\n5. Stay hydrated: Drink 8-10 glasses of water daily\n6. Control portion sizes\n7. Eat slowly and mindfully\n\nFoods to Include:\n• Leafy greens, berries, nuts, whole grains, lean proteins, olive oil\n\nFoods to Limit:\n• Sugary drinks, processed snacks, fried foods, excess salt';
          suggestions = ['Best foods for heart?', 'Weight loss diet plan?', 'Vegetarian protein sources?', 'Foods to avoid?', 'Healthy breakfast ideas?'];
        } else if (msg.includes('sleep') || msg.includes('insomnia') || msg.includes('rest')) {
          reply = 'Quality sleep is essential for physical and mental health. During sleep, your body repairs itself, consolidates memories, and regulates hormones.\n\nImportance of Sleep:\n• Physical Recovery: Body repairs tissues and builds muscles\n• Brain Function: Consolidates learning and memories\n• Immune System: Fights infections and disease\n• Emotional Regulation: Helps manage stress and emotions\n• Metabolism: Regulates hunger and weight\n• Hormone Balance: Controls cortisol, growth hormone, and others\n\nRecommended Sleep:\n• Adults: 7-9 hours per night\n• Teenagers: 8-10 hours\n• Children: 9-12 hours\n\nTips for Better Sleep:\n1. Set consistent sleep and wake times (even weekends)\n2. Create a dark, cool, quiet bedroom (65-68°F ideal)\n3. Avoid screens 30 minutes before bed\n4. Limit caffeine after 3 PM\n5. Exercise daily, but not close to bedtime\n6. Relax before bed (meditation, reading, warm bath)\n7. Avoid large meals before sleep\n8. Limit alcohol and nicotine\n\nIf you have persistent insomnia, consult a sleep specialist.';
          suggestions = ['Sleep meditation techniques?', 'Dealing with insomnia?', 'Best sleep positions?', 'How caffeine affects sleep?', 'Sleep schedule tips?'];
        } else if (msg.includes('heart') || msg.includes('cardiac') || msg.includes('blood pressure')) {
          reply = 'Heart health is vital for longevity and quality of life. Your heart pumps oxygen-rich blood throughout your body every day.\n\nHeart Health Facts:\n• Normal Blood Pressure: Less than 120/80 mmHg\n• High BP: 130/80 mmHg or higher (increases heart disease risk)\n• Resting Heart Rate: 60-100 bpm is normal\n\nRisks to Heart Health:\n• High blood pressure\n• High cholesterol\n• Smoking\n• Obesity\n• Sedentary lifestyle\n• Uncontrolled diabetes\n• Chronic stress\n\nHow to Maintain Heart Health:\n1. Exercise regularly (150 mins moderate activity/week)\n2. Eat heart-healthy foods (salmon, nuts, olive oil, vegetables)\n3. Limit salt intake (less than 2,300mg daily)\n4. Maintain healthy weight\n5. Manage stress through meditation or yoga\n6. Get quality sleep\n7. Quit smoking and limit alcohol\n8. Monitor blood pressure regularly\n9. Get regular health checkups\n\nWarning signs: Chest pain, shortness of breath, dizziness - seek emergency help!';
          suggestions = ['How to lower blood pressure?', 'Cholesterol management?', 'Heart attack symptoms?', 'Cardiac rehabilitation?', 'Find cardiologist in ' + userCity + '?'];
        } else if (msg.includes('weight') || msg.includes('obesity') || msg.includes('lose') || msg.includes('diet')) {
          reply = 'Weight management is about maintaining a healthy lifestyle balance.\n\nFactors Affecting Weight:\n• Calorie intake vs. expenditure\n• Metabolism and genetics\n• Physical activity levels\n• Stress and sleep quality\n• Hormonal balance\n• Food choices and habits\n\nHealthy Weight Loss:\n• Lose 1-2 pounds per week (safe rate)\n• Focus on sustainable changes\n• Not quick fixes or extreme diets\n\nEffective Strategies:\n1. Balanced diet (whole foods, portion control)\n2. Regular exercise (cardio + strength training)\n3. Drink water instead of sugary drinks\n4. Eat slowly and mindfully\n5. Get quality sleep (7-9 hours)\n6. Manage stress\n7. Track progress (not just weight)\n\nRemember: Health is more important than appearance!';
          suggestions = ['Healthy diet plans?', 'Best exercises for weight loss?', 'How to avoid junk food?', 'Metabolism boosters?', 'Nutrition consultation?'];
        } else if (msg.includes('diabetes') || msg.includes('blood sugar') || msg.includes('glucose')) {
          reply = 'Diabetes is a chronic condition affecting blood sugar regulation.\n\nTypes of Diabetes:\n• Type 1: Autoimmune, insulin-dependent\n• Type 2: Most common, lifestyle-related\n• Gestational: During pregnancy\n• Prediabetes: High risk of developing Type 2\n\nManagement Strategies:\n1. Monitor blood sugar regularly\n2. Healthy eating plan\n3. Regular physical activity\n4. Weight management\n5. Medications as prescribed\n6. Stress management\n7. Regular checkups with doctor\n\nComplications to Prevent:\n• Heart disease\n• Kidney disease\n• Eye problems\n• Nerve damage\n• Infections\n\nGood Control Prevents Complications!';
          suggestions = ['Type 1 diabetes management?', 'Foods for diabetics?', 'Insulin therapy?', 'Prediabetes treatment?', 'Find endocrinologist?'];
        } else if (msg.includes('immunity') || msg.includes('immune') || msg.includes('cold') || msg.includes('flu') || msg.includes('virus')) {
          reply = 'A strong immune system protects against infections and diseases.\n\nHow Immunity Works:\n• White blood cells detect pathogens\n• Antibodies neutralize harmful substances\n• Inflammation fights infection\n• Memory cells prevent future infections\n\nFactors Strengthening Immunity:\n1. Adequate sleep (7-9 hours)\n2. Regular exercise (150 mins/week)\n3. Fruits and vegetables (vitamin C, antioxidants)\n4. Whole grains and lean proteins\n5. Healthy fats (omega-3s)\n6. Manage stress\n7. Good hygiene (handwashing, sanitizing)\n8. Limited alcohol and no smoking\n\nCommon Immune Challenges:\n• Cold and flu\n• Infections\n• Allergies\n• Autoimmune diseases\n\nWhen to See Doctor: Prolonged fever, persistent symptoms';
          suggestions = ['Vitamin C rich foods?', 'How to prevent cold?', 'Flu vaccination?', 'Natural immunity boosters?', 'When to see doctor?'];
        } else {
          reply = 'Great health question! I provide comprehensive information on numerous health topics including:\n\n• Mental Health (anxiety, depression, stress management)\n• Exercise & Fitness (workout routines, benefits, types)\n• Nutrition & Diet (healthy eating, food groups, weight management)\n• Sleep & Rest (sleep hygiene, insomnia, sleep disorders)\n• Heart Health (blood pressure, cardiovascular exercise, prevention)\n• Weight Management (healthy weight loss, nutrition tips)\n• Diabetes & Blood Sugar (management, prevention, treatment)\n• Immunity & Infections (boosting immune system, cold and flu prevention)\n• And much more!\n\nFor specific health concerns, please consult with a licensed healthcare professional.';
          suggestions = ['Mental health tips?', 'Best exercises?', 'Healthy diet plan?', 'Sleep better tonight?', 'Weight management help?'];
        }

        console.log('[CHAT] Response sent:', reply.substring(0, 50) + '...');
        const response = { ok: true, reply, suggestions };
        
        // Add doctor links if available
        if (doctorLinks) {
          response.doctors = doctorLinks;
        }
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(response));
      } catch (e) {
        console.error('[CHAT] Error:', e.message);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, reply: 'I can help with health questions. Please ask me something specific.' }));
      }
    });
    return;
  }

  // 404
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
  } catch (err) {
    console.error('[REQUEST ERROR]', err.message);
    try {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: 'Server error - please try again' }));
    } catch (e) {
      console.error('[RESPONSE ERROR]', e.message);
    }
  }
});

// Graceful error handling
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[SERVER ERROR] Port ${PORT} is already in use. Retrying in 3 seconds...`);
    setTimeout(() => {
      server.close();
      server.listen(PORT);
    }, 3000);
  } else {
    console.error('[SERVER ERROR]', err.message);
    setTimeout(() => {
      console.log('[SERVER] Attempting to restart...');
      server.close();
      server.listen(PORT);
    }, 2000);
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('[CRITICAL] Uncaught Exception:', err.message);
  console.error('[CRITICAL] Stack:', err.stack);
  // Don't exit - just log and continue
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('[CRITICAL] Unhandled Rejection:', reason);
  // Don't exit - just log and continue
});

server.listen(PORT, () => {
  console.log(`[SERVER] ✓ Listening on http://localhost:${PORT}`);
  console.log(`[SERVER] ✓ CORS enabled`);
  console.log(`[SERVER] ✓ Ready for chat!`);
  console.log(`[SERVER] ✓ Auto-recovery enabled - server won't crash!\n`);
});

// Graceful shutdown handling
process.on('SIGINT', () => {
  console.log('\n[SERVER] Shutting down gracefully...');
  server.close(() => {
    console.log('[SERVER] Server closed');
    process.exit(0);
  });
  
  // Force close after 10 seconds
  setTimeout(() => {
    console.error('[SERVER] Force closing...');
    process.exit(1);
  }, 10000);
});
