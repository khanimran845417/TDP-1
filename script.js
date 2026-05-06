document.addEventListener('DOMContentLoaded', function() {
  console.log('script.js loaded');
  // Toggle: when false, frontend will not send login data to backend (demo/private mode)
  const SEND_LOGIN_TO_BACKEND = false;
  
  // Dark Mode Toggle
  const darkModeToggle = document.getElementById('darkModeToggle');
  if(darkModeToggle){
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if(isDarkMode) {
      document.body.classList.add('dark-mode');
      darkModeToggle.textContent = '☀️';
    }
    darkModeToggle.addEventListener('click', function() {
      document.body.classList.toggle('dark-mode');
      const isDark = document.body.classList.contains('dark-mode');
      localStorage.setItem('darkMode', isDark);
      darkModeToggle.textContent = isDark ? '☀️' : '🌙';
    });
  }
  
  // Simple front-end authentication flag stored in sessionStorage
  function isAuthenticated(){
    return sessionStorage.getItem('isLoggedIn') === '1';
  }

  function setAuthenticated(value){
    if(value) sessionStorage.setItem('isLoggedIn','1');
    else sessionStorage.removeItem('isLoggedIn');
    updateNav();
  }

  function updateNav(){
    const coursesLink = document.getElementById('navCourses');
    const loginLink = document.getElementById('navLogin');
    const registerLink = document.getElementById('navRegister');
    const chatLink = document.getElementById('navChat');
    const logoutLink = document.getElementById('navLogout');
    const mentalHealthLink = document.getElementById('navMentalHealth');
    if(isAuthenticated()){
      if(coursesLink) coursesLink.style.display = '';
      if(chatLink) chatLink.style.display = '';
      if(mentalHealthLink) mentalHealthLink.style.display = '';
      if(loginLink) loginLink.style.display = 'none';
      if(registerLink) registerLink.style.display = 'none';
      if(logoutLink) logoutLink.style.display = '';
    }else{
      if(coursesLink) coursesLink.style.display = 'none';
      if(chatLink) chatLink.style.display = 'none';
      if(mentalHealthLink) mentalHealthLink.style.display = 'none';
      if(loginLink) loginLink.style.display = '';
      if(registerLink) registerLink.style.display = '';
      if(logoutLink) logoutLink.style.display = 'none';
    }
  }

  // Simple SPA router using hash
  const views = document.querySelectorAll('.view');
  function hideAll(){ views.forEach(v=>v.style.display='none'); }

  function parseHash(h){
    if(!h) return {route:'home', params:{}};
    const noHash = h.replace(/^#/,'');
    const [path, query] = noHash.split('?');
    const params = {};
    if(query) new URLSearchParams(query).forEach((v,k)=>params[k]=v);
    return {route: path||'home', params};
  }

  function showRoute(route, params){
    hideAll();
    const el = document.getElementById(route) || document.getElementById('home');
    el.style.display = '';
    if(route === 'quiz') renderQuiz(params.course || 'general');
  }

  function router(){
    const {route, params} = parseHash(location.hash);
    // Protect certain routes
    const protectedRoutes = ['courses','quiz','chat'];
    if(protectedRoutes.includes(route) && !isAuthenticated()){
      alert('Please login to access this page');
      location.hash = '#login';
      return;
    }
    showRoute(route, params);
    document.title = 'Health E-Learning - ' + (route.charAt(0).toUpperCase()+route.slice(1));
  }

  window.addEventListener('hashchange', router);
  router();

  // Homepage Search Bar Functionality (Google-like)
  const homeSearch = document.getElementById('homeSearch');
  const searchResults = document.getElementById('searchResults');
  const searchResultsContent = document.getElementById('searchResultsContent');
  const closeSearch = document.querySelector('.close-search');
  const searchClose = document.querySelector('.search-close');
  const searchIcon = document.querySelector('.search-icon');
  const voiceBtn = document.getElementById('voiceBtn');

  // Web Speech API Setup
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let isListening = false;

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      if (voiceBtn) {
        voiceBtn.classList.add('listening');
        voiceBtn.title = 'Listening... (speak now)';
      }
      homeSearch.placeholder = 'Listening...';
      console.log('Voice recognition started');
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }
      
      // Show interim results as user speaks
      if (interimTranscript) {
        homeSearch.value = finalTranscript + interimTranscript;
      }
      
      // When speech is final, update and search
      if (finalTranscript) {
        homeSearch.value = finalTranscript.trim();
      }
    };

    recognition.onend = () => {
      isListening = false;
      if (voiceBtn) {
        voiceBtn.classList.remove('listening');
        voiceBtn.title = 'Voice search';
      }
      homeSearch.placeholder = 'Search courses, tips, or ask a question...';
      
      // Auto-search when speech ends
      setTimeout(() => {
        if (homeSearch.value.trim()) {
          console.log('Auto-searching:', homeSearch.value);
          searchEnter();
        }
      }, 500);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      if (voiceBtn) {
        voiceBtn.classList.remove('listening');
        voiceBtn.textContent = '🎤';
        voiceBtn.title = 'Click to speak';
      }
      
      let errorMsg = 'Microphone access denied or not available';
      
      if (event.error === 'no-speech') {
        errorMsg = 'No speech detected. Please try again.';
      } else if (event.error === 'audio-capture') {
        errorMsg = 'No microphone found. Please check your device.';
      } else if (event.error === 'not-allowed') {
        errorMsg = 'Microphone permission denied. Please enable it in browser settings.';
      } else if (event.error === 'network') {
        errorMsg = 'Network error. Please check your internet connection.';
      }
      
      console.log('Error type:', event.error);
      alert(errorMsg);
    };
  } else {
    console.warn('Speech Recognition not supported');
  }

  function showSearchResults(question) {
    if (!question.trim()) return;
    
    searchResults.style.display = 'flex';
    searchResultsContent.innerHTML = '<div class="search-loading"><div class="search-spinner"></div><p>Searching...</p></div>';
    
    // Fetch answer from chat API
    fetch('http://localhost:3002/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: question, city: 'Jaipur' })
    })
    .then(res => res.json())
    .then(data => {
      let html = '';
      
      if (data.ok && data.reply) {
        html += `<div class="search-result-item">
          <h3>💡 Answer</h3>
          <p>${data.reply}</p>
        </div>`;
      }
      
      if (data.suggestions && data.suggestions.length > 0) {
        html += '<div class="search-result-item"><h3>💭 Related Questions</h3>';
        data.suggestions.forEach(sugg => {
          html += `<button style="display:block;width:100%;text-align:left;padding:8px;margin:5px 0;background:#f0f0f0;border:1px solid #ddd;border-radius:4px;cursor:pointer;color:#333" onclick="document.getElementById('homeSearch').value='${sugg}';searchEnter()">${sugg}</button>`;
        });
        html += '</div>';
      }
      
      if (data.doctors) {
        html += `<div class="search-result-item"><h3>🏥 Nearby Hospitals</h3>`;
        data.doctors.doctors.forEach(doc => {
          html += `<div style="padding:10px;margin:8px 0;background:#fff;border:1px solid #ddd;border-radius:4px"><strong>${doc.name}</strong> - ${doc.type}<br><small>${doc.phone}</small></div>`;
        });
        html += '</div>';
      }
      
      searchResultsContent.innerHTML = html || '<p>No results found. Try another question.</p>';
    })
    .catch(err => {
      searchResultsContent.innerHTML = '<p style="color:red">Error fetching results. Please try again.</p>';
    });
  }

  function searchEnter() {
    const question = homeSearch.value.trim();
    showSearchResults(question);
  }

  if (homeSearch) {
    homeSearch.addEventListener('input', (e) => {
      if (e.target.value.trim()) {
        if (searchClose) searchClose.style.display = 'inline';
      } else {
        if (searchClose) searchClose.style.display = 'none';
      }
    });

    homeSearch.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        searchEnter();
      }
    });
  }

  if (searchIcon) {
    searchIcon.style.cursor = 'pointer';
    searchIcon.addEventListener('click', () => {
      const question = homeSearch.value.trim();
      if (question) {
        searchEnter();
      }
    });
  }

  if (voiceBtn) {
    voiceBtn.style.cursor = 'pointer';
    voiceBtn.addEventListener('click', async () => {
      if (!SpeechRecognition) {
        alert('Speech Recognition not supported in your browser. Please use Chrome, Edge, or Safari.');
        return;
      }
      
      if (isListening) {
        recognition.stop();
        return;
      }
      
      try {
        // Request microphone permission
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Stop the stream once we have permission
        stream.getTracks().forEach(track => track.stop());
        
        // Start voice recognition
        homeSearch.value = '';
        if (searchClose) searchClose.style.display = 'none';
        recognition.start();
        console.log('Voice recognition request sent');
      } catch (error) {
        console.error('Microphone permission error:', error);
        
        if (error.name === 'NotAllowedError') {
          alert('Microphone permission denied. Please enable it in browser settings and try again.');
        } else if (error.name === 'NotFoundError') {
          alert('No microphone found on your device.');
        } else if (error.name === 'NotReadableError') {
          alert('Microphone is in use by another application.');
        } else {
          alert('Microphone access error: ' + error.message);
        }
      }
    });
  }

  if (searchClose) {
    searchClose.addEventListener('click', () => {
      homeSearch.value = '';
      searchClose.style.display = 'none';
      homeSearch.focus();
    });
  }

  if (closeSearch) {
    closeSearch.addEventListener('click', () => {
      searchResults.style.display = 'none';
    });
  }

  // Close search modal when clicking outside
  if (searchResults) {
    searchResults.addEventListener('click', (e) => {
      if (e.target === searchResults) {
        searchResults.style.display = 'none';
      }
    });
  }

  // Course item click-to-expand
  const courseItems = document.querySelectorAll('.course-item');
  courseItems.forEach(item => {
    item.addEventListener('click', function(e) {
      if(e.target.closest('.btn')) return;
      const details = this.querySelector('.course-details');
      const icon = this.querySelector('.toggle-icon');
      const isVisible = details.style.display !== 'none';
      details.style.display = isVisible ? 'none' : '';
      icon.textContent = isVisible ? '▶' : '▼';
    });
  });

  // Register form handling
  const registerForm = document.getElementById('registerForm');
  if(registerForm){
    registerForm.addEventListener('submit', function(e){
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      if(name.length < 2) return alert('Please enter your name');
      if(!email.includes('@')) return alert('Please enter a valid email');
      if(password.length < 6) return alert('Password must be at least 6 characters');
      alert('Registered successfully (demo)');
      registerForm.reset();
      location.hash = '#login';
    });
  }

  // Login form handling (optionally send credentials to backend)
  const loginForm = document.getElementById('loginForm');
  if(loginForm){
    loginForm.addEventListener('submit', async function(e){
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      if(!email || !password) return alert('Enter email and password');
      if(!SEND_LOGIN_TO_BACKEND){
        // Demo/private mode: do not send credentials to backend
        setAuthenticated(true);
        alert('Login successful');
        loginForm.reset();
        location.hash = '#courses';
        return;
      }
      try{
        const res = await fetch('http://localhost:3000/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if(res.ok && data.ok){
          setAuthenticated(true);
          alert('Login successful');
          loginForm.reset();
          location.hash = '#courses';
        }else{
          alert('Login failed: ' + (data.message || 'Unknown server error'));
        }
      }catch(err){
        console.error('Fetch error:', err);
        alert('Failed to send login. Please try again later.');
      }
    });
  }

  // Logout link handling
  const logoutLink = document.getElementById('navLogout');
  if(logoutLink){
    logoutLink.addEventListener('click', function(e){
      e.preventDefault();
      setAuthenticated(false);
      alert('Logged out');
      location.hash = '#home';
    });
  }

  // Initialize nav state on load
  updateNav();

  // Chat UI logic
  const chatForm = document.getElementById('chatForm');
  const chatWindow = document.getElementById('chatWindow');
  const chatInput = document.getElementById('chatInput');

  function appendMessage(who, text){
    if(!chatWindow) return;
    const div = document.createElement('div');
    div.style.margin = '10px 0';
    div.style.padding = '10px';
    div.style.borderRadius = '6px';
    if(who === 'You') {
      div.style.backgroundColor = '#e3f2fd';
      div.style.marginLeft = '20px';
      div.style.borderLeft = '4px solid #2196F3';
    } else {
      div.style.backgroundColor = '#f5f5f5';
      div.style.marginRight = '20px';
      div.style.borderLeft = '4px solid #4CAF50';
    }
    div.innerHTML = '<strong>'+who+':</strong> <p style="margin:5px 0; white-space: pre-wrap; word-wrap: break-word;">'+text+'</p>';
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }

  function appendSuggestions(suggestions){
    if(!chatWindow || !suggestions || suggestions.length === 0) return;
    const div = document.createElement('div');
    div.style.margin = '10px 0';
    div.style.padding = '10px';
    div.innerHTML = '<strong>💡 Suggestions:</strong><br>';
    suggestions.forEach((suggestion, index) => {
      const btn = document.createElement('button');
      btn.textContent = suggestion;
      btn.style.display = 'inline-block';
      btn.style.marginRight = '8px';
      btn.style.marginTop = '5px';
      btn.style.padding = '8px 12px';
      btn.style.backgroundColor = '#2196F3';
      btn.style.color = 'white';
      btn.style.border = 'none';
      btn.style.borderRadius = '4px';
      btn.style.cursor = 'pointer';
      btn.style.fontSize = '13px';
      btn.onmouseover = () => btn.style.backgroundColor = '#1976D2';
      btn.onmouseout = () => btn.style.backgroundColor = '#2196F3';
      btn.onclick = () => {
        chatInput.value = suggestion;
        chatForm.dispatchEvent(new Event('submit'));
      };
      div.appendChild(btn);
      if(index < suggestions.length - 1) {
        div.appendChild(document.createElement('br'));
      }
    });
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }

  function appendDoctorLinks(doctors){
    if(!chatWindow || !doctors) return;
    const div = document.createElement('div');
    div.style.margin = '10px 0';
    div.style.padding = '12px';
    div.style.backgroundColor = '#fff3cd';
    div.style.borderLeft = '4px solid #ff9800';
    div.style.borderRadius = '6px';
    
    div.innerHTML = '<strong>🏥 Hospitals & Doctors in ' + doctors.city + ':</strong><br><br>';
    
    doctors.doctors.forEach(doctor => {
      const card = document.createElement('div');
      card.style.marginBottom = '10px';
      card.style.padding = '8px';
      card.style.backgroundColor = '#ffffff';
      card.style.borderRadius = '4px';
      card.style.border = '1px solid #ddd';
      
      const nameEl = document.createElement('strong');
      nameEl.textContent = doctor.name;
      nameEl.style.color = '#d32f2f';
      
      const typeEl = document.createElement('div');
      typeEl.textContent = '📋 ' + doctor.type;
      typeEl.style.fontSize = '12px';
      typeEl.style.color = '#666';
      
      const phoneEl = document.createElement('div');
      phoneEl.textContent = '☎️ ' + doctor.phone;
      phoneEl.style.fontSize = '12px';
      phoneEl.color = '#333';
      
      const addressEl = document.createElement('div');
      addressEl.textContent = '📍 ' + doctor.address;
      addressEl.style.fontSize = '12px';
      addressEl.style.color = '#666';
      
      const linkBtn = document.createElement('a');
      linkBtn.textContent = '🌐 Visit Website';
      linkBtn.href = doctor.link;
      linkBtn.target = '_blank';
      linkBtn.style.display = 'inline-block';
      linkBtn.style.marginTop = '5px';
      linkBtn.style.padding = '5px 10px';
      linkBtn.style.backgroundColor = '#4CAF50';
      linkBtn.style.color = 'white';
      linkBtn.style.textDecoration = 'none';
      linkBtn.style.borderRadius = '3px';
      linkBtn.style.fontSize = '12px';
      linkBtn.style.cursor = 'pointer';
      
      card.appendChild(nameEl);
      card.appendChild(document.createElement('br'));
      card.appendChild(typeEl);
      card.appendChild(phoneEl);
      card.appendChild(addressEl);
      card.appendChild(document.createElement('br'));
      card.appendChild(linkBtn);
      
      div.appendChild(card);
    });
    
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }

  if(chatForm){
    chatForm.addEventListener('submit', async function(e){
      e.preventDefault();
      const msg = chatInput.value.trim();
      const citySelect = document.getElementById('citySelect');
      const selectedCity = citySelect ? citySelect.value : 'Jaipur';
      
      if(!msg) return;
      appendMessage('You', msg);
      chatInput.value = '';
      // try backend chat first
      try{
        const res = await fetch('http://localhost:3002/api/chat', {
          method: 'POST', headers: {'Content-Type':'application/json'},
          body: JSON.stringify({ message: msg, city: selectedCity })
        });
        const data = await res.json();
        if(res.ok && data.ok){
          appendMessage('Assistant', data.reply);
          if(data.suggestions && data.suggestions.length > 0) {
            appendSuggestions(data.suggestions);
          }
          if(data.doctors) {
            appendDoctorLinks(data.doctors);
          }
        }else{
          appendMessage('Assistant', 'Sorry, no response available right now.');
        }
      }catch(err){
        // fallback simple local reply
        let fallback = "I couldn't reach the assistant server — try again later. Please try again.";
        if(/hello|hi|hey/.test(msg.toLowerCase())) fallback = 'Hello! How can I help you?';
        appendMessage('Assistant', fallback);
      }
    });
  }

  // Quiz rendering
  const quizEl = document.getElementById('quiz');
  function renderQuiz(course){
    if(!quizEl) return;
    const title = document.getElementById('courseTitle');
    if(title) title.textContent = (course === 'nutrition') ? 'Nutrition Basics Quiz' : (course === 'firstaid') ? 'First Aid Quiz' : (course === 'mentalhealth') ? 'Mental Health Quiz' : 'Course Quiz';

    const bank = {
      nutrition: [
        { q: 'Which is a source of animal protein?', choices: ['Apple', 'Chicken', 'Bread'], a: 1 },
        { q: 'Which vitamin is abundant in citrus fruits?', choices: ['Vitamin C', 'Vitamin K', 'Vitamin B12'], a: 0 },
        { q: 'Which nutrient helps build and repair tissues?', choices: ['Carbohydrates', 'Proteins', 'Fats'], a: 1 },
        { q: 'Good sources of fiber include:', choices: ['Whole grains', 'Soda', 'Candy'], a: 0 },
        { q: 'Healthy fats are found in:', choices: ['Avocado', 'French fries', 'Soda'], a: 0 },
        { q: 'Daily water intake helps with:', choices: ['Digestion', 'Sleep disorders', 'Hearing loss'], a: 0 }
      ],
      firstaid: [
        { q: 'What is the first step for heavy bleeding?', choices: ['Apply direct pressure', 'Run away', 'Give food'], a: 0 },
        { q: 'If someone is unconscious but breathing, put them in:', choices: ['Recovery position', 'Sitting up', 'Standing'], a: 0 },
        { q: 'For a small burn, you should:', choices: ['Cool with running water', 'Apply ice directly', 'Cover with butter'], a: 0 },
        { q: 'To check for responsiveness, you should:', choices: ['Tap and shout', 'Sprinkle water', 'Ignore them'], a: 0 },
        { q: 'If a person is choking and cannot breathe, you should:', choices: ['Perform abdominal thrusts', 'Give water', 'Wait'], a: 0 },
        { q: 'For a suspected broken bone, you should:', choices: ['Immobilize the area', 'Move the limb forcefully', 'Massage it'], a: 0 }
      ],
      mentalhealth: [
        { q: 'Good mental health includes:', choices: ['Isolation', 'Balanced sleep', 'Excessive worry'], a: 1 },
        { q: 'A helpful way to manage stress is:', choices: ['Regular exercise', 'Avoiding friends', 'Overworking'], a: 0 },
        { q: 'Talking to someone you trust can help with:', choices: ['Bottling feelings', 'Relief and perspective', 'Increasing stress'], a: 1 },
        { q: 'Which habit supports mental wellbeing?', choices: ['Regular sleep schedule', 'Irregular meals', 'Skipping breaks'], a: 0 },
        { q: 'If feeling overwhelmed, a good step is to:', choices: ['Seek professional help', 'Ignore feelings', 'Stop sleeping'], a: 0 },
        { q: 'Mindfulness practices focus on:', choices: ['Present moment awareness', 'Growing anxiety', 'Extreme multitasking'], a: 0 }
      ],
      general: [
        { q: 'Health is:', choices: ['Only physical', 'A state of complete well-being', 'Useless'], a: 1 },
        { q: 'A balanced lifestyle includes:', choices: ['Good diet and sleep', 'Only dieting', 'No activity'], a: 0 },
        { q: 'Vaccinations help by:', choices: ['Preventing disease', 'Causing disease always', 'Worsening health'], a: 0 },
        { q: 'Regular check-ups are important for:', choices: ['Early detection', 'Wasting time', 'Avoiding doctors'], a: 0 },
        { q: 'Handwashing helps prevent:', choices: ['Infections', 'Hearing loss', 'Vision problems'], a: 0 },
        { q: 'A healthy heart benefits from:', choices: ['Physical activity', 'Smoking', 'Excess salt'], a: 0 }
      ]
    };

    const questions = bank[course] || bank.general;
    quizEl.innerHTML = '';
    const form = document.createElement('form');

    questions.forEach((item, idx)=>{
      const div = document.createElement('div');
      div.className = 'question';
      const p = document.createElement('p');
      p.textContent = (idx+1) + '. ' + item.q;
      div.appendChild(p);
      item.choices.forEach((c, ci)=>{
        const label = document.createElement('label');
        label.style.display = 'block';
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'q'+idx;
        input.value = ci;
        label.appendChild(input);
        label.append(' ' + c);
        div.appendChild(label);
      });
      form.appendChild(div);
    });

    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.textContent = 'Submit Quiz';
    form.appendChild(submit);

    form.addEventListener('submit', function(e){
      e.preventDefault();
      let score = 0;
      const userAnswers = [];
      questions.forEach((item, idx)=>{
        const val = form['q'+idx] && form['q'+idx].value;
        userAnswers[idx] = (val === undefined) ? null : String(val);
        if(String(item.a) === String(val)) score++;
      });
      const percent = ((score / questions.length) * 100).toFixed(1);
      quizEl.innerHTML = '';

      const resultDiv = document.createElement('div');
      resultDiv.className = 'result';
      resultDiv.textContent = 'You scored '+score+' / '+questions.length+' — '+percent+'%';
      quizEl.appendChild(resultDiv);

      // Follow-up question UI
      const followDiv = document.createElement('div');
      followDiv.style.marginTop = '12px';

      const fLabel = document.createElement('label');
      fLabel.textContent = 'Ask a question about this quiz:';
      fLabel.style.display = 'block';
      fLabel.style.marginBottom = '6px';
      followDiv.appendChild(fLabel);

      const followInput = document.createElement('input');
      followInput.type = 'text';
      followInput.placeholder = 'Type your question (e.g. explain question 2)';
      followInput.style.width = '70%';
      followInput.style.padding = '6px';
      followDiv.appendChild(followInput);

      const askBtn = document.createElement('button');
      askBtn.type = 'button';
      askBtn.textContent = 'Ask';
      askBtn.style.marginLeft = '8px';
      followDiv.appendChild(askBtn);

      const answerBox = document.createElement('div');
      answerBox.style.marginTop = '10px';
      followDiv.appendChild(answerBox);

      quizEl.appendChild(followDiv);

      askBtn.addEventListener('click', async function(){
        const q = followInput.value.trim();
        if(!q) return alert('Please enter a question');
        answerBox.textContent = 'Thinking...';

        // Build context: questions and user's answers
        const context = questions.map((it, i)=>`${i+1}. ${it.q} Choices: ${it.choices.join(', ')} Answer: ${it.choices[it.a]}`).join('\n') + '\nUser answers: ' + userAnswers.map((v,i)=> v===null ? 'N/A' : (`Q${i+1}=${v}`)).join(', ');

        try{
          const res = await fetch('http://localhost:3002/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: q, context })
          });
          const data = await res.json();
          if(res.ok && data.ok){
            answerBox.textContent = data.reply;
          }else{
            answerBox.textContent = 'No response available.';
          }
        }catch(err){
          answerBox.textContent = 'Assistant not available. Try again later.';
        }
      });
    });

    quizEl.appendChild(form);
  }

  // Mental Health Section - Anxiety Quiz
  const anxietyForm = document.getElementById('anxietyQuizForm');
  if(anxietyForm){
    anxietyForm.addEventListener('submit', function(e){
      e.preventDefault();
      let score = 0;
      for(let i = 1; i <= 5; i++){
        const val = anxietyForm['q'+i].value;
        score += parseInt(val || 0);
      }
      
      let level = '';
      let color = '';
      let advice = '';
      
      if(score <= 5){
        level = 'Minimal Anxiety';
        color = '#4caf50';
        advice = 'Great! You have minimal anxiety. Continue maintaining your current healthy habits like regular exercise, good sleep, and relaxation techniques.';
      }else if(score <= 10){
        level = 'Mild Anxiety';
        color = '#2196f3';
        advice = 'You experience mild anxiety. Try practicing breathing exercises daily, meditation, and talking to someone you trust. Regular physical activity helps too.';
      }else if(score <= 15){
        level = 'Moderate Anxiety';
        color = '#ff9800';
        advice = 'You may benefit from professional support. Consider speaking with a counselor or therapist. Use breathing exercises and meditation regularly.';
      }else{
        level = 'Severe Anxiety';
        color = '#f44336';
        advice = 'Please seek professional help. Contact a mental health professional or therapist. In crisis: call a helpline or visit an emergency service.';
      }
      
      const resultDiv = document.getElementById('anxietyResult');
      resultDiv.style.display = 'block';
      resultDiv.style.borderLeftColor = color;
      resultDiv.innerHTML = `
        <h3 style="color:${color}">Your Anxiety Level: ${level}</h3>
        <p><strong>Score: ${score}/15</strong></p>
        <p>${advice}</p>
        <p style="margin-top:15px;font-size:14px;color:#666">💡 Try the breathing exercise or meditation below to help manage anxiety.</p>
      `;
      document.getElementById('anxietyQuizContainer').style.display = 'none';
    });
  }

  // Tab switching for Mental Health
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', function(){
      const tabName = this.dataset.tab;
      
      // Hide all tabs
      document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
      });
      
      // Deactivate all buttons
      tabBtns.forEach(b => b.classList.remove('active'));
      
      // Show selected tab and activate button
      const selectedTab = document.getElementById(tabName);
      if(selectedTab){
        selectedTab.classList.add('active');
        this.classList.add('active');
      }
    });
  });

  // Breathing Exercise
  let breathingInterval = null;
  const breathingStartBtn = document.getElementById('breathingStartBtn');
  const breathingStopBtn = document.getElementById('breathingStopBtn');
  const breathingCircle = document.getElementById('breathingCircle');
  const breathingText = document.getElementById('breathingText');
  const breathingTimer = document.getElementById('breathingTimer');
  const breathingDuration = document.getElementById('breathingDuration');
  
  if(breathingStartBtn){
    breathingStartBtn.addEventListener('click', function(){
      const duration = parseInt(breathingDuration.value);
      let remaining = duration;
      breathingStartBtn.style.display = 'none';
      breathingStopBtn.style.display = 'inline-block';
      breathingCircle.classList.remove('paused');
      
      const phases = ['BREATHE IN', 'HOLD', 'BREATHE OUT', 'HOLD'];
      let phaseIndex = 0;
      let phaseTime = 4;
      
      function updateDisplay(){
        const mins = Math.floor(remaining / 60);
        const secs = remaining % 60;
        breathingTimer.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
      }
      
      updateDisplay();
      
      breathingInterval = setInterval(() => {
        breathingText.textContent = phases[phaseIndex];
        
        phaseIndex = (phaseIndex + 1) % phases.length;
        remaining--;
        updateDisplay();
        
        if(remaining < 0){
          clearInterval(breathingInterval);
          breathingStartBtn.style.display = 'inline-block';
          breathingStopBtn.style.display = 'none';
          breathingCircle.classList.add('paused');
          breathingText.textContent = 'COMPLETE ✓';
          breathingTimer.textContent = 'Well done!';
        }
      }, 4000);
    });
    
    if(breathingStopBtn){
      breathingStopBtn.addEventListener('click', function(){
        stopBreathing();
      });
    }
  }
  
  window.stopBreathing = function(){
    if(breathingInterval) clearInterval(breathingInterval);
    breathingStartBtn.style.display = 'inline-block';
    breathingStopBtn.style.display = 'none';
    breathingCircle.classList.add('paused');
    breathingText.textContent = 'STOPPED';
    breathingTimer.textContent = '';
  }
});