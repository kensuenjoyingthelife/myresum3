(() => {
  const section = document.getElementById('about');
  if (!section) return;

  const DETAILS = {
    // 01 · WORK EXPERIENCE
    'Graphic Design': {
      cat: 'WORK EXPERIENCE', accent: '#2dd4bf', meta: '8 Years · Local & International Clients',
      desc: 'Eight years of hands-on experience designing branding assets, marketing visuals, and custom graphics for both local and international clients.'
    },
    'Video Editing': {
      cat: 'WORK EXPERIENCE', accent: '#2dd4bf', meta: '5 Years · Local & International Clients',
      desc: 'Five years of editing engaging videos, promotional reels, and digital content tailored for diverse local and international audiences.'
    },
    'Freelance Developer': {
      cat: 'WORK EXPERIENCE', accent: '#2dd4bf', meta: '1 Year · Independent Projects',
      desc: 'One year of building responsive websites, booking systems, and custom web applications directly for real-world clients.'
    },
    'Esports Player': {
      cat: 'WORK EXPERIENCE', accent: '#2dd4bf', meta: '6 Years · Local, International & E-Palarong Pambansa',
      desc: 'Six years of competitive esports experience across local and international teams, including representing Rodriguez, Rizal in the E-Palarong Pambansa.'
    },
    'Social Media Manager': {
      cat: 'WORK EXPERIENCE', accent: '#2dd4bf', meta: '6 Months · Two Content Creators',
      desc: 'Managed social media growth, content scheduling, and audience engagement for two content creators over a combined six months.'
    },
    'Online Business Admin': {
      cat: 'WORK EXPERIENCE', accent: '#2dd4bf', meta: '4 Months · Clothing Brand',
      desc: 'Handled daily online store operations, customer inquiries, order coordination, and page management for a clothing brand for four months.'
    },
    'Esports Manager': {
      cat: 'WORK EXPERIENCE', accent: '#2dd4bf', meta: '7 Months · Multiple Teams',
      desc: 'Coordinated team schedules, tournament registrations, scrims, and roster operations across multiple esports teams for seven months.'
    },

    // 02 · SCHOOL JOURNEY
    'C++': {
      cat: 'SCHOOL JOURNEY · CDM BSIT', accent: '#fbbf24', meta: 'First-Year College',
      desc: 'Built a strong foundation in programming logic, control structures, and core problem-solving during my first year in BSIT.'
    },
    'C Sharp (C#)': {
      cat: 'SCHOOL JOURNEY · CDM BSIT', accent: '#fbbf24', meta: 'Second-Year College',
      desc: 'Learned object-oriented programming principles and structured application development in my second year of college.'
    },
    'HTML': {
      cat: 'SCHOOL JOURNEY · CDM BSIT', accent: '#fbbf24', meta: 'Second-Year College',
      desc: 'Mastered semantic webpage structure and clean document architecture as the foundation of web development in my second year.'
    },
    'CSS': {
      cat: 'SCHOOL JOURNEY · CDM BSIT', accent: '#fbbf24', meta: 'Second-Year College',
      desc: 'Developed strong layout, styling, and responsive design skills to turn plain structures into polished interfaces in my second year.'
    },
    'JavaScript (JS)': {
      cat: 'SCHOOL JOURNEY · CDM BSIT', accent: '#fbbf24', meta: 'Second-Year College',
      desc: 'Learned client-side scripting, DOM manipulation, and interactive browser behavior during my second year of college.'
    },
    'API': {
      cat: 'SCHOOL JOURNEY · CDM BSIT', accent: '#fbbf24', meta: 'Fourth-Year College · Postman',
      desc: 'Tested, documented, and integrated RESTful APIs using Postman in my fourth year to connect frontend interfaces with backend services.'
    },
    'MySQL': {
      cat: 'SCHOOL JOURNEY · CDM BSIT', accent: '#fbbf24', meta: 'Second-Year College',
      desc: 'Learned relational database design, SQL queries, and structured data storage using MySQL in my second year.'
    },
    'NoSQL': {
      cat: 'SCHOOL JOURNEY · CDM BSIT', accent: '#fbbf24', meta: 'Third-Year College',
      desc: 'Explored flexible document-based databases in my third year for handling modern, scalable application data.'
    },
    'Database Management': {
      cat: 'SCHOOL JOURNEY · CDM BSIT', accent: '#fbbf24', meta: 'Third-Year College',
      desc: 'Studied normalization, indexing, data integrity, and efficient database administration practices during my third year.'
    },

    // 03 · SELF LEARNING (Plain, clear English anyone can understand)
    'React': {
      cat: 'SELF LEARNING', accent: '#60a5fa', meta: 'Interactive Website Design',
      desc: 'I learned React so I can build websites that feel fast, smooth, and responsive—just like the modern apps people use every day.'
    },
    'Next.js': {
      cat: 'SELF LEARNING', accent: '#60a5fa', meta: 'Fast & Reliable Websites',
      desc: 'I studied Next.js so the websites I create load almost instantly and are easier for people to find on Google.'
    },
    'TypeScript': {
      cat: 'SELF LEARNING', accent: '#60a5fa', meta: 'Error-Free Development',
      desc: 'I learned TypeScript to catch mistakes before a website goes live, making my work more reliable and easier to maintain.'
    },
    'Tailwind CSS': {
      cat: 'SELF LEARNING', accent: '#60a5fa', meta: 'Clean Visual Styling',
      desc: 'I use Tailwind CSS to design neat, well-balanced pages that look great on both computers and mobile phones.'
    },
    'JavaScript': {
      cat: 'SELF LEARNING', accent: '#60a5fa', meta: 'Interactive Features',
      desc: 'I practiced JavaScript beyond school so I can bring websites to life with smooth animations, clickable features, and real-time updates.'
    },
    'Node.js': {
      cat: 'SELF LEARNING', accent: '#60a5fa', meta: 'Behind-the-Scenes Engine',
      desc: 'I learned Node.js to handle the behind-the-scenes work that keeps a website running, such as processing forms and saving requests.'
    },
    'Supabase': {
      cat: 'SELF LEARNING', accent: '#60a5fa', meta: 'Accounts & Data Storage',
      desc: 'I use Supabase to safely store information—like user accounts, bookings, and records—and keep everything updated in real time.'
    },
    'Firebase': {
      cat: 'SELF LEARNING', accent: '#60a5fa', meta: 'Online Hosting & Live Data',
      desc: 'I learned Firebase to quickly publish apps online, manage user logins, and save data securely in the cloud.'
    },
    'Security': {
      cat: 'SELF LEARNING', accent: '#60a5fa', meta: 'Protecting Users & Data',
      desc: 'I studied website security so that private information, passwords, and business records stay safe from unauthorized access.'
    },
    'Expo Go': {
      cat: 'SELF LEARNING', accent: '#60a5fa', meta: 'Mobile App Building',
      desc: 'I learned Expo Go so I can build and test mobile apps directly on a real phone and see changes right away.'
    },
    'Android Studio': {
      cat: 'SELF LEARNING', accent: '#60a5fa', meta: 'Android App Preparation',
      desc: 'I use Android Studio to test how my mobile apps perform and prepare them for installation on Android phones.'
    },

    // 04 · TOOLS
    'OpenAI': {
      cat: 'TOOLS · AI WORKFLOW', accent: '#fb7185', meta: 'Quick Everyday Tasks',
      desc: 'My go-to assistant for fast everyday tasks, quick research, and drafting clean copy efficiently.'
    },
    'Claude': {
      cat: 'TOOLS · AI WORKFLOW', accent: '#fb7185', meta: 'Complex Analysis & Architecture',
      desc: 'Used for complex problem-solving, structuring logical conditions, and breaking down deep analysis into clear executable plans.'
    },
    'Antigravity': {
      cat: 'TOOLS · AI WORKFLOW', accent: '#fb7185', meta: 'Full-Stack Implementation',
      desc: 'My primary build partner for turning planned concepts into working frontend interfaces and backend systems.'
    },
    'CapCut': {
      cat: 'TOOLS · VIDEO PRODUCTION', accent: '#fb7185', meta: 'Promos, Vlogs & Trailers',
      desc: 'Used to edit promotional videos, trailers, vlogs, and engaging social media content with crisp pacing.'
    },
    'Canva': {
      cat: 'TOOLS · DESIGN', accent: '#fb7185', meta: 'Branding & Social Media Assets',
      desc: 'Used to design clean templates, posters, public announcements, and promotional graphics rapidly.'
    },
    'Google Flow': {
      cat: 'TOOLS · AI MEDIA', accent: '#fb7185', meta: 'AI Video Generation',
      desc: 'Used to generate creative AI-powered video visuals and motion concepts for digital projects.'
    },
    'Codex': {
      cat: 'TOOLS · AI WORKFLOW', accent: '#fb7185', meta: 'Daily Coding Alternative',
      desc: 'Used as a reliable alternative coding assistant for daily development tasks and quick code iterations.'
    },
    'Grok': {
      cat: 'TOOLS · IDEATION', accent: '#fb7185', meta: 'Brainstorming & Concepts',
      desc: 'Used for brainstorming fresh ideas, exploring angles, and sparking creative project concepts.'
    },
    'Git & GitHub': {
      cat: 'TOOLS · VERSION CONTROL', accent: '#fb7185', meta: 'Versioning & Deployment',
      desc: 'Used to track every code change with Git and push repositories to GitHub for safe backup and seamless deployment.'
    }
  };

  // Create reusable modal overlay
  const modal = document.createElement('div');
  modal.className = 'ab-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.innerHTML = `
    <div class="ab-modal-backdrop"></div>
    <div class="ab-modal-card">
      <button type="button" class="ab-modal-close" aria-label="Close details">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
      </button>
      <p class="ab-m-cat"><i></i><span></span></p>
      <h3 class="ab-m-title"></h3>
      <p class="ab-m-meta"></p>
      <p class="ab-m-desc"></p>
      <div class="ab-m-nav">
        <button type="button" class="ab-m-btn" data-dir="-1" aria-label="Previous item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <button type="button" class="ab-m-btn" data-dir="1" aria-label="Next item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      </div>
    </div>`;
  document.body.appendChild(modal);

  const mCard = modal.querySelector('.ab-modal-card');
  const mCat = modal.querySelector('.ab-m-cat span');
  const mTitle = modal.querySelector('.ab-m-title');
  const mMeta = modal.querySelector('.ab-m-meta');
  const mDesc = modal.querySelector('.ab-m-desc');

  let currentList = [];
  let currentIndex = 0;

  function showItem(idx) {
    currentIndex = (idx + currentList.length) % currentList.length;
    const key = currentList[currentIndex];
    const info = DETAILS[key];
    if (!info) return;
    mCard.style.setProperty('--accent', info.accent);
    mCat.textContent = info.cat;
    mTitle.textContent = key;
    mMeta.textContent = info.meta;
    mDesc.textContent = info.desc;
    modal.classList.add('open');
  }

  function close() {
    modal.classList.remove('open');
  }

  // Hover tooltip (no click needed on desktop; smart flip near right/bottom edge)
  const tip = document.createElement('div');
  tip.className = 'ab-tip';
  document.body.appendChild(tip);

  // Bind hover + click on all .ab-item rows
  section.querySelectorAll('.ab-card').forEach((card) => {
    const items = Array.from(card.querySelectorAll('.ab-item'));
    const keys = items.map((li) => li.textContent.trim());
    items.forEach((li, i) => {
      li.setAttribute('role', 'button');
      li.setAttribute('tabindex', '0');
      const key = keys[i];
      const info = DETAILS[key];

      li.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch' || !info) return;
        tip.style.setProperty('--accent', info.accent);
        tip.innerHTML = `<div class="ab-tip-head"><i></i><span>${key}</span></div><div class="ab-tip-meta">${info.meta}</div><div class="ab-tip-desc">${info.desc}</div>`;
        const r = li.getBoundingClientRect();
        const tipW = 280;
        const left = r.right + 12 + tipW > window.innerWidth ? Math.max(12, r.left - tipW - 12) : r.right + 12;
        const top = Math.min(window.innerHeight - 170, Math.max(12, r.top - 8));
        tip.style.left = left + 'px';
        tip.style.top = top + 'px';
        tip.classList.add('on');
      });
      li.addEventListener('pointerleave', () => tip.classList.remove('on'));

      const open = () => { tip.classList.remove('on'); currentList = keys; showItem(i); };
      li.addEventListener('click', open);
      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
  });

  modal.querySelector('.ab-modal-backdrop').addEventListener('click', close);
  modal.querySelector('.ab-modal-close').addEventListener('click', close);
  modal.querySelectorAll('.ab-m-btn').forEach((btn) => {
    btn.addEventListener('click', () => showItem(currentIndex + Number(btn.dataset.dir)));
  });
  window.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') showItem(currentIndex + 1);
    if (e.key === 'ArrowLeft') showItem(currentIndex - 1);
  });
})();
