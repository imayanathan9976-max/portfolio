/* ==========================================================================
   IMAYANATHAN T — AI & Data Science Portfolio
   Pure Vanilla JavaScript | Zero Frameworks | Accessible Interactions
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'it-portfolio-theme';
  const DESKTOP_BREAKPOINT = 900;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const root = document.documentElement;
  const header = document.getElementById('site-header');
  const themeToggle = document.getElementById('theme-toggle');
  const menuToggle = document.getElementById('menu-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  const backToTopBtn = document.getElementById('back-to-top');
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');
  const yearEl = document.getElementById('current-year');
  const toastEl = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');
  const toastClose = document.getElementById('toast-close');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  let toastTimer = null;

  /* ------------------------------------------------------------------------
     1. DARK / LIGHT THEME TOGGLE WITH LOCALSTORAGE PERSISTENCE
     ------------------------------------------------------------------------ */
  function readSavedTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch (error) {
      return null;
    }
    return null;
  }

  function applyTheme(theme, persist) {
    const activeTheme = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', activeTheme);

    if (themeToggle) {
      const nextLabel = activeTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      themeToggle.setAttribute('aria-label', nextLabel);
      themeToggle.setAttribute('aria-pressed', String(activeTheme === 'light'));
    }

    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', activeTheme === 'dark' ? '#030407' : '#ffffff');
    }

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, activeTheme);
      } catch (error) {
        // Storage unavailable in restricted browsing contexts
      }
    }
  }

  const savedTheme = readSavedTheme();
  if (savedTheme) {
    applyTheme(savedTheme, false);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    applyTheme('light', false);
  } else {
    applyTheme('dark', false);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const currentTheme = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      applyTheme(currentTheme === 'dark' ? 'light' : 'dark', true);
    });
  }

  /* ------------------------------------------------------------------------
     2. MOBILE HAMBURGER MENU
     ------------------------------------------------------------------------ */
  function setMenuOpen(open) {
    if (!menuToggle || !primaryNav) return;
    primaryNav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', function () {
      setMenuOpen(!primaryNav.classList.contains('is-open'));
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (!primaryNav.classList.contains('is-open')) return;
      if (header && !header.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= DESKTOP_BREAKPOINT && primaryNav.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. SMOOTH SCROLLING WITH STICKY HEADER OFFSET
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (event) {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      const offset = header ? header.offsetHeight : 0;
      const destination = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);

      window.scrollTo({
        top: destination,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });

      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', href);
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. ACTIVE NAVIGATION HIGHLIGHTING & BACK-TO-TOP BUTTON
     ------------------------------------------------------------------------ */
  function setActiveNav(sectionId) {
    navLinks.forEach(function (link) {
      const matched = link.getAttribute('href') === '#' + sectionId;
      link.classList.toggle('is-active', matched);
      if (matched) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateScrollState() {
    const scrollY = window.scrollY;

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 12);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', scrollY > 360);
    }

    const nearBottom = scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8;
    if (nearBottom && sections.length > 0) {
      setActiveNav(sections[sections.length - 1].id);
    }
  }

  let ticking = false;
  window.addEventListener(
    'scroll',
    function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          updateScrollState();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );
  updateScrollState();

  if ('IntersectionObserver' in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-32% 0px -56% 0px',
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. HERO TYPING ANIMATION, LETTER REVEAL & SCROLL REVEAL
     ------------------------------------------------------------------------ */
  const heroTypedGreeting = document.getElementById('hero-typed-greeting');
  const heroTypedName = document.getElementById('hero-typed-name');
  const typingCursor = document.getElementById('typing-cursor');
  const heroRevealRole = document.getElementById('hero-reveal-role');

  function runHeroLetterReveal() {
    if (!heroRevealRole) return;

    const words = [
      { text: 'Artificial', highlight: false },
      { text: 'Intelligence', highlight: true },
      { text: 'and', highlight: false },
      { text: 'Data', highlight: true },
      { text: 'Science', highlight: true }
    ];

    if (prefersReducedMotion) {
      heroRevealRole.classList.add('is-reveal-complete');
      return;
    }

    // Rebuild text safely into word & letter spans using DOM APIs only
    while (heroRevealRole.firstChild) {
      heroRevealRole.removeChild(heroRevealRole.firstChild);
    }

    const letters = [];

    words.forEach(function (wordInfo, wordIndex) {
      const wordSpan = document.createElement('span');
      wordSpan.className = wordInfo.highlight ? 'reveal-word is-highlight-word' : 'reveal-word';
      wordSpan.setAttribute('aria-hidden', 'true');

      for (let i = 0; i < wordInfo.text.length; i += 1) {
        const letterSpan = document.createElement('span');
        letterSpan.className = wordInfo.highlight ? 'reveal-letter is-highlight' : 'reveal-letter';
        letterSpan.textContent = wordInfo.text.charAt(i);
        wordSpan.appendChild(letterSpan);
        letters.push(letterSpan);
      }

      heroRevealRole.appendChild(wordSpan);

      if (wordIndex < words.length - 1) {
        const spacer = document.createElement('span');
        spacer.className = 'reveal-space';
        spacer.setAttribute('aria-hidden', 'true');
        spacer.textContent = ' ';
        heroRevealRole.appendChild(spacer);
      }
    });

    const staggerMs = 38;
    letters.forEach(function (letterSpan, index) {
      window.setTimeout(function () {
        letterSpan.classList.add('is-visible');
      }, index * staggerMs);
    });

    window.setTimeout(function () {
      heroRevealRole.classList.add('is-reveal-complete');
    }, letters.length * staggerMs + 120);
  }

  function runHeroTypingAnimation() {
    if (!heroTypedGreeting || !heroTypedName) {
      runHeroLetterReveal();
      return;
    }

    const greetingText = "Hello, I'm ";
    const nameText = 'IMAYANATHAN T';
    const fullText = greetingText + nameText;

    if (prefersReducedMotion) {
      heroTypedGreeting.textContent = greetingText;
      heroTypedName.textContent = nameText;
      if (typingCursor) {
        typingCursor.hidden = true;
      }
      runHeroLetterReveal();
      return;
    }

    heroTypedGreeting.textContent = '';
    heroTypedName.textContent = '';

    let charIndex = 0;

    function getTypingDelay(char, index) {
      if (char === ',') return 220;
      if (char === ' ' && index === greetingText.length - 1) return 185;
      if (char === ' ') return 135;
      // Subtle deterministic human-like typing cadence
      return 62 + ((index * 19) % 34);
    }

    function typeNextCharacter() {
      if (charIndex < fullText.length) {
        const nextChar = fullText.charAt(charIndex);
        if (charIndex < greetingText.length) {
          heroTypedGreeting.textContent += nextChar;
        } else {
          heroTypedName.textContent += nextChar;
        }
        charIndex += 1;
        window.setTimeout(typeNextCharacter, getTypingDelay(nextChar, charIndex - 1));
      } else {
        if (typingCursor) {
          typingCursor.classList.add('is-idle');
        }
        // Trigger letter-by-letter subtitle reveal shortly after typing completes
        window.setTimeout(runHeroLetterReveal, 180);
      }
    }

    window.setTimeout(typeNextCharacter, 260);
  }

  runHeroTypingAnimation();

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (item) {
      item.classList.add('is-revealed');
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -36px 0px'
      }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  /* ------------------------------------------------------------------------
     6. PLACEHOLDER ACTION TOAST NOTIFICATIONS
     ------------------------------------------------------------------------ */
  function hideToast() {
    if (!toastEl) return;
    toastEl.classList.remove('is-open');
    window.setTimeout(function () {
      if (!toastEl.classList.contains('is-open')) {
        toastEl.hidden = true;
      }
    }, 300);
  }

  function showToast(message) {
    if (!toastEl || !toastText) return;
    toastText.textContent = message;
    toastEl.hidden = false;

    window.requestAnimationFrame(function () {
      toastEl.classList.add('is-open');
    });

    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(hideToast, 4500);
  }

  if (toastClose) {
    toastClose.addEventListener('click', hideToast);
  }

  document.querySelectorAll('[data-placeholder-action]').forEach(function (button) {
    button.addEventListener('click', function () {
      const note = button.getAttribute('data-placeholder-action');
      if (note) showToast(note);
    });
  });

  /* ------------------------------------------------------------------------
     7. CONTACT FORM VALIDATION
     ------------------------------------------------------------------------ */
  if (contactForm) {
    const rules = {
      name: function (value) {
        if (!value.trim()) return 'Please enter your name.';
        if (value.trim().length < 2) return 'Name must be at least 2 characters.';
        return '';
      },
      email: function (value) {
        if (!value.trim()) return 'Please enter your email address.';
        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!pattern.test(value.trim())) return 'Please enter a valid email address.';
        return '';
      },
      subject: function (value) {
        if (!value.trim()) return 'Please enter a subject.';
        if (value.trim().length < 3) return 'Subject must be at least 3 characters.';
        return '';
      },
      message: function (value) {
        if (!value.trim()) return 'Please enter your message.';
        if (value.trim().length < 12) return 'Message must be at least 12 characters.';
        return '';
      }
    };

    function validateField(input) {
      const wrapper = input.closest('.form-field');
      const errorEl = wrapper ? wrapper.querySelector('.field-error') : null;
      const validator = rules[input.name];
      const message = validator ? validator(input.value) : '';

      if (wrapper) {
        wrapper.classList.toggle('has-error', Boolean(message));
      }
      input.setAttribute('aria-invalid', String(Boolean(message)));
      if (errorEl) {
        errorEl.textContent = message;
      }
      return !message;
    }

    function showFeedback(isSuccess, message) {
      if (!formFeedback) return;
      formFeedback.className = 'form-feedback ' + (isSuccess ? 'is-success' : 'is-error');
      formFeedback.textContent = message;
      formFeedback.hidden = false;
    }

    const fields = Array.from(contactForm.querySelectorAll('input, textarea'));

    fields.forEach(function (field) {
      field.addEventListener('blur', function () {
        validateField(field);
      });
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true') {
          validateField(field);
        }
      });
    });

    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();

      let valid = true;
      let firstInvalid = null;

      fields.forEach(function (field) {
        if (!validateField(field)) {
          valid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (!valid) {
        showFeedback(false, 'Please correct the highlighted fields and try again.');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const senderName = contactForm.elements.name.value.trim();
      const senderEmail = contactForm.elements.email.value.trim();

      showFeedback(
        true,
        'Validation passed for ' +
          senderName +
          ' (' +
          senderEmail +
          '). Note: No backend or email service is connected yet, so this message was not sent.'
      );
      showToast('Form validated locally — connect a backend to deliver messages.');
    });
  }

  /* ------------------------------------------------------------------------
     8. DYNAMIC COPYRIGHT YEAR
     ------------------------------------------------------------------------ */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     9. AI VOICE PORTFOLIO ASSISTANT (WEB SPEECH API + LOCAL KNOWLEDGE BASE)
     ------------------------------------------------------------------------ */
  const ASSISTANT_MUTE_KEY = 'it-portfolio-voice-muted';
  const assistantWidget = document.getElementById('assistant-widget');
  const assistantPanel = document.getElementById('assistant-panel');
  const assistantToggle = document.getElementById('assistant-toggle');
  const assistantCloseBtn = document.getElementById('assistant-close-btn');
  const assistantMuteBtn = document.getElementById('assistant-mute-btn');
  const assistantStopBtn = document.getElementById('assistant-stop-btn');
  const assistantMessages = document.getElementById('assistant-messages');
  const assistantStatus = document.getElementById('assistant-status');
  const assistantListeningBar = document.getElementById('assistant-listening-bar');
  const assistantListeningText = document.getElementById('assistant-listening-text');
  const assistantForm = document.getElementById('assistant-form');
  const assistantInput = document.getElementById('assistant-input');
  const assistantMicBtn = document.getElementById('assistant-mic-btn');
  const suggestionChips = Array.from(document.querySelectorAll('.suggestion-chip'));

  // Verified portfolio facts only — do not invent unverified details.
  const PORTFOLIO_KNOWLEDGE = {
    name: 'IMAYANATHAN T',
    college: 'THE KAVERY ENGINEERING COLLEGE',
    department: 'Artificial Intelligence and Data Science',
    status: 'Final Year Student',
    programmingLanguages: ['Python', 'SQL'],
    aiDomains: [
      'Artificial Intelligence (AI)',
      'Machine Learning (ML)',
      'Deep Learning (DL)',
      'Natural Language Processing (NLP)'
    ],
    allSkills: [
      'Data Science',
      'Python',
      'SQL',
      'Excel',
      'Power BI',
      'Statistics',
      'Artificial Intelligence (AI)',
      'Machine Learning (ML)',
      'Deep Learning (DL)',
      'Natural Language Processing (NLP)',
      'AWS',
      'DevOps'
    ],
    projectTitle: 'AI Digital Twin – Personal Intelligence System',
    projectStatus: 'Currently Developing',
    certifications: [
      'Java Full Stack Development Internship — Skill Up Tech Solution (May 22, 2025 to July 24, 2025)',
      'UI-UX Internship Certificate of Completion — Teckkey (July 5, 2025 to August 5, 2025)',
      'Certificate of Excellence — UI UX Internship at Teckkey (July 5, 2025 to August 5, 2025)'
    ],
    contact: {
      email: 'imayanathan9976@gmail.com',
      phone: '9976239590',
      github: 'https://github.com/imayanathan9976-max',
      linkedin: 'https://www.linkedin.com/in/imayanathan-t-a599a42a2',
      instagram: 'https://www.instagram.com/mr__imayanathan/'
    }
  };

  const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const speechSynth = 'speechSynthesis' in window ? window.speechSynthesis : null;

  let recognition = null;
  let isListening = false;
  let isSpeaking = false;
  let isMuted = false;
  let hasGreeted = false;
  let interimTranscript = '';

  function loadMutePreference() {
    try {
      return localStorage.getItem(ASSISTANT_MUTE_KEY) === 'true';
    } catch (error) {
      return false;
    }
  }

  function saveMutePreference(value) {
    try {
      localStorage.setItem(ASSISTANT_MUTE_KEY, String(value));
    } catch (error) {
      // Ignore storage access errors
    }
  }

  let isProcessing = false;
  let errorResetTimer = null;

  function setAssistantState(state, statusLabel, barText) {
    if (errorResetTimer && state !== 'error') {
      clearTimeout(errorResetTimer);
      errorResetTimer = null;
    }

    if (assistantWidget) {
      assistantWidget.setAttribute('data-state', state);
    }

    const defaultLabels = {
      idle: 'Online · Ready',
      listening: 'Listening...',
      processing: 'Processing...',
      speaking: 'Speaking...',
      error: 'Voice status · Attention'
    };

    if (assistantStatus) {
      assistantStatus.textContent = statusLabel || defaultLabels[state] || 'Online · Ready';
    }

    const showBar = state === 'listening' || state === 'processing' || state === 'speaking' || state === 'error';
    if (assistantListeningBar) {
      assistantListeningBar.hidden = !showBar;
    }
    if (assistantListeningText) {
      if (barText) {
        assistantListeningText.textContent = barText;
      } else if (state === 'listening') {
        assistantListeningText.textContent = 'Listening... speak your question';
      } else if (state === 'processing') {
        assistantListeningText.textContent = 'Processing your question...';
      } else if (state === 'speaking') {
        assistantListeningText.textContent = 'Speaking response...';
      }
    }

    if (state === 'error') {
      errorResetTimer = setTimeout(function () {
        if (!isListening && !isSpeaking && !isProcessing) {
          setAssistantState('idle');
        }
      }, 4200);
    }
  }

  function updateAssistantStatus(text) {
    if (assistantStatus) {
      assistantStatus.textContent = text;
    }
  }

  function updateSpeakingUI(speaking) {
    isSpeaking = speaking;
    if (assistantStopBtn) {
      assistantStopBtn.disabled = !speaking;
      assistantStopBtn.classList.toggle('is-speaking', speaking);
    }
    if (speaking) {
      setAssistantState('speaking', 'Speaking...', 'Speaking response...');
    } else if (!isListening && !isProcessing) {
      setAssistantState('idle');
    }
  }

  function updateMuteUI() {
    if (!assistantMuteBtn) return;
    assistantMuteBtn.setAttribute('aria-pressed', String(isMuted));
    assistantMuteBtn.setAttribute('aria-label', isMuted ? 'Unmute voice responses' : 'Mute voice responses');
  }

  function updateListeningUI(listening, labelText) {
    isListening = listening;
    if (assistantMicBtn) {
      assistantMicBtn.classList.toggle('is-listening', listening);
      assistantMicBtn.setAttribute('aria-pressed', String(listening));
      assistantMicBtn.setAttribute('aria-label', listening ? 'Stop voice input' : 'Start voice input');
    }
    if (assistantToggle) {
      assistantToggle.classList.toggle('is-listening', listening);
    }
    if (listening) {
      setAssistantState('listening', 'Listening...', labelText || 'Listening... speak your question');
    } else if (isProcessing) {
      setAssistantState('processing');
    } else if (isSpeaking) {
      setAssistantState('speaking');
    } else {
      setAssistantState('idle');
    }
  }

  function stopSpeaking() {
    if (speechSynth && speechSynth.speaking) {
      speechSynth.cancel();
    }
    updateSpeakingUI(false);
  }

  function speakText(text) {
    if (!speechSynth || isMuted || !text) return;
    stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1;
    utterance.pitch = 1;

    utterance.onstart = function () {
      updateSpeakingUI(true);
    };
    utterance.onend = function () {
      updateSpeakingUI(false);
    };
    utterance.onerror = function () {
      updateSpeakingUI(false);
    };

    try {
      speechSynth.speak(utterance);
    } catch (error) {
      updateSpeakingUI(false);
    }
  }

  function appendChatMessage(sender, text, sourceLabel) {
    if (!assistantMessages) return;

    const bubble = document.createElement('div');
    bubble.className = 'chat-msg ' + (sender === 'user' ? 'chat-msg-user' : 'chat-msg-bot');

    if (sourceLabel) {
      const meta = document.createElement('span');
      meta.className = 'chat-msg-meta';
      meta.textContent = sourceLabel;
      bubble.appendChild(meta);
    }

    const body = document.createElement('span');
    body.textContent = text;
    bubble.appendChild(body);

    assistantMessages.appendChild(bubble);
    assistantMessages.scrollTop = assistantMessages.scrollHeight;
  }

  /**
   * Local verified-knowledge responder (no external AI backend connected).
   * Returns short, accurate answers strictly from PORTFOLIO_KNOWLEDGE.
   */
  function buildLocalPortfolioReply(rawQuestion) {
    const q = rawQuestion.toLowerCase().trim();

    if (!q) {
      return 'Please type or speak a question about Imayanathan T, such as his skills, education, or final-year project.';
    }

    if (/\b(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(q) && q.split(/\s+/).length <= 4) {
      return (
        'Hello! I can share verified details about ' +
        PORTFOLIO_KNOWLEDGE.name +
        ', including his education, technical skills, and final-year project. What would you like to know?'
      );
    }

    if (/\b(thank|thanks|bye|goodbye)\b/.test(q)) {
      return 'You are welcome! Feel free to ask anytime or explore the portfolio sections.';
    }

    // Explicitly guard against unverified personal details requested by visitors.
    if (/\b(salary|age|birthday|dob|address|home|whatsapp|awards?|prizes?|hackathons?)\b/.test(q)) {
      return (
        'Sorry, that verified detail is not listed in this portfolio yet.'
      );
    }

    if (/\b(cgpa|gpa|grades?|marks|scores?|percentages?|education|college|university|degree|study|studying|department|branch|course|student|year|school|12th)\b/.test(q)) {
      return (
        PORTFOLIO_KNOWLEDGE.name +
        ' is a ' +
        PORTFOLIO_KNOWLEDGE.status +
        ' in ' +
        PORTFOLIO_KNOWLEDGE.department +
        ' at ' +
        PORTFOLIO_KNOWLEDGE.college +
        '. Additional verified marks or dates are not duplicated here — please check the Education section directly.'
      );
    }

    if (/\b(certificates?|certifications?|internships?|experience|teckkey|skill up|ui\/ux|full stack)\b/.test(q)) {
      return (
        'Verified certificates displayed in this portfolio: ' +
        PORTFOLIO_KNOWLEDGE.certifications.join('; ') +
        '. No other unverified work experience is listed.'
      );
    }

    if (/\b(programming language|programming languages|coding language|which languages|languages does he know)\b/.test(q)) {
      return (
        PORTFOLIO_KNOWLEDGE.name +
        ' uses ' +
        PORTFOLIO_KNOWLEDGE.programmingLanguages.join(' and ') +
        ' across his listed technical skills.'
      );
    }

    if (/\b(deep learning|neural network|neural networks|nlp|natural language|aws|devops|power bi|excel|statistics)\b/.test(q)) {
      return (
        'Yes! His 12 listed skills in the Digital Network Skills Section include ' +
        PORTFOLIO_KNOWLEDGE.allSkills.join(', ') +
        '.'
      );
    }

    if (/\b(skill|skills|tech|technology|technologies|stack|know|tools)\b/.test(q)) {
      return (
        'His 12 technical skills include ' +
        PORTFOLIO_KNOWLEDGE.allSkills.join(', ') +
        '.'
      );
    }

    if (/\b(project|projects|digital twin|personal ai|twin|final-year|final year project)\b/.test(q)) {
      return (
        'His current featured project is "' +
        PORTFOLIO_KNOWLEDGE.projectTitle +
        '" (Status: ' +
        PORTFOLIO_KNOWLEDGE.projectStatus +
        '). It is an AI-powered personal digital twin system designed to understand user preferences, learn from personal information and interactions, and provide personalized intelligent assistance.'
      );
    }

    if (/\b(contact|email|mail|phone|mobile|call|number|linkedin|github|instagram|insta|reach|hire|connect|message|social)\b/.test(q)) {
      return (
        'You can reach ' +
        PORTFOLIO_KNOWLEDGE.name +
        ' via Email: ' +
        PORTFOLIO_KNOWLEDGE.contact.email +
        ', Phone: ' +
        PORTFOLIO_KNOWLEDGE.contact.phone +
        ', GitHub: ' +
        PORTFOLIO_KNOWLEDGE.contact.github +
        ', LinkedIn: ' +
        PORTFOLIO_KNOWLEDGE.contact.linkedin +
        ', or Instagram: ' +
        PORTFOLIO_KNOWLEDGE.contact.instagram +
        '.'
      );
    }

    if (/\b(who|about|introduce|imayanathan|imaya|name|profile)\b/.test(q)) {
      return (
        PORTFOLIO_KNOWLEDGE.name +
        ' is a ' +
        PORTFOLIO_KNOWLEDGE.status +
        ' in ' +
        PORTFOLIO_KNOWLEDGE.department +
        ' at ' +
        PORTFOLIO_KNOWLEDGE.college +
        '. He focuses on Data Science, Python, SQL, Excel, Power BI, Statistics, AI, Machine Learning, Deep Learning, NLP, AWS, and DevOps.'
      );
    }

    if (/\b(resume|cv|download)\b/.test(q)) {
      return 'You can download IMAYANATHAN T\'s official resume PDF using the "Download Resume" button in the Hero section, or open it from the Resume node in the Skills section.';
    }

    return (
      'That detail is not currently listed in this portfolio. I can answer using verified information about ' +
      PORTFOLIO_KNOWLEDGE.name +
      '\'s About Me, 12 Skills, AI Digital Twin project (Currently Developing), Education, Certifications, and Contact Details. Try a sample question below!'
    );
  }

  /**
   * Clearly separated assistant response boundary.
   * Currently uses predefined verified portfolio knowledge (no external AI API connected).
   * To integrate a real AI backend later, replace the return below with a fetch() call
   * to YOUR secure server endpoint — never expose API keys in frontend JavaScript.
   */
  async function generateAssistantResponse(userMessage) {
    return buildLocalPortfolioReply(userMessage);
  }

  async function handleUserQuestion(rawText, inputMode) {
    const cleanText = rawText.trim();
    if (!cleanText) return;

    stopSpeaking();
    appendChatMessage('user', cleanText, inputMode === 'voice' ? 'You (voice)' : 'You');

    if (assistantInput) {
      assistantInput.value = '';
    }

    isProcessing = true;
    setAssistantState('processing', 'Processing...', 'Processing your question...');

    let reply = '';
    try {
      await new Promise(function (resolve) {
        window.setTimeout(resolve, 280);
      });
      reply = await generateAssistantResponse(cleanText);
    } catch (error) {
      isProcessing = false;
      setAssistantState('error', 'Something went wrong', 'Unable to process right now. Please try again.');
      appendChatMessage('bot', 'Sorry, something went wrong while preparing that answer. Please try again.', 'IMAYANATHAN AI ASSISTANT');
      return;
    }

    isProcessing = false;
    appendChatMessage('bot', reply, 'IMAYANATHAN AI ASSISTANT');
    if (speechSynth && !isMuted) {
      speakText(reply);
    } else {
      setAssistantState('idle');
    }
  }

  function stopListening() {
    if (recognition && isListening) {
      try {
        recognition.stop();
      } catch (error) {
        updateListeningUI(false);
      }
    } else {
      updateListeningUI(false);
    }
  }

  function initSpeechRecognition() {
    if (!SpeechRecognitionCtor) {
      if (assistantMicBtn) {
        assistantMicBtn.disabled = true;
        assistantMicBtn.title = 'Speech recognition is not supported in this browser';
      }
      return;
    }

    recognition = new SpeechRecognitionCtor();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onstart = function () {
      interimTranscript = '';
      updateListeningUI(true, 'Listening... speak your question');
    };

    recognition.onresult = function (event) {
      let finalChunk = '';
      let interimChunk = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalChunk += piece;
        } else {
          interimChunk += piece;
        }
      }

      if (interimChunk) {
        interimTranscript = interimChunk.trim();
        updateListeningUI(true, 'Heard: ' + interimTranscript);
      }

      if (finalChunk.trim()) {
        interimTranscript = '';
        handleUserQuestion(finalChunk, 'voice');
      }
    };

    recognition.onerror = function (event) {
      let friendlyMsg = 'Voice input stopped. You can try again or type your question.';
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        friendlyMsg = 'Microphone permission was denied. Please allow mic access in browser settings or type your question.';
      } else if (event.error === 'no-speech') {
        friendlyMsg = 'No speech was detected. Tap the microphone and try again.';
      } else if (event.error === 'audio-capture') {
        friendlyMsg = 'No microphone was found on this device. Please type your question instead.';
      } else if (event.error === 'network') {
        friendlyMsg = 'A network issue interrupted speech recognition. Please type your question.';
      }
      if (event.error !== 'aborted') {
        appendChatMessage('bot', friendlyMsg, 'Voice status');
        isListening = false;
        setAssistantState('error', 'Voice input error', friendlyMsg);
      } else {
        updateListeningUI(false);
      }
    };

    recognition.onend = function () {
      if (assistantWidget && assistantWidget.getAttribute('data-state') === 'error') {
        isListening = false;
        if (assistantMicBtn) {
          assistantMicBtn.classList.remove('is-listening');
          assistantMicBtn.setAttribute('aria-pressed', 'false');
          assistantMicBtn.setAttribute('aria-label', 'Start voice input');
        }
        if (assistantToggle) {
          assistantToggle.classList.remove('is-listening');
        }
        interimTranscript = '';
        return;
      }
      updateListeningUI(false);
      interimTranscript = '';
    };
  }

  function startListening() {
    if (!SpeechRecognitionCtor || !recognition) {
      const msg = 'Voice input is not supported in this browser. Please continue using text chat (Chrome or Edge recommended).';
      appendChatMessage('bot', msg, 'Voice status');
      setAssistantState('error', 'Voice unsupported', msg);
      return;
    }

    stopSpeaking();
    try {
      recognition.start();
    } catch (error) {
      updateListeningUI(false);
    }
  }

  function setAssistantOpen(open) {
    if (!assistantPanel || !assistantToggle) return;

    if (open) {
      assistantPanel.hidden = false;
      document.body.classList.add('assistant-is-open');
      window.requestAnimationFrame(function () {
        assistantPanel.classList.add('is-open');
      });
      assistantPanel.setAttribute('aria-hidden', 'false');
      assistantToggle.setAttribute('aria-expanded', 'true');
      assistantToggle.setAttribute('aria-label', 'Close AI Voice Assistant');

      if (!hasGreeted) {
        hasGreeted = true;
        appendChatMessage(
          'bot',
          'Welcome! I am the ' +
            PORTFOLIO_KNOWLEDGE.name +
            ' AI Assistant. Ask me about his skills, AI Digital Twin project (Currently Developing), education, certifications, or contact details — by typing or using the microphone.',
          'IMAYANATHAN AI ASSISTANT'
        );
      }

      if (assistantInput) {
        window.setTimeout(function () {
          assistantInput.focus();
        }, 120);
      }
    } else {
      stopListening();
      stopSpeaking();
      assistantPanel.classList.remove('is-open');
      assistantPanel.setAttribute('aria-hidden', 'true');
      assistantToggle.setAttribute('aria-expanded', 'false');
      assistantToggle.setAttribute('aria-label', 'Open AI Voice Assistant');
      document.body.classList.remove('assistant-is-open');

      window.setTimeout(function () {
        if (!assistantPanel.classList.contains('is-open')) {
          assistantPanel.hidden = true;
        }
      }, 280);
    }
  }

  if (assistantToggle && assistantPanel) {
    isMuted = loadMutePreference();
    updateMuteUI();
    initSpeechRecognition();

    assistantToggle.addEventListener('click', function () {
      const isOpen = assistantToggle.getAttribute('aria-expanded') === 'true';
      setAssistantOpen(!isOpen);
    });

    if (assistantCloseBtn) {
      assistantCloseBtn.addEventListener('click', function () {
        setAssistantOpen(false);
        assistantToggle.focus();
      });
    }

    if (assistantMuteBtn) {
      assistantMuteBtn.addEventListener('click', function () {
        isMuted = !isMuted;
        saveMutePreference(isMuted);
        updateMuteUI();
        if (isMuted) {
          stopSpeaking();
        }
      });
    }

    if (assistantStopBtn) {
      assistantStopBtn.addEventListener('click', stopSpeaking);
    }

    if (assistantMicBtn) {
      assistantMicBtn.addEventListener('click', function () {
        if (isListening) {
          stopListening();
        } else {
          startListening();
        }
      });
    }

    if (assistantForm && assistantInput) {
      assistantForm.addEventListener('submit', function (event) {
        event.preventDefault();
        handleUserQuestion(assistantInput.value, 'text');
      });
    }

    suggestionChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        const question = chip.getAttribute('data-question');
        if (question) {
          handleUserQuestion(question, 'text');
        }
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && assistantToggle.getAttribute('aria-expanded') === 'true') {
        setAssistantOpen(false);
        assistantToggle.focus();
      }
    });

    if (!speechSynth) {
      updateAssistantStatus('Local guide · Voice output unavailable');
    }
  }

  /* ------------------------------------------------------------------------
     10. INTERACTIVE ISOMETRIC DIGITAL WORLD (CANVAS + NODE NAVIGATION)
     ------------------------------------------------------------------------ */
  function initDigitalWorldCanvas() {
    const canvas = document.getElementById('digital-world-canvas');
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let animationFrameId = null;
    let isPageVisible = !document.hidden;
    let drift = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let cursorX = -999;
    let cursorY = -999;
    let cursorSmoothX = -999;
    let cursorSmoothY = -999;
    let pointerActive = false;
    let trailCounter = 0;

    const canHoverFine =
      window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const dtWorld = document.getElementById('dt-world');
    const parallaxFloor = document.querySelector('.cyber-grid-perspective');
    const heroVisualLayer = document.querySelector('.hero-visual');

    const particles = [];
    const packets = [];
    const globePoints = [];
    const neuralSignals = [];
    const trailPoints = [];
    const MAX_TRAIL_POINTS = 16;
    let scrollProgress = 0;
    let smoothScroll = 0;

    function seedEntities() {
      particles.length = 0;
      packets.length = 0;
      globePoints.length = 0;
      neuralSignals.length = 0;

      const isCompactViewport = window.innerWidth < 768;
      const particleCount = isCompactViewport ? 18 : 38;
      const packetCount = isCompactViewport ? 5 : 12;
      const globeNodeCount = isCompactViewport ? 16 : 30;
      const signalCount = isCompactViewport ? 4 : 9;

      // 3D depth-layered floating data particles
      for (let i = 0; i < particleCount; i += 1) {
        const z = 0.28 + Math.random() * 0.72;
        particles.push({
          x: Math.random(),
          y: Math.random(),
          z: z,
          radius: (0.85 + Math.random() * 1.6) * (0.6 + z * 0.75),
          speedY: (0.00014 + Math.random() * 0.00028) * (0.55 + z * 0.7),
          driftX: (Math.random() - 0.5) * 0.00012,
          isLime: i % 5 === 0,
          alpha: (0.24 + Math.random() * 0.42) * (0.55 + z * 0.5)
        });
      }

      // Neon circuit light packets
      for (let j = 0; j < packetCount; j += 1) {
        packets.push({
          lane: j % 6,
          progress: Math.random(),
          speed: 0.0017 + Math.random() * 0.0022,
          direction: j % 2 === 0 ? 1 : -1,
          isLime: j % 3 === 0
        });
      }

      // 3D Digital Twin Globe data nodes (Fibonacci sphere distribution)
      for (let g = 0; g < globeNodeCount; g += 1) {
        const phi = Math.acos(1 - (2 * (g + 0.5)) / globeNodeCount);
        const theta = Math.PI * (1 + Math.sqrt(5)) * g;
        globePoints.push({
          phi: phi,
          theta: theta,
          isLime: g % 4 === 0,
          phase: Math.random() * Math.PI * 2
        });
      }

      // Travelling light signals along holographic neural network edges
      for (let s = 0; s < signalCount; s += 1) {
        neuralSignals.push({
          a: s % particleCount,
          b: (s * 3 + 5) % particleCount,
          t: Math.random(),
          speed: 0.008 + Math.random() * 0.009,
          isLime: s % 3 === 0
        });
      }
    }

    function updateScrollProgress() {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    }

    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // 3D Holographic Digital Twin Globe renderer (pure Canvas math, zero libraries)
    function drawDigitalTwinGlobe(isLight) {
      const isCompact = width < 768;
      const radius = Math.min(width, height) * (isCompact ? 0.28 : 0.25);
      const cx = width * (isCompact ? 0.5 : 0.72) + smoothX * 24;
      const cy = height * (isCompact ? 0.34 : 0.48) + smoothY * 16 - (smoothScroll - 0.5) * (isCompact ? 28 : 54);
      const rotY = drift * 0.011 + smoothScroll * Math.PI * 0.7 + smoothX * 0.28;
      const tiltX = 0.26 + smoothY * 0.14 + (smoothScroll - 0.5) * 0.18;
      const cosTilt = Math.cos(tiltX);
      const sinTilt = Math.sin(tiltX);

      function projectPoint(phi, theta) {
        const x0 = Math.sin(phi) * Math.cos(theta + rotY);
        const y0 = Math.cos(phi);
        const z0 = Math.sin(phi) * Math.sin(theta + rotY);
        const y1 = y0 * cosTilt - z0 * sinTilt;
        const z1 = y0 * sinTilt + z0 * cosTilt;
        const scale = 2.4 / (2.4 - z1 * 0.55);
        return {
          x: cx + x0 * radius * scale,
          y: cy + y1 * radius * scale,
          z: z1
        };
      }

      ctx.save();

      // Subtle holographic core atmosphere
      const coreGlow = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius * 1.45);
      if (isLight) {
        coreGlow.addColorStop(0, 'rgba(21, 88, 201, 0.12)');
        coreGlow.addColorStop(0.55, 'rgba(212, 255, 36, 0.05)');
        coreGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      } else {
        coreGlow.addColorStop(0, 'rgba(21, 88, 201, 0.26)');
        coreGlow.addColorStop(0.5, 'rgba(21, 88, 201, 0.08)');
        coreGlow.addColorStop(1, 'rgba(3, 4, 7, 0)');
      }
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Outer globe rim circle
      ctx.strokeStyle = isLight ? 'rgba(21, 88, 201, 0.24)' : 'rgba(21, 88, 201, 0.42)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.02, 0, Math.PI * 2);
      ctx.stroke();

      // Tilted orbiting satellite ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.32 + Math.sin(drift * 0.008) * 0.05);
      ctx.scale(1, 0.34);
      ctx.strokeStyle = isLight ? 'rgba(130, 165, 0, 0.32)' : 'rgba(212, 255, 36, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Latitude wireframe rings
      const latSteps = isCompact ? 4 : 6;
      const segs = isCompact ? 28 : 40;
      for (let li = 1; li < latSteps; li += 1) {
        const phi = (li / latSteps) * Math.PI;
        ctx.beginPath();
        for (let si = 0; si <= segs; si += 1) {
          const theta = (si / segs) * Math.PI * 2;
          const p = projectPoint(phi, theta);
          if (si === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = isLight ? 'rgba(21, 88, 201, 0.14)' : 'rgba(21, 88, 201, 0.26)';
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      // Longitude meridians
      const lonSteps = isCompact ? 5 : 8;
      for (let mi = 0; mi < lonSteps; mi += 1) {
        const theta = (mi / lonSteps) * Math.PI * 2;
        ctx.beginPath();
        for (let si = 0; si <= segs; si += 1) {
          const phi = (si / segs) * Math.PI;
          const p = projectPoint(phi, theta);
          if (si === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle =
          mi % 4 === 0
            ? isLight ? 'rgba(130, 165, 0, 0.22)' : 'rgba(212, 255, 36, 0.22)'
            : isLight ? 'rgba(21, 88, 201, 0.15)' : 'rgba(21, 88, 201, 0.28)';
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      // Glowing depth-sorted data nodes on the globe surface
      const projectedNodes = [];
      for (let gn = 0; gn < globePoints.length; gn += 1) {
        const node = globePoints[gn];
        const pt = projectPoint(node.phi, node.theta);
        const depthAlpha = Math.max(0.18, (pt.z + 1) * 0.5);
        const pulse = 0.78 + 0.28 * Math.sin(drift * 0.06 + node.phase);
        projectedNodes.push({ x: pt.x, y: pt.y, z: pt.z, isLime: node.isLime, alpha: depthAlpha * pulse });
      }

      // Subtle connecting arcs between nearby front-hemisphere globe nodes
      ctx.lineWidth = 0.7;
      for (let i = 0; i < projectedNodes.length; i += 1) {
        const a = projectedNodes[i];
        if (a.z < -0.1) continue;
        for (let j = i + 1; j < projectedNodes.length; j += 1) {
          const b = projectedNodes[j];
          if (b.z < -0.1) continue;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < radius * 0.68) {
            const lineA = (1 - d / (radius * 0.68)) * (isLight ? 0.18 : 0.34);
            ctx.strokeStyle = a.isLime || b.isLime
              ? 'rgba(212, 255, 36, ' + lineA.toFixed(3) + ')'
              : 'rgba(21, 88, 201, ' + lineA.toFixed(3) + ')';
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (let n = 0; n < projectedNodes.length; n += 1) {
        const node = projectedNodes[n];
        const dotR = node.isLime ? 2.4 + Math.max(0, node.z) * 1.4 : 1.7 + Math.max(0, node.z) * 1.1;
        ctx.fillStyle = node.isLime
          ? isLight ? 'rgba(120, 155, 0, ' + (node.alpha * 0.72).toFixed(3) + ')' : 'rgba(212, 255, 36, ' + node.alpha.toFixed(3) + ')'
          : 'rgba(21, 88, 201, ' + Math.min(0.95, node.alpha + 0.1).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(node.x, node.y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    function drawFrame() {
      const isLight = root.getAttribute('data-theme') === 'light';
      ctx.clearRect(0, 0, width, height);

      // Smooth mouse & scroll camera parallax interpolation
      smoothX += (pointerX - smoothX) * 0.05;
      smoothY += (pointerY - smoothY) * 0.05;
      smoothScroll += (scrollProgress - smoothScroll) * 0.07;

      if (dtWorld && !prefersReducedMotion) {
        dtWorld.style.setProperty('--dt-scroll', smoothScroll.toFixed(4));
        if (canHoverFine) {
          dtWorld.style.setProperty('--dt-px', (smoothX * 26).toFixed(2) + 'px');
          dtWorld.style.setProperty('--dt-py', (smoothY * 18).toFixed(2) + 'px');
        }
      }

      // Sync lightweight 3D mouse parallax depth on key background & hero layers
      if (canHoverFine && !prefersReducedMotion) {
        if (parallaxFloor) {
          parallaxFloor.style.setProperty('--px', (-smoothX * 26).toFixed(2) + 'px');
          parallaxFloor.style.setProperty('--py', (-smoothY * 14).toFixed(2) + 'px');
          parallaxFloor.style.setProperty('--floor-roll', (smoothX * 1.15).toFixed(2) + 'deg');
        }
        if (heroVisualLayer) {
          heroVisualLayer.style.setProperty('--px', (smoothX * 14).toFixed(2) + 'px');
          heroVisualLayer.style.setProperty('--py', (smoothY * 10).toFixed(2) + 'px');
        }
      }

      // Soft mouse spotlight blended directly over the digital grid
      if (canHoverFine && pointerActive && !prefersReducedMotion) {
        cursorSmoothX += (cursorX - cursorSmoothX) * 0.14;
        cursorSmoothY += (cursorY - cursorSmoothY) * 0.14;

        const spotRadius = Math.min(width, height) * 0.42;
        const spot = ctx.createRadialGradient(
          cursorSmoothX,
          cursorSmoothY,
          0,
          cursorSmoothX,
          cursorSmoothY,
          Math.max(180, spotRadius)
        );
        if (isLight) {
          spot.addColorStop(0, 'rgba(21, 88, 201, 0.12)');
          spot.addColorStop(0.45, 'rgba(212, 255, 36, 0.06)');
          spot.addColorStop(1, 'rgba(255, 255, 255, 0)');
        } else {
          spot.addColorStop(0, 'rgba(21, 88, 201, 0.24)');
          spot.addColorStop(0.42, 'rgba(212, 255, 36, 0.06)');
          spot.addColorStop(1, 'rgba(3, 4, 7, 0)');
        }
        ctx.fillStyle = spot;
        ctx.fillRect(0, 0, width, height);
      }

      const stepX = width < 640 ? 96 : 112;
      const stepY = stepX * 0.5;
      const offsetX = (smoothX * 22 + drift * 0.6) % stepX;
      const offsetY = (smoothY * 14 + drift * 0.3 + smoothScroll * 28) % stepY;

      // Isometric diamond circuit grid lines
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = isLight ? 'rgba(21, 88, 201, 0.08)' : 'rgba(21, 88, 201, 0.14)';

      const diagSpan = Math.ceil((width + height) / stepX) + 4;
      ctx.beginPath();
      for (let i = -diagSpan; i <= diagSpan; i += 1) {
        const startX = i * stepX + offsetX;
        ctx.moveTo(startX - height, -stepY + offsetY);
        ctx.lineTo(startX + height, height + stepY + offsetY);
        ctx.moveTo(startX + height, -stepY + offsetY);
        ctx.lineTo(startX - height, height + stepY + offsetY);
      }
      ctx.stroke();
      ctx.restore();

      // Rotating 3D Digital Twin Holographic Globe
      drawDigitalTwinGlobe(isLight);

      // Travelling glowing circuit packets along isometric tracks
      for (let p = 0; p < packets.length; p += 1) {
        const pkt = packets[p];
        if (!prefersReducedMotion) {
          pkt.progress = (pkt.progress + pkt.speed) % 1;
        }
        const laneY = ((pkt.lane + 0.5) / 6) * height + smoothY * 10;
        const posX = pkt.direction > 0 ? pkt.progress * (width + 120) - 60 : width - pkt.progress * (width + 120) + 60;
        const tail = 58 * pkt.direction;

        const grad = ctx.createLinearGradient(posX - tail, laneY, posX, laneY);
        if (pkt.isLime) {
          grad.addColorStop(0, 'rgba(212, 255, 36, 0)');
          grad.addColorStop(1, isLight ? 'rgba(130, 165, 0, 0.55)' : 'rgba(212, 255, 36, 0.72)');
        } else {
          grad.addColorStop(0, 'rgba(21, 88, 201, 0)');
          grad.addColorStop(1, isLight ? 'rgba(21, 88, 201, 0.35)' : 'rgba(21, 88, 201, 0.8)');
        }

        ctx.strokeStyle = grad;
        ctx.lineWidth = pkt.isLime ? 1.9 : 1.5;
        ctx.beginPath();
        ctx.moveTo(posX - tail, laneY);
        ctx.lineTo(posX, laneY);
        ctx.stroke();

        ctx.fillStyle = pkt.isLime
          ? isLight ? 'rgba(120, 150, 0, 0.7)' : 'rgba(212, 255, 36, 0.94)'
          : 'rgba(21, 88, 201, 0.92)';
        ctx.beginPath();
        ctx.arc(posX, laneY, pkt.isLime ? 2.1 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating 3D depth-layered ambient data particles (gently reactive to mouse)
      const cursorRadius = 155;
      const renderedParticles = [];
      for (let k = 0; k < particles.length; k += 1) {
        const pt = particles[k];
        if (!prefersReducedMotion) {
          pt.y -= pt.speedY;
          pt.x += pt.driftX;
          if (pt.x < -0.02) pt.x = 1.02;
          if (pt.x > 1.02) pt.x = -0.02;
          if (pt.y < -0.02) {
            pt.y = 1.02;
            pt.x = Math.random();
          }
        }
        let px = pt.x * width + smoothX * (12 + pt.z * 26);
        let py = pt.y * height + smoothY * (8 + pt.z * 18) - smoothScroll * pt.z * 24;

        if (canHoverFine && pointerActive && !prefersReducedMotion) {
          const dmx = px - cursorSmoothX;
          const dmy = py - cursorSmoothY;
          const dm = Math.hypot(dmx, dmy);
          if (dm > 0 && dm < cursorRadius) {
            const push = (1 - dm / cursorRadius) * 20;
            px += (dmx / dm) * push;
            py += (dmy / dm) * push;

            const tetherAlpha = (1 - dm / cursorRadius) * (isLight ? 0.24 : 0.42);
            ctx.strokeStyle = pt.isLime
              ? 'rgba(212, 255, 36, ' + (isLight ? tetherAlpha * 0.6 : tetherAlpha) + ')'
              : 'rgba(21, 88, 201, ' + tetherAlpha + ')';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(cursorSmoothX, cursorSmoothY);
            ctx.stroke();
          }
        }

        renderedParticles.push({ x: px, y: py, isLime: pt.isLime });

        ctx.fillStyle = pt.isLime
          ? isLight ? 'rgba(120, 155, 0, ' + pt.alpha * 0.55 + ')' : 'rgba(212, 255, 36, ' + pt.alpha + ')'
          : 'rgba(21, 88, 201, ' + pt.alpha + ')';
        ctx.beginPath();
        ctx.arc(px, py, pt.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Holographic Neural Network connections between nearby AI nodes
      const maxLinkDist = width < 640 ? 95 : 155;
      ctx.lineWidth = 0.85;
      for (let a = 0; a < renderedParticles.length; a += 1) {
        const pa = renderedParticles[a];
        for (let b = a + 1; b < renderedParticles.length; b += 1) {
          const pb = renderedParticles[b];
          const dist = Math.hypot(pa.x - pb.x, pa.y - pb.y);
          if (dist < maxLinkDist) {
            const strength = (1 - dist / maxLinkDist) * (isLight ? 0.16 : 0.3);
            const useLime = pa.isLime || pb.isLime;
            ctx.strokeStyle = useLime
              ? 'rgba(212, 255, 36, ' + (isLight ? strength * 0.55 : strength * 0.8) + ')'
              : 'rgba(21, 88, 201, ' + strength + ')';
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(pb.x, pb.y);
            ctx.stroke();
          }
        }
      }

      // Animated light signal pulses firing across neural connections
      for (let s = 0; s < neuralSignals.length; s += 1) {
        const sig = neuralSignals[s];
        const na = renderedParticles[sig.a % renderedParticles.length];
        const nb = renderedParticles[sig.b % renderedParticles.length];
        if (!na || !nb) continue;
        if (!prefersReducedMotion) {
          sig.t += sig.speed;
          if (sig.t > 1) {
            sig.t = 0;
            sig.a = (sig.a + 3) % renderedParticles.length;
            sig.b = (sig.b + 5) % renderedParticles.length;
          }
        }
        const sx = na.x + (nb.x - na.x) * sig.t;
        const sy = na.y + (nb.y - na.y) * sig.t;
        ctx.fillStyle = sig.isLime
          ? isLight ? 'rgba(125, 160, 0, 0.72)' : 'rgba(212, 255, 36, 0.92)'
          : 'rgba(21, 88, 201, 0.92)';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lightweight neon cursor trail (desktop hover devices only)
      if (canHoverFine && !prefersReducedMotion && trailPoints.length > 0) {
        for (let t = trailPoints.length - 1; t >= 0; t -= 1) {
          const tp = trailPoints[t];
          tp.life -= 0.045;
          if (tp.life <= 0) {
            trailPoints.splice(t, 1);
            continue;
          }
          if (t > 0) {
            const prev = trailPoints[t - 1];
            ctx.strokeStyle = tp.isLime
              ? 'rgba(212, 255, 36, ' + (tp.life * 0.55).toFixed(3) + ')'
              : 'rgba(21, 88, 201, ' + (tp.life * 0.68).toFixed(3) + ')';
            ctx.lineWidth = tp.life * (tp.isLime ? 2.6 : 4);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(tp.x, tp.y);
            ctx.stroke();
          }
          if (tp.isLime) {
            ctx.fillStyle = 'rgba(212, 255, 36, ' + (tp.life * 0.72).toFixed(3) + ')';
            ctx.beginPath();
            ctx.arc(tp.x, tp.y, tp.life * 2.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (!prefersReducedMotion) {
        drift += 0.24;
      }
    }

    function loop() {
      if (!isPageVisible) return;
      drawFrame();
      animationFrameId = window.requestAnimationFrame(loop);
    }

    seedEntities();
    resizeCanvas();
    drawFrame();

    if (!prefersReducedMotion) {
      loop();
    }

    if (prefersReducedMotion && 'MutationObserver' in window) {
      const themeObserver = new MutationObserver(drawFrame);
      themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    }

    let resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        resizeCanvas();
        seedEntities();
        if (prefersReducedMotion) {
          drawFrame();
        }
      }, 120);
    });

    document.addEventListener('visibilitychange', function () {
      isPageVisible = !document.hidden;
      if (isPageVisible && !prefersReducedMotion) {
        loop();
      } else if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    });

    if (canHoverFine && !prefersReducedMotion) {
      window.addEventListener(
        'pointermove',
        function (event) {
          if (event.pointerType === 'touch') return;
          pointerX = (event.clientX / Math.max(1, width) - 0.5) * 2;
          pointerY = (event.clientY / Math.max(1, height) - 0.5) * 2;

          if (!pointerActive) {
            cursorSmoothX = event.clientX;
            cursorSmoothY = event.clientY;
            pointerActive = true;
          }
          cursorX = event.clientX;
          cursorY = event.clientY;

          trailCounter += 1;
          trailPoints.push({
            x: event.clientX,
            y: event.clientY,
            life: 1,
            isLime: trailCounter % 6 === 0
          });
          if (trailPoints.length > MAX_TRAIL_POINTS) {
            trailPoints.shift();
          }
        },
        { passive: true }
      );

      document.addEventListener('pointerleave', function () {
        pointerActive = false;
      });
    }
  }

  function initUniverseNodes() {
    const skillNodes = Array.from(document.querySelectorAll('.skill-node[data-circuit-target]'));
    const circuits = Array.from(document.querySelectorAll('.circuit-group[data-circuit]'));

    function highlightCircuit(circuitName, active) {
      circuits.forEach(function (group) {
        if (group.getAttribute('data-circuit') === circuitName) {
          group.classList.toggle('is-active-circuit', active);
        }
      });
    }

    skillNodes.forEach(function (node) {
      const circuitName = node.getAttribute('data-circuit-target');
      const message = node.getAttribute('data-node-message');

      node.addEventListener('mouseenter', function () {
        highlightCircuit(circuitName, true);
      });
      node.addEventListener('mouseleave', function () {
        highlightCircuit(circuitName, false);
      });
      node.addEventListener('focus', function () {
        highlightCircuit(circuitName, true);
      });
      node.addEventListener('blur', function () {
        highlightCircuit(circuitName, false);
      });
      node.addEventListener('click', function () {
        highlightCircuit(circuitName, true);
        if (message) {
          showToast(message);
        }
        window.setTimeout(function () {
          highlightCircuit(circuitName, false);
        }, 1800);
      });
    });
  }

  function initProjectModal() {
    const openBtn = document.getElementById('view-project-btn');
    const modal = document.getElementById('project-modal');
    const closeBtn = document.getElementById('project-modal-close');
    if (!openBtn || !modal) return;

    function setModalOpen(open) {
      if (open) {
        modal.hidden = false;
        window.requestAnimationFrame(function () {
          modal.classList.add('is-open');
        });
        if (closeBtn) {
          window.setTimeout(function () {
            closeBtn.focus();
          }, 80);
        }
      } else {
        modal.classList.remove('is-open');
        window.setTimeout(function () {
          if (!modal.classList.contains('is-open')) {
            modal.hidden = true;
          }
        }, 260);
        openBtn.focus();
      }
    }

    openBtn.addEventListener('click', function () {
      setModalOpen(true);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        setModalOpen(false);
      });
    }

    modal.addEventListener('click', function (event) {
      if (event.target === modal) {
        setModalOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) {
        setModalOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     11. INTERACTIVE 3D TILT, MAGNETIC NAVBAR & ABOUT PARALLAX
     ------------------------------------------------------------------------ */
  function initInteractiveEffects() {
    const canHoverFine =
      window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (prefersReducedMotion) return;

    // 1. About section scroll-linked parallax scrolling
    const aboutParallax = document.getElementById('about-parallax');
    const parallaxLayers = aboutParallax
      ? Array.from(aboutParallax.querySelectorAll('[data-parallax-layer]'))
      : [];

    if (aboutParallax && parallaxLayers.length > 0) {
      let parallaxTicking = false;

      function updateParallax() {
        const rect = aboutParallax.getBoundingClientRect();
        const viewportMid = window.innerHeight * 0.5;
        const delta = (rect.top + rect.height * 0.5 - viewportMid) / window.innerHeight;
        const clamped = Math.max(-1, Math.min(1, delta));

        parallaxLayers.forEach(function (layer) {
          const speed = layer.getAttribute('data-parallax-layer') === 'fast' ? -22 : 12;
          layer.style.setProperty('--parallax-y', (clamped * speed).toFixed(2) + 'px');
        });
        parallaxTicking = false;
      }

      window.addEventListener(
        'scroll',
        function () {
          if (!parallaxTicking) {
            parallaxTicking = true;
            window.requestAnimationFrame(updateParallax);
          }
        },
        { passive: true }
      );
      updateParallax();
    }

    if (!canHoverFine) return;

    // 2. Magnetic hover pull on navbar links, CTA buttons, and AI Voice Orb
    function attachMagnetic(el, strengthX, strengthY, desktopOnly) {
      el.addEventListener('pointermove', function (event) {
        if (desktopOnly && window.innerWidth < DESKTOP_BREAKPOINT) return;
        const rect = el.getBoundingClientRect();
        const relX = (event.clientX - (rect.left + rect.width * 0.5)) / Math.max(1, rect.width * 0.5);
        const relY = (event.clientY - (rect.top + rect.height * 0.5)) / Math.max(1, rect.height * 0.5);
        el.style.setProperty('--mag-x', (relX * strengthX).toFixed(2) + 'px');
        el.style.setProperty('--mag-y', (relY * strengthY).toFixed(2) + 'px');
      });

      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--mag-x', '0px');
        el.style.setProperty('--mag-y', '0px');
      });
    }

    navLinks.forEach(function (link) {
      attachMagnetic(link, 5, 3, true);
    });

    document.querySelectorAll('.btn').forEach(function (btn) {
      attachMagnetic(btn, 6, 4, false);
    });

    if (assistantToggle) {
      attachMagnetic(assistantToggle, 7, 7, false);
    }

    // 3. Smooth requestAnimationFrame-damped 3D perspective tilt + dynamic glass reflection
    function attachDynamicGlass(el, maxTilt, allowFlippedTilt) {
      let targetTiltX = 0;
      let targetTiltY = 0;
      let targetGlareX = 50;
      let targetGlareY = 50;
      let targetAlpha = 0;

      let curTiltX = 0;
      let curTiltY = 0;
      let curGlareX = 50;
      let curGlareY = 50;
      let curAlpha = 0;
      let rafId = null;

      function step() {
        const ease = 0.14;
        curTiltX += (targetTiltX - curTiltX) * ease;
        curTiltY += (targetTiltY - curTiltY) * ease;
        curGlareX += (targetGlareX - curGlareX) * ease;
        curGlareY += (targetGlareY - curGlareY) * ease;
        curAlpha += (targetAlpha - curAlpha) * ease;

        if (maxTilt > 0) {
          el.style.setProperty('--tilt-x', curTiltX.toFixed(2) + 'deg');
          el.style.setProperty('--tilt-y', curTiltY.toFixed(2) + 'deg');
        }
        el.style.setProperty('--glare-x', curGlareX.toFixed(1) + '%');
        el.style.setProperty('--glare-y', curGlareY.toFixed(1) + '%');
        el.style.setProperty('--glare-alpha', curAlpha.toFixed(3));

        const stillMoving =
          Math.abs(targetTiltX - curTiltX) > 0.04 ||
          Math.abs(targetTiltY - curTiltY) > 0.04 ||
          Math.abs(targetGlareX - curGlareX) > 0.15 ||
          Math.abs(targetGlareY - curGlareY) > 0.15 ||
          Math.abs(targetAlpha - curAlpha) > 0.01;

        if (stillMoving) {
          rafId = window.requestAnimationFrame(step);
        } else {
          rafId = null;
        }
      }

      function schedule() {
        if (rafId === null) {
          rafId = window.requestAnimationFrame(step);
        }
      }

      el.addEventListener('pointermove', function (event) {
        if (event.pointerType === 'touch') return;
        if (!allowFlippedTilt && el.classList.contains('is-flipped')) return;
        const rect = el.getBoundingClientRect();
        const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width)));
        const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / Math.max(1, rect.height)));

        targetTiltY = (px - 0.5) * maxTilt * 2;
        targetTiltX = (0.5 - py) * maxTilt * 2;
        targetGlareX = px * 100;
        targetGlareY = py * 100;
        targetAlpha = 1;
        schedule();
      });

      el.addEventListener('pointerleave', function () {
        targetTiltX = 0;
        targetTiltY = 0;
        targetAlpha = 0;
        schedule();
      });
    }

    // Store helper locally in IIFE scope so Contact cards created inside initCardFlips() reuse it
    attachDynamicGlassRef = attachDynamicGlass;

    document.querySelectorAll('.project-twin').forEach(function (card) {
      attachDynamicGlass(card, 4.8, false);
    });

    document.querySelectorAll('.skill-node').forEach(function (node) {
      // Allow live mouse-interactive 3D tilt + reflection on BOTH front and flipped back faces
      attachDynamicGlass(node, 16, true);
    });

    document.querySelectorAll('.cert-card-filled, .info-card').forEach(function (card) {
      attachDynamicGlass(card, 4.5, false);
    });

    document.querySelectorAll('.about-core').forEach(function (card) {
      // Gentle glassmorphism 3D tilt + moving light reflection without clashing with scroll parallax
      attachDynamicGlass(card, 2.8, false);
    });

    const contactFormEl = document.getElementById('contact-form');
    if (contactFormEl) {
      // Pure smooth rAF dynamic glass reflection on Contact Form (zero tilt so inputs stay steady)
      attachDynamicGlass(contactFormEl, 0, false);
    }

    document.querySelectorAll('.timeline-card').forEach(function (card) {
      // Live holographic light reflection tracks cursor on both Education faces
      attachDynamicGlass(card, 3.8, true);
    });

    const portraitStage = document.getElementById('portrait-tilt-stage');
    if (portraitStage) {
      // Smooth 3D perspective tilt + glass border highlight tracking cursor on profile photo frame
      attachDynamicGlass(portraitStage, 10, false);
    }
  }

  function initCertLightbox() {
    const modal = document.getElementById('cert-lightbox');
    const closeBtn = document.getElementById('cert-lightbox-close');
    const imgEl = document.getElementById('cert-lightbox-img');
    const titleEl = document.getElementById('cert-lightbox-title');
    const triggers = Array.from(document.querySelectorAll('[data-cert-src]'));
    if (!modal || !imgEl || triggers.length === 0) return;

    let lastTrigger = null;

    function closeLightbox() {
      modal.classList.remove('is-open');
      window.setTimeout(function () {
        if (!modal.classList.contains('is-open')) {
          modal.hidden = true;
        }
      }, 240);
      if (lastTrigger) {
        lastTrigger.focus();
      }
    }

    function openLightbox(trigger) {
      const src = trigger.getAttribute('data-cert-src');
      const title = trigger.getAttribute('data-cert-title') || 'Certificate Preview';
      if (!src) return;

      lastTrigger = trigger;
      imgEl.setAttribute('src', src);
      imgEl.setAttribute('alt', title);
      if (titleEl) {
        titleEl.textContent = title;
      }

      modal.hidden = false;
      window.requestAnimationFrame(function () {
        modal.classList.add('is-open');
      });
      if (closeBtn) {
        window.setTimeout(function () {
          closeBtn.focus();
        }, 80);
      }
    }

    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        openLightbox(btn);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeLightbox);
    }

    modal.addEventListener('click', function (event) {
      if (event.target === modal) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) {
        closeLightbox();
      }
    });
  }

  /* ------------------------------------------------------------------------
     12. PREMIUM 3D CARD FLIP ENGINE (SKILLS, PROJECT, EDUCATION, CERTIFICATES)
     ------------------------------------------------------------------------ */
  function initCardFlips() {
    // 1. Skills Cards — 3D Horizontal Flip (rotateY) to reveal descriptions
    document.querySelectorAll('.skill-node').forEach(function (card) {
      if (card.classList.contains('flip-enabled')) return;

      const titleEl = card.querySelector('.node-title');
      const subEl = card.querySelector('.node-sub');
      const titleText = titleEl ? titleEl.textContent.trim() : 'Skill';
      const rawMsg = card.getAttribute('data-node-message') || '';
      const detailText = rawMsg.includes('—')
        ? rawMsg.split('—').slice(1).join('—').trim()
        : subEl ? subEl.textContent.trim() : '';

      const inner = document.createElement('span');
      inner.className = 'flip-inner';

      const front = document.createElement('span');
      front.className = 'flip-face flip-front';
      while (card.firstChild) {
        front.appendChild(card.firstChild);
      }

      const back = document.createElement('span');
      back.className = 'flip-face flip-back';
      const backTitle = document.createElement('span');
      backTitle.className = 'flip-back-title';
      backTitle.textContent = titleText;
      const backDesc = document.createElement('span');
      backDesc.className = 'flip-back-text';
      backDesc.textContent = detailText;
      back.appendChild(backTitle);
      back.appendChild(backDesc);

      inner.appendChild(front);
      inner.appendChild(back);
      card.appendChild(inner);
      card.classList.add('flip-enabled');
      card.setAttribute('aria-pressed', 'false');

      card.addEventListener('click', function (event) {
        const next = !card.classList.contains('is-flipped');
        // Directional Mouse Interactive Flip: left half spins left (-180deg), right half spins right (+180deg)
        let flipAngle = 0;
        if (next) {
          if (event.detail > 0) {
            const rect = card.getBoundingClientRect();
            const clickedLeft = event.clientX < rect.left + rect.width / 2;
            flipAngle = clickedLeft ? -180 : 180;
          } else {
            flipAngle = 180;
          }
        }
        card.style.setProperty('--flip-y', flipAngle + 'deg');
        card.classList.toggle('is-flipped', next);
        card.setAttribute('aria-pressed', String(next));
      });
    });

    // 2. Education Cards — 3D Vertical Flip (rotateX) + Neon Glow Flip
    document.querySelectorAll('.timeline-card').forEach(function (card) {
      if (card.classList.contains('flip-enabled')) return;

      const topEl = card.querySelector('.timeline-top');
      const headingEl = card.querySelector('.timeline-heading');
      const subEl = card.querySelector('.timeline-sub');
      const detailEl = card.querySelector('.timeline-detail');
      const metaEl = card.querySelector('.edu-meta-grid');

      const inner = document.createElement('div');
      inner.className = 'flip-inner';

      const front = document.createElement('div');
      front.className = 'flip-face flip-front';
      if (topEl) front.appendChild(topEl);
      if (headingEl) front.appendChild(headingEl);
      if (subEl) front.appendChild(subEl);

      const hint = document.createElement('span');
      hint.className = 'flip-chip-hint';
      hint.textContent = 'Tap to flip for details';
      front.appendChild(hint);

      const back = document.createElement('div');
      back.className = 'flip-face flip-back';
      const backHeading = document.createElement('h3');
      backHeading.className = 'flip-back-title';
      backHeading.textContent = headingEl ? headingEl.textContent.trim() : 'Education Details';
      back.appendChild(backHeading);
      if (detailEl) {
        back.appendChild(detailEl);
      }
      if (metaEl) {
        back.appendChild(metaEl);
      }
      const backHint = document.createElement('span');
      backHint.className = 'flip-chip-hint';
      backHint.textContent = 'Tap to flip back';
      back.appendChild(backHint);

      inner.appendChild(front);
      inner.appendChild(back);
      card.appendChild(inner);
      card.classList.add('flip-enabled');
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-pressed', 'false');
      card.setAttribute('aria-label', 'Flip education card to view details');

      function toggleFlip() {
        const next = !card.classList.contains('is-flipped');
        if (card._eduFlipTimer) {
          clearTimeout(card._eduFlipTimer);
        }
        // Replay bright holographic moving light reflection on every reveal
        card.classList.remove('is-flipping');
        void card.offsetWidth;
        card.classList.add('is-flipping');
        card.classList.toggle('is-flipped', next);
        card.setAttribute('aria-pressed', String(next));

        card._eduFlipTimer = setTimeout(function () {
          card.classList.remove('is-flipping');
        }, 900);
      }

      card.addEventListener('click', toggleFlip);
      card.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggleFlip();
        }
      });
    });

    // 3. Certificate Cards — 3D Flip & Zoom (keeping Lightbox button working cleanly)
    document.querySelectorAll('.cert-card-filled').forEach(function (card) {
      if (card.classList.contains('flip-enabled')) return;

      const imgBtn = card.querySelector('.cert-img-btn');
      const bodyEl = card.querySelector('.cert-body');
      const tagEl = bodyEl ? bodyEl.querySelector('.cert-tag') : null;
      const titleEl = bodyEl ? bodyEl.querySelector('h3') : null;
      const metaEl = bodyEl ? bodyEl.querySelector('.cert-meta') : null;
      const descEl = bodyEl ? bodyEl.querySelector('.cert-desc') : null;
      const viewBtn = bodyEl ? bodyEl.querySelector('.text-link-btn') : null;

      const inner = document.createElement('div');
      inner.className = 'flip-inner';

      const front = document.createElement('div');
      front.className = 'flip-face flip-front';
      if (imgBtn) front.appendChild(imgBtn);
      if (tagEl) front.appendChild(tagEl);
      if (titleEl) front.appendChild(titleEl);

      const frontRow = document.createElement('div');
      frontRow.className = 'flip-action-row';
      const flipToBackBtn = document.createElement('button');
      flipToBackBtn.type = 'button';
      flipToBackBtn.className = 'flip-chip-hint';
      flipToBackBtn.textContent = 'Flip Details';
      frontRow.appendChild(flipToBackBtn);
      front.appendChild(frontRow);

      const back = document.createElement('div');
      back.className = 'flip-face flip-back';
      const backTitle = document.createElement('h3');
      backTitle.className = 'flip-back-title';
      backTitle.textContent = titleEl ? titleEl.textContent.trim() : 'Certificate';
      back.appendChild(backTitle);
      if (metaEl) back.appendChild(metaEl);
      if (descEl) back.appendChild(descEl);

      const backRow = document.createElement('div');
      backRow.className = 'flip-action-row';
      if (viewBtn) {
        viewBtn.className = 'btn btn-primary btn-sm';
        viewBtn.textContent = 'Zoom Full Size';
        backRow.appendChild(viewBtn);
      }
      const flipToFrontBtn = document.createElement('button');
      flipToFrontBtn.type = 'button';
      flipToFrontBtn.className = 'btn btn-secondary btn-sm';
      flipToFrontBtn.textContent = 'Flip Back';
      backRow.appendChild(flipToFrontBtn);
      back.appendChild(backRow);

      inner.appendChild(front);
      inner.appendChild(back);
      card.textContent = '';
      card.appendChild(inner);
      card.classList.add('flip-enabled');

      flipToBackBtn.setAttribute('aria-expanded', 'false');

      function setCertFlipped(nextState) {
        if (card._flipTimer) {
          clearTimeout(card._flipTimer);
        }
        // Reset tilt/glare smoothly before spinning
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
        card.style.setProperty('--glare-alpha', '0');

        // Re-trigger dual blue + lime neon glow burst animation on every flip
        card.classList.remove('is-flipping');
        void card.offsetWidth;
        card.classList.add('is-flipping');
        card.classList.toggle('is-flipped', nextState);
        flipToBackBtn.setAttribute('aria-expanded', String(nextState));

        card._flipTimer = setTimeout(function () {
          card.classList.remove('is-flipping');
        }, 860);
      }

      flipToBackBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        setCertFlipped(true);
      });

      flipToFrontBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        setCertFlipped(false);
      });

      // Allow tapping/clicking card body (outside buttons/image lightbox) to trigger Neon Glow Flip
      card.addEventListener('click', function (event) {
        if (event.target.closest('button, a')) return;
        setCertFlipped(!card.classList.contains('is-flipped'));
      });
    });

    // 4. Project Card — 3D Perspective Flip revealing full details & features
    const projectCard = document.querySelector('.project-twin');
    if (projectCard && !projectCard.classList.contains('flip-enabled')) {
      const actionsRow = projectCard.querySelector('.project-actions');
      const titleText = projectCard.querySelector('.project-title')
        ? projectCard.querySelector('.project-title').textContent.trim()
        : 'AI Digital Twin';
      const overviewText = projectCard.querySelector('.project-overview')
        ? projectCard.querySelector('.project-overview').textContent.trim()
        : '';
      const featuresList = projectCard.querySelector('.feature-list');
      const tagsGroup = projectCard.querySelector('.tag-group');

      const inner = document.createElement('div');
      inner.className = 'flip-inner';

      const front = document.createElement('div');
      front.className = 'flip-face flip-front';
      while (projectCard.firstChild) {
        front.appendChild(projectCard.firstChild);
      }

      const back = document.createElement('div');
      back.className = 'flip-face flip-back';
      const backKicker = document.createElement('span');
      backKicker.className = 'flip-chip-hint';
      backKicker.textContent = 'Project Architecture Overview';
      const backTitle = document.createElement('h3');
      backTitle.className = 'flip-back-title';
      backTitle.textContent = titleText;
      const backOverview = document.createElement('p');
      backOverview.className = 'flip-back-text';
      backOverview.textContent = overviewText;

      back.appendChild(backKicker);
      back.appendChild(backTitle);
      back.appendChild(backOverview);
      if (featuresList) back.appendChild(featuresList.cloneNode(true));
      if (tagsGroup) back.appendChild(tagsGroup.cloneNode(true));

      const backActions = document.createElement('div');
      backActions.className = 'project-actions';
      const flipBackBtn = document.createElement('button');
      flipBackBtn.type = 'button';
      flipBackBtn.className = 'btn btn-secondary btn-sm';
      flipBackBtn.textContent = 'Flip Back';
      backActions.appendChild(flipBackBtn);
      back.appendChild(backActions);

      if (actionsRow) {
        const flipFrontBtn = document.createElement('button');
        flipFrontBtn.type = 'button';
        flipFrontBtn.className = 'btn btn-secondary btn-sm';
        flipFrontBtn.textContent = '3D Flip Details';
        actionsRow.appendChild(flipFrontBtn);

        flipFrontBtn.addEventListener('click', function () {
          projectCard.style.setProperty('--tilt-x', '0deg');
          projectCard.style.setProperty('--tilt-y', '0deg');
          projectCard.style.setProperty('--glare-alpha', '0');
          projectCard.classList.add('is-flipped');
        });
      }

      flipBackBtn.addEventListener('click', function () {
        projectCard.classList.remove('is-flipped');
      });

      inner.appendChild(front);
      inner.appendChild(back);
      projectCard.appendChild(inner);
      projectCard.classList.add('flip-enabled');
    }

    // 5. Contact Cards — 3D Horizontal Flip (left-to-right rotateY revealing backside content & real link)
    const contactBackNotes = {
      github: 'Explore code repositories, ML experiments, and project source code.',
      linkedin: 'Connect professionally for AI & Data Science internships and opportunities.',
      instagram: 'Follow updates and connect directly on Instagram.',
      email: 'Send a direct email for collaborations, internships, or placements.',
      phone: 'Reach out directly via phone call.'
    };

    document.querySelectorAll('.contact-cards-grid .channel-card').forEach(function (origCard) {
      if (origCard.classList.contains('flip-enabled')) return;

      const href = origCard.getAttribute('href') || '#';
      const target = origCard.getAttribute('target');
      const rel = origCard.getAttribute('rel');
      const ariaLabel = origCard.getAttribute('aria-label') || '';

      const iconEl = origCard.querySelector('.channel-icon');
      const infoEl = origCard.querySelector('.channel-info');
      const badgeEl = origCard.querySelector('.channel-badge');
      const titleText = infoEl && infoEl.querySelector('h3') ? infoEl.querySelector('h3').textContent.trim() : 'Contact';
      const valueText = infoEl && infoEl.querySelector('p') ? infoEl.querySelector('p').textContent.trim() : '';
      const badgeText = badgeEl ? badgeEl.textContent.trim() : 'Open';
      const noteKey = titleText.toLowerCase();
      const noteText = contactBackNotes[noteKey] || 'Connect directly using the link below.';

      const wrapper = document.createElement('div');
      wrapper.className = 'channel-card flip-enabled';

      const inner = document.createElement('div');
      inner.className = 'flip-inner';

      // Front Face
      const front = document.createElement('div');
      front.className = 'flip-face flip-front';
      if (iconEl) front.appendChild(iconEl);
      if (infoEl) front.appendChild(infoEl);
      const hint = document.createElement('span');
      hint.className = 'channel-badge';
      hint.setAttribute('aria-hidden', 'true');
      hint.textContent = badgeText;
      front.appendChild(hint);

      // Back Face
      const back = document.createElement('div');
      back.className = 'flip-face flip-back';

      const backTitle = document.createElement('h3');
      backTitle.className = 'flip-back-title';
      backTitle.textContent = titleText;

      const backDesc = document.createElement('p');
      backDesc.className = 'channel-back-desc';
      backDesc.textContent = noteText;

      const backValue = document.createElement('p');
      backValue.className = 'channel-back-value';
      backValue.textContent = valueText;

      const actions = document.createElement('div');
      actions.className = 'channel-back-actions';

      const actionLink = document.createElement('a');
      actionLink.href = href;
      actionLink.className = 'btn btn-primary btn-sm channel-action-link';
      actionLink.textContent = badgeText;
      if (target) actionLink.setAttribute('target', target);
      if (rel) actionLink.setAttribute('rel', rel);
      if (ariaLabel) actionLink.setAttribute('aria-label', ariaLabel);

      actions.appendChild(actionLink);
      back.appendChild(backTitle);
      back.appendChild(backDesc);
      if (valueText) back.appendChild(backValue);
      back.appendChild(actions);

      inner.appendChild(front);
      inner.appendChild(back);
      wrapper.appendChild(inner);

      // Tap / click toggles horizontal flip on touch & desktop (action link navigates normally)
      wrapper.addEventListener('click', function (event) {
        if (event.target.closest('a')) return;
        wrapper.classList.toggle('is-flipped');
      });

      origCard.parentNode.replaceChild(wrapper, origCard);
    });
  }

  function initCertLiveParallax() {
    const section = document.getElementById('certifications');
    const bg = document.getElementById('cert-live-bg');
    if (!section || !bg) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (prefersReduced || !finePointer) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    function tick() {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      bg.style.setProperty('--cert-px', currentX.toFixed(2) + 'px');
      bg.style.setProperty('--cert-py', currentY.toFixed(2) + 'px');

      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function schedule() {
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    }

    section.addEventListener('pointermove', function (event) {
      const rect = section.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      targetX = nx * 26;
      targetY = ny * 20;
      schedule();
    });

    section.addEventListener('pointerleave', function () {
      targetX = 0;
      targetY = 0;
      schedule();
    });
  }

  function initHeroWavesParallax() {
    const heroSection = document.getElementById('home');
    const wavesWrap = document.getElementById('hero-energy-waves');
    if (!heroSection || !wavesWrap) return;

    const finePointer =
      window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (prefersReducedMotion || !finePointer) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = null;

    function tick() {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      wavesWrap.style.setProperty('--hw-px', curX.toFixed(2) + 'px');
      wavesWrap.style.setProperty('--hw-py', curY.toFixed(2) + 'px');

      if (Math.abs(targetX - curX) > 0.05 || Math.abs(targetY - curY) > 0.05) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function schedule() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    heroSection.addEventListener(
      'pointermove',
      function (event) {
        if (event.pointerType === 'touch') return;
        const rect = heroSection.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const ny = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        targetX = nx * 34;
        targetY = ny * 22;
        schedule();
      },
      { passive: true }
    );

    heroSection.addEventListener('pointerleave', function () {
      targetX = 0;
      targetY = 0;
      schedule();
    });
  }

  let attachDynamicGlassRef = null;

  initDigitalWorldCanvas();
  initUniverseNodes();
  initProjectModal();
  initInteractiveEffects();
  initCertLightbox();
  initCertLiveParallax();
  initHeroWavesParallax();
  initCardFlips();

  // Attach dynamic rAF glass reflection to the Contact flip wrappers created by initCardFlips()
  if (typeof attachDynamicGlassRef === 'function') {
    document.querySelectorAll('.contact-cards-grid .channel-card.flip-enabled').forEach(function (card) {
      attachDynamicGlassRef(card, 0, false);
    });
  }
})();
