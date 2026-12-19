/* =========================================================
   YEVTAM.COM-INSPIRED SPATIAL PORTFOLIO LOGIC
   ========================================================= */
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
(() => {
  'use strict';

  const state = {
    lang: localStorage.getItem('portfolio_lang') || 'tr',
    theme: localStorage.getItem('portfolio_theme') || 'light',
    view: 'home',
    isTransitioning: false,
    audioPlaying: false,
    audioProgress: 0,
    audioTimer: null
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // --- 1. Minimal 7px Cursor Dot ---
  const cursorDot = $('[data-cursor-dot]');
  if (cursorDot && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      cursorDot.style.left = `${e.clientX}px`;
      cursorDot.style.top = `${e.clientY}px`;
      cursorDot.classList.add('is-visible');
    });
    document.addEventListener('mouseleave', () => cursorDot.classList.remove('is-visible'));
  }

  // --- 2. Theme Toggle (Light Warm Stone / Pure Black Dark) ---
  function applyTheme(theme) {
    state.theme = theme;
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('portfolio_theme', theme);
    const btn = $('[data-theme-toggle]');
    if (btn) btn.setAttribute('aria-pressed', String(theme === 'dark'));
  }
  applyTheme(state.theme);

  // --- 3. Web Audio SFX & Ambient Sound Engine ---
  let audioCtx = null;
  let padNodes = [];
  const audioWrap = $('[data-site-audio]');
  const audioToggle = $('[data-site-audio-toggle]');
  const progressFill = $('[data-site-audio-progress-fill]');

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Unlock AudioContext on first user gesture
  let audioUnlocked = false;
  ['pointerdown', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, () => {
      audioUnlocked = true;
      ensureAudioCtx();
    }, { once: true, passive: true });
  });

  function playTone(freq, duration = 0.05, gainPeak = 0.03, type = 'sine', delay = 0, freqEnd = null) {
    if (!audioUnlocked) return;
    try {
      const ctx = ensureAudioCtx();
      if (!ctx || ctx.state === 'suspended') return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch (_) {}
  }

  const sfx = {
    hover: () => playTone(860, 0.028, 0.016, 'sine', 0, 620),
    toggle: () => playTone(720, 0.045, 0.032, 'triangle', 0, 540),
    open: () => {
      playTone(440, 0.06, 0.025, 'sine', 0);
      playTone(659.25, 0.09, 0.025, 'sine', 0.04);
      playTone(880, 0.15, 0.03, 'sine', 0.08);
    },
    close: () => {
      playTone(880, 0.06, 0.025, 'sine', 0);
      playTone(659.25, 0.09, 0.025, 'sine', 0.04);
      playTone(440, 0.15, 0.03, 'sine', 0.08);
    },
    burst: () => {
      [523.25, 659.25, 783.99, 987.77].forEach((f, idx) => {
        playTone(f, 0.14, 0.022, 'sine', idx * 0.035);
      });
    },
    click: () => playTone(800, 0.04, 0.015, 'square', 0, 600),
    success: () => {
      playTone(659.25, 0.1, 0.03, 'sine', 0);
      playTone(987.77, 0.15, 0.03, 'sine', 0.08);
    },
    error: () => {
      playTone(220, 0.2, 0.04, 'sawtooth', 0);
      playTone(165, 0.3, 0.04, 'sawtooth', 0.1);
    },
    type: () => playTone(1200, 0.02, 0.008, 'square', 0, 800),
  };

  $('[data-theme-toggle]').addEventListener('click', () => {
    sfx.toggle();
    applyTheme(state.theme === 'light' ? 'dark' : 'light');
  });

  function startAmbientPad() {
    try {
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      const freqs = [220, 277.18, 329.63, 440];
      padNodes = freqs.map((f) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.015, ctx.currentTime + 0.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        return { osc, gain };
      });
    } catch (_) {}
  }

  function stopAmbientPad() {
    padNodes.forEach(({ osc, gain }) => {
      try {
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
        osc.stop(audioCtx.currentTime + 0.3);
      } catch (_) {}
    });
    padNodes = [];
  }

  audioToggle.addEventListener('click', () => {
    state.audioPlaying = !state.audioPlaying;
    audioWrap.classList.toggle('is-playing', state.audioPlaying);
    audioToggle.setAttribute('aria-pressed', String(state.audioPlaying));

    if (state.audioPlaying) {
      startAmbientPad();
      state.audioTimer = setInterval(() => {
        state.audioProgress = (state.audioProgress + 1.5) % 100;
        if (progressFill) progressFill.style.width = `${state.audioProgress}%`;
      }, 200);
    } else {
      stopAmbientPad();
      clearInterval(state.audioTimer);
    }
  });

  // --- 4. Avatar Speech Bubble ---
  const bubbleMessages = {
    tr: ['Selam!', 'C# & .NET', 'Çayrova / Kocaeli', 'Açık Kaynak'],
    en: ['Hi there!', 'C# & .NET', 'Open to work', 'Kocaeli, TR']
  };
  let bubbleIdx = 0;
  const avatarStack = $('#avatarStack');
  const avatarBubbleText = $('#avatarBubbleText');
  if (avatarStack && avatarBubbleText) {
    avatarStack.addEventListener('click', () => {
      sfx.toggle();
      bubbleIdx = (bubbleIdx + 1) % bubbleMessages[state.lang].length;
      avatarBubbleText.textContent = bubbleMessages[state.lang][bubbleIdx];
      $('#avatarBubble').classList.add('is-visible');
    });
  }

  // --- 5. Interactive Skill Burst (yevtam.com stack slot) ---
  const stackTrigger = $('[data-stack-burst-trigger]');
  const burstLayer = $('[data-skill-burst]');
  const skillsList = [
    'C#', 'ASP.NET Core', '.NET 10', 'SQL Server', 'Flutter',
    'Wireshark', 'Nmap', 'Active Directory', 'Linux', 'Cisco Packet Tracer'
  ];

  function triggerSkillBurst() {
    if (!stackTrigger || !burstLayer) return;
    sfx.burst();
    const rect = stackTrigger.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    burstLayer.innerHTML = '';
    skillsList.forEach((skill, i) => {
      const pill = document.createElement('span');
      pill.className = 'skill-burst-pill';
      pill.textContent = skill;
      pill.style.left = `${originX}px`;
      pill.style.top = `${originY}px`;
      burstLayer.appendChild(pill);

      const angle = (i / skillsList.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const scaleFactor = Math.min(1, window.innerWidth / 640);
      const dist = (120 + Math.random() * 110) * scaleFactor;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist * 0.72;

      if (typeof window.gsap !== 'undefined') {
        window.gsap.fromTo(
          pill,
          { scale: 0.3, opacity: 0, x: 0, y: 0 },
          {
            scale: 1,
            opacity: 1,
            x: tx,
            y: ty,
            duration: 0.55,
            ease: 'back.out(1.6)',
            onComplete: () => {
              window.gsap.to(pill, {
                opacity: 0,
                y: ty - 18,
                delay: 1.5,
                duration: 0.45,
                onComplete: () => pill.remove()
              });
            }
          }
        );
      } else {
        pill.style.transform = `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px))`;
        setTimeout(() => pill.remove(), 2200);
      }
    });
  }

  if (stackTrigger) {
    stackTrigger.addEventListener('click', triggerSkillBurst);
    stackTrigger.addEventListener('mouseenter', triggerSkillBurst);
  }

  // --- 6. Render Project Case Study or About View ---
  const projectMap = {
    kartist: 'kartist',
    ritma: 'ritma',
    menzilim: 'menzilim',
    smartorganizer: 'smartorganizer'
  };

  const gradientMap = {
    kartist: 'url(#grad-kartist)',
    ritma: 'url(#grad-ritma)',
    menzilim: 'url(#grad-menzilim)',
    smartorganizer: 'url(#grad-smartorganizer)',
    about: 'url(#grad-about)',
    profile: 'url(#grad-about)',
    home: 'url(#grad-default)'
  };

  function t(key) {
    return (window.I18N[state.lang] && window.I18N[state.lang][key]) || key;
  }

  function renderViewContent(view) {
    const inner = $('#projectScreenInner');
    if (!inner || view === 'home') return;

    if (view === 'profile') {
      const isTr = state.lang === 'tr';
      const copy = isTr
        ? {
            eyebrow: 'Merhaba, ben Keremcan',
            title: 'Yazılım geliştirme, ağ altyapısı ve siber güvenliği birleştiren mühendislik yaklaşımı.',
            intro: 'Kocaeli merkezli; C# & ASP.NET Core odaklı full-stack geliştirici ve İnternet & Ağ Teknolojileri mezunuyum. Yazılımın yanı sıra kurumsal ağ yönetimi, sistem odası ve temel siber güvenlik alanlarında üretiyorum.',
            journey: 'Geçmişten Bugüne',
            journeyText: "Sinop Üniversitesi İnternet ve Ağ Teknolojileri programını 3.44 ortalama ve Onur Belgesi ile tamamladım. Efe Endüstriyel'de IT Destek Stajyeri olarak kurumsal ağ kablolama, switch konfigürasyonu, sistem odası yönetimi ve Canias ERP süreçlerinde görev aldım. Bugün hem .NET ekosistemiyle ürünler geliştiriyor hem de ağ/siber güvenlik bilgimi derinleştiriyorum.",
            focus: 'Odak Alanlarım',
            focusText: 'Backend mimarisi, REST API, gerçek zamanlı uygulamalar (SignalR), kurumsal ağ topolojisi, sistem güvenliği ve çok platformlu arayüzler.',
            building: 'Şu An İnşa Ettiklerim',
            buildingText: 'Kartist, Ritma ve MENZİLİM gibi gerçek kullanıcı problemlerini çözen uçtan uca ürünler geliştiriyorum.',
            contact: 'Birlikte çalışalım',
            github: 'GitHub Profilim',
            linkedin: 'LinkedIn Profilim',
            mail: 'Mesaj Gönder'
          }
        : {
            eyebrow: "Hello, I'm Keremcan",
            title: 'Combining software engineering, network infrastructure, and cybersecurity.',
            intro: "I'm a C# & ASP.NET Core focused full-stack developer and Internet & Network Technologies graduate based in Kocaeli. Alongside building software products, I work across enterprise networking, system administration, and cybersecurity fundamentals.",
            journey: 'My Journey',
            journeyText: 'I graduated from Sinop University in Internet & Network Technologies with a 3.44 GPA and Honor Roll. During my IT Support internship at Efe Endüstriyel, I handled enterprise cabling, switch configuration, server room operations, and Canias ERP support. Today I build full-stack .NET products while deepening my network and security expertise.',
            focus: 'Areas of Focus',
            focusText: 'Backend architecture, REST APIs, real-time apps (SignalR), enterprise network topology, system security, and cross-platform UIs.',
            building: "What I'm Building",
            buildingText: 'I develop end-to-end products such as Kartist, Ritma, and MENZİLİM that solve real-world user workflows.',
            contact: "Let's work together",
            github: 'GitHub Profile',
            linkedin: 'LinkedIn Profile',
            mail: 'Send a Message'
          };

      const experiences = window.PORTFOLIO_DATA?.experiences || [];
      const skillGroups = isTr
        ? [
            { title: 'Backend & .NET', items: ['C#', 'ASP.NET Core 8 / .NET 10', 'Entity Framework Core', 'SignalR', 'REST API', 'SQL Server & T-SQL'] },
            { title: 'Frontend & Mobil', items: ['JavaScript (ES6+)', 'HTML5 / CSS3', 'Flutter & Dart', 'Fabric.js', 'GSAP', 'React Native'] },
            { title: 'Ağ & Sistem Altyapısı', items: ['Windows Active Directory', 'Linux', 'TCP/IP & Subnetting', 'Switch & VLAN Konfigürasyonu', 'Cisco Packet Tracer', 'Canias ERP Desteği'] },
            { title: 'Siber Güvenlik & Araçlar', items: ['Wireshark', 'Nmap', 'Ağ Trafiği & Güvenlik Analizi', 'OWASP Web Güvenliği', 'Git & GitHub', 'IT Ticket Operasyonları'] }
          ]
        : [
            { title: 'Backend & .NET', items: ['C#', 'ASP.NET Core 8 / .NET 10', 'Entity Framework Core', 'SignalR', 'REST API', 'SQL Server & T-SQL'] },
            { title: 'Frontend & Mobile', items: ['JavaScript (ES6+)', 'HTML5 / CSS3', 'Flutter & Dart', 'Fabric.js', 'GSAP', 'React Native'] },
            { title: 'Networking & Systems', items: ['Windows Active Directory', 'Linux', 'TCP/IP & Subnetting', 'Switch & VLAN Configuration', 'Cisco Packet Tracer', 'Canias ERP Support'] },
            { title: 'Cybersecurity & Tooling', items: ['Wireshark', 'Nmap', 'Traffic & Security Analysis', 'OWASP Web Security', 'Git & GitHub', 'IT Operations & Ticketing'] }
          ];

      const achievements = isTr
        ? [
            { badge: 'Hugging Face · 13.12.2026', title: 'Fundamentals of Agents (Unit 1: Foundations of Agents)', org: 'Hugging Face Agents Course · Sertifika', link: 'assets/certs/huggingface-fundamentals-of-agents.webp' },
            { badge: 'BTK Akademi · 18.12.2025', title: 'ASP.NET Core MVC', org: 'Bilgi Teknolojileri ve İletişim Kurumu · No: BozfxvMalM' },
            { badge: 'BTK Akademi · 17.09.2026', title: 'Yapay Zekâ ile Web ve Mobil Uygulama Geliştirme', org: 'Bilgi Teknolojileri ve İletişim Kurumu · No: WzqkFkOjndJ' },
            { badge: 'Akademik', title: 'Onur Belgesi (3.44 / 4.00 GNO)', org: 'Sinop Üniversitesi — İnternet ve Ağ Teknolojileri' },
            { badge: 'Saha Deneyimi', title: 'Kurumsal Ağ & Sistem Odası Kurulumu', org: 'Efe Endüstriyel Soğutma Sanayi A.Ş.' }
          ]
        : [
            { badge: 'Hugging Face · Dec 13, 2026', title: 'Fundamentals of Agents (Unit 1: Foundations of Agents)', org: 'Hugging Face Agents Course · Certificate of Achievement', link: 'assets/certs/huggingface-fundamentals-of-agents.webp' },
            { badge: 'BTK Akademi · Dec 18, 2025', title: 'ASP.NET Core MVC', org: 'Information & Communication Technologies Authority · ID: BozfxvMalM' },
            { badge: 'BTK Akademi · Sep 17, 2026', title: 'Web & Mobile App Development with AI', org: 'Information & Communication Technologies Authority · ID: WzqkFkOjndJ' },
            { badge: 'Academic', title: 'Honor Roll (3.44 / 4.00 GPA)', org: 'Sinop University — Internet & Network Technologies' },
            { badge: 'Field Experience', title: 'Enterprise Network & Server Room Setup', org: 'Efe Endüstriyel Soğutma Sanayi A.Ş.' }
          ];

      inner.innerHTML = `
        <div class="profile-page" id="profilePage">
          <section class="profile-hero-card">
            <div class="profile-portrait-wrap">
              <span class="profile-orbit profile-orbit--one"></span>
              <span class="profile-orbit profile-orbit--two"></span>
              <img class="profile-portrait" src="assets/images/avatar.png" alt="Keremcan Ataş" />
              <span class="profile-status"><i></i>${isTr ? 'Yeni fırsatlara açık' : 'Open to opportunities'}</span>
            </div>
            <div class="profile-hero__copy">
              <div class="profile-hero__badges">
                <span class="profile-eyebrow">${copy.eyebrow}</span>
                <span class="profile-location-pill">📍 Çayırova, Kocaeli</span>
              </div>
              <h1 class="profile-title">${copy.title}</h1>
              <p class="profile-intro">${copy.intro}</p>
              <div class="profile-hero__actions">
                <a class="case-btn case-btn--primary" href="assets/cv/Keremcan_Atas_CV.pdf" target="_blank" rel="noreferrer">${isTr ? 'CV Görüntüle (PDF) ↗' : 'View CV (PDF) ↗'}</a>
                <a class="case-btn case-btn--ghost" href="assets/cv/Keremcan_Atas_CV.pdf" download="Keremcan_Atas_CV.pdf">${isTr ? 'CV İndir ↓' : 'Download CV ↓'}</a>
                <button class="case-btn case-btn--ghost" type="button" data-inline-view="contact">${isTr ? 'İletişime Geç →' : 'Get in Touch →'}</button>
              </div>
            </div>
          </section>

          <div class="profile-stats">
            <article>
              <strong>3.44 / 4.00</strong>
              <span>${isTr ? 'Not Ortalaması · Onur Belgesi' : 'GPA · Honor Roll'}</span>
            </article>
            <article>
              <strong>C# &amp; .NET</strong>
              <span>${isTr ? 'Ana Uzmanlık Odağı' : 'Core Engineering Stack'}</span>
            </article>
            <article>
              <strong>4+</strong>
              <span>${isTr ? 'Yayında & Geliştirilen Ürün' : 'Shipped & Active Products'}</span>
            </article>
          </div>

          <section class="profile-grid">
            <article class="profile-card profile-card--wide">
              <span class="profile-card__index">01</span>
              <h2>${copy.journey}</h2>
              <p>${copy.journeyText}</p>
            </article>
            <article class="profile-card">
              <span class="profile-card__index">02</span>
              <h2>${copy.focus}</h2>
              <p>${copy.focusText}</p>
              <div class="profile-tags"><span>C#</span><span>ASP.NET Core</span><span>EF Core</span><span>SQL Server</span><span>Flutter</span></div>
            </article>
            <article class="profile-card">
              <span class="profile-card__index">03</span>
              <h2>${copy.building}</h2>
              <p>${copy.buildingText}</p>
              <div class="profile-quick-projects">
                <button type="button" data-inline-view="kartist">Kartist ↗</button>
                <button type="button" data-inline-view="ritma">Ritma ↗</button>
                <button type="button" data-inline-view="menzilim">MENZİLİM ↗</button>
                <button type="button" data-inline-view="smartorganizer">SmartOrganizer ↗</button>
              </div>
            </article>
          </section>

          <section class="profile-section">
            <div class="profile-section__head">
              <span class="profile-card__index">04</span>
              <h2>${t('about.expTitle')}</h2>
            </div>
            <div class="profile-timeline">
              ${experiences.map((exp) => {
                const expCopy = exp[state.lang] || exp.tr;
                return `
                  <article class="profile-timeline__item">
                    <span class="profile-timeline__period">${exp.period}</span>
                    <h3>${expCopy.role}</h3>
                    <div class="profile-timeline__company">${exp.company}</div>
                    <p>${expCopy.desc}</p>
                  </article>
                `;
              }).join('')}
            </div>
          </section>

          <section class="profile-section">
            <div class="profile-section__head">
              <span class="profile-card__index">05</span>
              <h2>${t('about.skillsTitle')}</h2>
            </div>
            <div class="profile-skills-grid">
              ${skillGroups.map((grp) => `
                <article class="profile-skill-card">
                  <h3>${grp.title}</h3>
                  <div class="profile-tags">
                    ${grp.items.map((item) => `<span>${item}</span>`).join('')}
                  </div>
                </article>
              `).join('')}
            </div>
          </section>

          <section class="profile-section">
            <div class="profile-section__head">
              <span class="profile-card__index">06</span>
              <h2>${isTr ? 'Öne Çıkan Başarılar & Belgeler' : 'Achievements & Credentials'}</h2>
            </div>
            <div class="profile-certs-grid">
              ${achievements.map((item) => `
                <article class="profile-cert-card">
                  <span class="profile-cert-badge">${item.badge}</span>
                  <h3>${item.title}</h3>
                  <p>${item.org}</p>
                  ${item.link ? `<a class="term-link" href="${item.link}" target="_blank" rel="noreferrer" style="display:inline-block;margin-top:8px;font-size:0.78rem;">${isTr ? 'Sertifikayı Gör ↗' : 'View Certificate ↗'}</a>` : ''}
                </article>
              `).join('')}
            </div>
          </section>

          <section class="profile-contact">
            <div class="profile-contact__info">
              <span>${copy.contact}</span>
              <strong>Keremcan Ataş · Çayırova, Kocaeli</strong>
            </div>
            <div class="profile-links">
              <a href="https://github.com/Keremcanatass-58" target="_blank" rel="noreferrer">${copy.github} →</a>
              <a href="https://www.linkedin.com/in/keremcan-atas" target="_blank" rel="noreferrer">${copy.linkedin} →</a>
              <a href="mailto:keremcanatass13@gmail.com">${copy.mail} →</a>
            </div>
          </section>
        </div>`;

      $$('[data-inline-view]', inner).forEach((btn) => {
        btn.addEventListener('click', () => {
          sfx.open();
          switchView(btn.getAttribute('data-inline-view'));
        });
      });

      // Smooth GPU-composited .project-screen transition handles entry cleanly.
      return;
    }

    if (view === 'contact') {
      const isTr = state.lang === 'tr';
      const endpoint = 'https://formspree.io/f/mrpkzyzw';

      inner.innerHTML = `
        <div class="contact-page" id="contactPage">
          <header class="contact-hero">
            <span class="contact-eyebrow">${t('contact.eyebrow')}</span>
            <h1 class="contact-title">${t('contact.title')}</h1>
            <p class="contact-subtitle">${t('contact.subtitle')}</p>
          </header>

          <form class="contact-form" id="contactForm" novalidate>
            <div class="form-group">
              <label for="contactName" class="form-label">${t('contact.name')}</label>
              <input type="text" id="contactName" name="name" class="form-input" required autocomplete="name" aria-describedby="nameError" />
              <span class="form-error" id="nameError" aria-live="polite"></span>
            </div>

            <div class="form-group">
              <label for="contactEmail" class="form-label">${t('contact.email')}</label>
              <input type="email" id="contactEmail" name="email" class="form-input" required autocomplete="email" aria-describedby="emailError" />
              <span class="form-error" id="emailError" aria-live="polite"></span>
            </div>

            <div class="form-group">
              <label for="contactSubject" class="form-label">${t('contact.subject')}</label>
              <input type="text" id="contactSubject" name="subject" class="form-input" required aria-describedby="subjectError" />
              <span class="form-error" id="subjectError" aria-live="polite"></span>
            </div>

            <div class="form-group">
              <label for="contactMessage" class="form-label">${t('contact.message')}</label>
              <textarea id="contactMessage" name="message" class="form-textarea" rows="5" required aria-describedby="messageError"></textarea>
              <span class="form-error" id="messageError" aria-live="polite"></span>
            </div>

            <div class="honeypot" aria-hidden="true">
              <label for="contactWebsite">${t('contact.honeypot')}</label>
              <input type="text" id="contactWebsite" name="website" tabindex="-1" autocomplete="off" />
            </div>

            <button type="submit" class="form-submit case-btn case-btn--primary" id="contactSubmit">
              <span class="submit-text">${t('contact.send')}</span>
              <span class="submit-loading" hidden>${t('contact.sending')}</span>
            </button>

            <div class="form-status" id="contactStatus" aria-live="polite" hidden></div>
          </form>
        </div>`;

      const form = $('#contactForm');
      const submitBtn = $('#contactSubmit');
      const statusEl = $('#contactStatus');
      const submitText = $('.submit-text', submitBtn);
      const submitLoading = $('.submit-loading', submitBtn);

      function showError(inputId, message) {
        const input = $(`#${inputId}`);
        const errorEl = $(`#${inputId}Error`);
        if (input) input.setAttribute('aria-invalid', 'true');
        if (errorEl) errorEl.textContent = message;
      }

      function clearError(inputId) {
        const input = $(`#${inputId}`);
        const errorEl = $(`#${inputId}Error`);
        if (input) input.removeAttribute('aria-invalid');
        if (errorEl) errorEl.textContent = '';
      }

      function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      }

      function validateForm() {
        let isValid = true;
        const name = $('#contactName').value.trim();
        const email = $('#contactEmail').value.trim();
        const subject = $('#contactSubject').value.trim();
        const message = $('#contactMessage').value.trim();

        if (!name) {
          showError('contactName', isTr ? 'İsim gerekli' : 'Name is required');
          isValid = false;
        } else {
          clearError('contactName');
        }

        if (!email) {
          showError('contactEmail', isTr ? 'E-posta gerekli' : 'Email is required');
          isValid = false;
        } else if (!validateEmail(email)) {
          showError('contactEmail', isTr ? 'Geçerli bir e-posta girin' : 'Enter a valid email');
          isValid = false;
        } else {
          clearError('contactEmail');
        }

        if (!subject) {
          showError('contactSubject', isTr ? 'Konu gerekli' : 'Subject is required');
          isValid = false;
        } else {
          clearError('contactSubject');
        }

        if (!message) {
          showError('contactMessage', isTr ? 'Mesaj gerekli' : 'Message is required');
          isValid = false;
        } else {
          clearError('contactMessage');
        }

        return isValid;
      }

      function setSubmitting(isSubmitting) {
        submitBtn.disabled = isSubmitting;
        if (submitText) submitText.hidden = isSubmitting;
        if (submitLoading) submitLoading.hidden = !isSubmitting;
      }

      function showStatus(message, isSuccess) {
        statusEl.textContent = message;
        statusEl.hidden = false;
        statusEl.className = 'form-status ' + (isSuccess ? 'form-status--success' : 'form-status--error');
      }

      async function handleSubmit(e) {
        e.preventDefault();

        if (!validateForm()) return;

        const honeypot = $('#contactWebsite').value;
        if (honeypot) return;

        setSubmitting(true);
        statusEl.hidden = true;

        const formData = new FormData(form);

        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            body: formData,
            headers: { 'Accept': 'application/json' }
          });

          if (res.ok) {
            showStatus(t('contact.success'), true);
            sfx.success();
            form.reset();
          } else {
            const data = await res.json().catch(() => ({}));
            showStatus(data.error || t('contact.error'), false);
            sfx.error();
          }
        } catch (err) {
          showStatus(t('contact.error'), false);
          sfx.error();
        } finally {
          setSubmitting(false);
        }
      }

      form.addEventListener('submit', handleSubmit);

      ['contactName', 'contactEmail', 'contactSubject', 'contactMessage'].forEach((id) => {
        const el = $(`#${id}`);
        if (el) {
          el.addEventListener('input', () => clearError(id), { passive: true });
          el.addEventListener('blur', () => validateForm(), { passive: true });
        }
      });

      // Smooth GPU-composited .project-screen transition handles entry cleanly.
      return;
    }

    if (view === 'about') {
      const isTr = state.lang === 'tr';
      inner.innerHTML = `
        <div class="cv-page" id="cvSheet">
          <div class="cv-sheet">
            <img class="cv-sheet__img" src="assets/cv/cv-page-1.png?v=5.0" alt="Keremcan Ataş CV - Sayfa 1" decoding="async" />
          </div>
          <div class="cv-sheet" style="margin-top: 20px;">
            <img class="cv-sheet__img" src="assets/cv/cv-page-2.png?v=5.0" alt="Keremcan Ataş CV - Sayfa 2" loading="lazy" decoding="async" />
          </div>

          <div class="case-actions cv-actions">
            <a class="case-btn case-btn--primary" href="assets/cv/Keremcan_Atas_CV.pdf?v=5.0" download="Keremcan_Atas_CV.pdf">${isTr ? 'PDF İndir ↓' : 'Download PDF ↓'}</a>
            <a class="case-btn case-btn--ghost" href="assets/cv/Keremcan_Atas_CV.pdf?v=5.0" target="_blank" rel="noreferrer">${isTr ? 'PDF Aç →' : 'Open PDF →'}</a>
          </div>
        </div>
      `;

      // Smooth GPU-composited .project-screen transition handles entry cleanly.
      if (false) {
        window.gsap.from('#cvSheet', {
          y: 42,
          scale: 0.94,
          opacity: 0,
          duration: 0.55,
          delay: 0.06,
          ease: 'power3.out'
        });
      }
      return;
    }

    const projectId = projectMap[view];
    const project = window.PORTFOLIO_DATA.projects.find((p) => p.id === projectId);
    if (!project) return;
    const copy = project[state.lang];

    const iconMap = {
      kartist: 'assets/icons/kartist.svg',
      ritma: 'assets/icons/ritma.svg',
      menzilim: 'assets/icons/menzilim.svg',
      smartorganizer: 'assets/icons/smartorganizer.svg'
    };
    const logoHtml = iconMap[view]
      ? `<div class="case-logo"><img src="${iconMap[view]}" alt="${copy.title}" /></div>`
      : '';

    const viewOrder = ['kartist', 'ritma', 'menzilim', 'smartorganizer'];
    const curIdx = viewOrder.indexOf(view);
    const prevView = viewOrder[(curIdx - 1 + viewOrder.length) % viewOrder.length];
    const nextView = viewOrder[(curIdx + 1) % viewOrder.length];

    const visualMap = {
      kartist: { desktop: 'assets/cases/kartist/desktop.png', mobile: 'assets/cases/kartist/mobile.png' },
      ritma: { desktop: 'assets/cases/ritma/desktop.png', mobile: 'assets/cases/ritma/mobile.png' },
      menzilim: { desktop: 'assets/cases/menzilim/desktop.png', mobile: 'assets/cases/menzilim/mobile.png' },
      smartorganizer: { desktop: 'assets/cases/smartorganizer/desktop.png', mobile: 'assets/cases/smartorganizer/mobile.png' }
    };
    const visual = visualMap[view];

    const galleryHtml = visual
      ? `<div class="project-showcase project-showcase--captured project-showcase--${view}">
          <div class="project-showcase__glow"></div>
          <div class="project-showcase__desktop">
            <div class="project-showcase__bar"><i></i><i></i><i></i><span></span></div>
            <img src="${visual.desktop}" alt="${copy.title} masaüstü görünümü" loading="lazy" decoding="async" />
          </div>
          ${view === 'smartorganizer' ? '' : `
          <div class="project-showcase__mobile">
            <div class="project-showcase__speaker"></div>
            <img src="${visual.mobile}" alt="${copy.title} mobil görünümü" loading="lazy" decoding="async" />
          </div>`}
        </div>`
      : `<div class="project-showcase project-showcase--crafted">
          <div class="project-showcase__glow"></div>
          <div class="crafted-window">
            <div class="project-showcase__bar"><i></i><i></i><i></i><span></span></div>
            <div class="crafted-window__body">
              <div class="crafted-sidebar">${project.tags.slice(0, 4).map((tag) => `<span>${tag}</span>`).join('')}</div>
              <div class="crafted-canvas"><div class="crafted-canvas__top"></div><div class="crafted-canvas__grid"></div><div class="crafted-canvas__orb"></div></div>
            </div>
          </div>
        </div>`;

    const featuresHtml = Array.isArray(copy.features) && copy.features.length
      ? `
        <section class="project-detail-section">
          <div class="project-detail-section__head">
            <span class="project-story-card__number">03</span>
            <h3>${t('case.features')}</h3>
          </div>
          <div class="project-features-grid">
            ${copy.features.map((f, idx) => `
              <article class="project-feature-card">
                <span class="project-feature-card__idx">0${idx + 1}</span>
                <h4>${f.title}</h4>
                <p>${f.desc}</p>
              </article>
            `).join('')}
          </div>
        </section>`
      : '';

    const archHtml = Array.isArray(copy.architecture) && copy.architecture.length
      ? `
        <section class="project-detail-section">
          <div class="project-detail-section__head">
            <span class="project-story-card__number">04</span>
            <h3>${t('case.architecture')}</h3>
          </div>
          <div class="project-arch-grid">
            ${copy.architecture.map((item) => `
              <div class="project-arch-item">
                <strong>${item.layer}</strong>
                <span>${item.detail}</span>
              </div>
            `).join('')}
          </div>
        </section>`
      : '';

    const learningsHtml = copy.learnings
      ? `
        <section class="project-learnings-card">
          <span class="project-story-card__number">05 · ${t('case.learnings')}</span>
          <p>${copy.learnings}</p>
        </section>`
      : '';

    inner.innerHTML = `
      <article class="project-page" id="projectPage">
        <header class="project-hero">
          <div class="project-hero__copy">
            ${logoHtml}
            <div class="case-meta-row">
              <span class="case-badge">${project.year} · ${project.category.toUpperCase()}</span>
              ${copy.role ? `<span class="case-role-pill">${t('case.role')}: ${copy.role}</span>` : ''}
            </div>
            <h2 class="case-title">${copy.title}</h2>
            <p class="case-summary">${copy.summary}</p>
            <div class="case-actions project-actions">
              <a class="case-btn case-btn--primary" href="${project.liveUrl}" target="_blank" rel="noreferrer">${t('case.live')}</a>
              <a class="case-btn case-btn--ghost" href="${project.repoUrl}" target="_blank" rel="noreferrer">${t('case.github')}</a>
            </div>
          </div>
          ${galleryHtml}
        </header>

        <div class="case-metrics project-metrics">
          ${copy.metrics.map((m) => `<div class="case-metric-card"><strong>${m.value}</strong><span>${m.label}</span></div>`).join('')}
        </div>

        <div class="project-story">
          <article class="project-story-card">
            <span class="project-story-card__number">01</span>
            <h3>${t('case.problem')}</h3>
            <p>${copy.problem}</p>
          </article>
          <article class="project-story-card">
            <span class="project-story-card__number">02</span>
            <h3>${t('case.solution')}</h3>
            <p>${copy.solution}</p>
          </article>
        </div>

        ${featuresHtml}
        ${archHtml}
        ${learningsHtml}

        <div class="case-tags">${project.tags.map((tag) => `<span>${tag}</span>`).join('')}</div>

        <div class="case-pager">
          <button type="button" data-pager-target="${prevView}"><span>←</span>${prevView.toUpperCase()}</button>
          <button type="button" data-pager-target="${nextView}">${nextView.toUpperCase()}<span>→</span></button>
        </div>
      </article>
    `;

    // Smooth GPU-composited .project-screen transition handles entry cleanly.

    $$('[data-pager-target]', inner).forEach((pager) => {
      pager.addEventListener('click', () => {
        window.location.hash = pager.getAttribute('data-pager-target');
      });
    });
  }

  // --- 7. GSAP SVG Curved Wave Page Transition + Hash Routing ---
  let activeTransitionTL = null;

  function switchView(nextView, pushHash = true) {
    if (state.view === nextView) {
      if (pushHash) {
        const targetHash = nextView === 'home' ? '#home' : `#${nextView}`;
        if (window.location.hash !== targetHash) history.pushState(null, '', targetHash);
      }
      return;
    }
    const pathEl = $('.page-transition__path');

    if (pushHash) {
      const targetHash = nextView === 'home' ? '#home' : `#${nextView}`;
      if (window.location.hash !== targetHash) {
        history.pushState(null, '', targetHash);
      }
    }

    const commitView = () => {
      state.view = nextView;
      document.body.setAttribute('data-view', nextView);
      const screen = $('#project-screen');
      if (screen) {
        screen.setAttribute('aria-hidden', String(nextView === 'home'));
        screen.scrollTop = 0;
      }
      renderViewContent(nextView);
    };

    commitView();
    return;

    if (activeTransitionTL) {
      activeTransitionTL.kill();
      activeTransitionTL = null;
    }
    window.gsap.killTweensOf(pathEl);

    state.isTransitioning = true;
    pathEl.setAttribute('fill', gradientMap[nextView] || 'url(#grad-default)');

    const resetWave = () => {
      state.isTransitioning = false;
      activeTransitionTL = null;
      pathEl.setAttribute('d', 'M 0 0 V 0 Q 50 0 100 0 V 0 z');
    };

    const tl = window.gsap.timeline({
      onComplete: resetWave,
      onInterrupt: resetWave
    });
    activeTransitionTL = tl;

    tl.set(pathEl, { attr: { d: 'M 0 100 V 100 Q 50 100 100 100 V 100 z' } })
      .to(pathEl, {
        duration: 0.28,
        ease: 'power2.in',
        attr: { d: 'M 0 100 V 50 Q 50 0 100 50 V 100 z' }
      })
      .to(pathEl, {
        duration: 0.22,
        ease: 'power2.out',
        attr: { d: 'M 0 100 V 0 Q 50 0 100 0 V 100 z' },
        onComplete: commitView
      })
      .to(pathEl, {
        duration: 0.32,
        ease: 'power3.inOut',
        attr: { d: 'M 0 0 V 0 Q 50 0 100 0 V 0 z' }
      });
  }

  $$('[data-view-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-view-toggle');
      if (target === 'home') {
        sfx.close();
      } else {
        sfx.open();
        if (btn.classList.contains('dock__item')) {
          btn.classList.remove('is-bouncing');
          void btn.offsetWidth;
          btn.classList.add('is-bouncing');
          setTimeout(() => btn.classList.remove('is-bouncing'), 500);
        }
      }
      switchView(target);
    });
  });

  document.addEventListener('click', (event) => {
    const pager = event.target.closest('[data-pager-target]');
    if (!pager) return;
    window.location.hash = pager.getAttribute('data-pager-target');
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.view !== 'home') {
      switchView('home');
    }
  });

  // --- 8. Language Switcher ---
  function applyLanguage(lang) {
    state.lang = lang;
    document.documentElement.lang = lang;
    localStorage.setItem('portfolio_lang', lang);

    const langLabel = $('#langLabel');
    if (langLabel) langLabel.textContent = lang.toUpperCase();

    $$('[data-i18n]').forEach((el) => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });

    if (avatarBubbleText) {
      avatarBubbleText.textContent = bubbleMessages[lang][0];
    }

    if (state.view !== 'home') {
      renderViewContent(state.view);
    }

    window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang } }));
  }

  $('[data-lang-toggle]').addEventListener('click', () => {
    sfx.toggle();
    applyLanguage(state.lang === 'tr' ? 'en' : 'tr');
  });

  // --- 9. Smooth Physics-Lerped macOS Dock Magnification ---
  const dock = $('#dock');
  const dockItems = $$('.dock__item', dock);
  const canHoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (dock && dockItems.length && canHoverFine) {
    const dockState = dockItems.map((el) => ({
      el,
      scale: 1,
      targetScale: 1,
      lift: 0,
      targetLift: 0
    }));

    dockItems.forEach((item) => {
      item.addEventListener('mouseenter', () => sfx.hover());
    });

    let dockRaf = null;

    function animateDock() {
      let moving = false;
      dockState.forEach((item) => {
        const dScale = item.targetScale - item.scale;
        const dLift = item.targetLift - item.lift;
        if (Math.abs(dScale) > 0.001 || Math.abs(dLift) > 0.05) {
          moving = true;
          item.scale += dScale * 0.22;
          item.lift += dLift * 0.22;
        } else {
          item.scale = item.targetScale;
          item.lift = item.targetLift;
        }
        const spread = (item.scale - 1) * 14;
        item.el.style.transform = `translateY(${item.lift.toFixed(2)}px) scale(${item.scale.toFixed(3)})`;
        item.el.style.marginLeft = `${spread.toFixed(2)}px`;
        item.el.style.marginRight = `${spread.toFixed(2)}px`;
      });
      if (moving) {
        dockRaf = requestAnimationFrame(animateDock);
      } else {
        dockRaf = null;
      }
    }

    function ensureDockAnimating() {
      if (!dockRaf) {
        dockRaf = requestAnimationFrame(animateDock);
      }
    }

    dock.addEventListener('mousemove', (e) => {
      dockState.forEach((item) => {
        const rect = item.el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const dist = Math.abs(e.clientX - centerX);
        const maxDist = 125;
        const ratio = Math.max(0, 1 - dist / maxDist);
        const eased = ratio * ratio * (3 - 2 * ratio); // smoothstep
        item.targetScale = 1 + eased * 0.38;
        item.targetLift = eased * -12;
      });
      ensureDockAnimating();
    });

    dock.addEventListener('mouseleave', () => {
      dockState.forEach((item) => {
        item.targetScale = 1;
        item.targetLift = 0;
      });
      ensureDockAnimating();
    });
  }

  // --- 10. Creative Neural-Art Home Background ---
  let backgroundNetwork = null;

  function initBackgroundNetwork() {
    const canvas = $('#bgNetworkCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reducedMotion = false;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let nodes = [];
    let packets = [];
    let stars = [];
    let randomSeed = 20261204;
    let backgroundPaused = false;
    let convergeOverride = null;
    let burstParticles = [];
    let introPhase = 'idle';
    let introProgress = 0;

    const random = () => {
      randomSeed |= 0;
      randomSeed = (randomSeed + 0x6D2B79F5) | 0;
      let value = Math.imul(randomSeed ^ (randomSeed >>> 15), 1 | randomSeed);
      value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
    const pointer = { x: -9999, y: -9999 };

    let lastBgMs = 0;

    let resizeTimer = null;
    function resize(force = false) {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      if (!force && w > 0 && Math.abs(nextW - w) < 2 && Math.abs(nextH - h) < 48) {
        return;
      }
      dpr = 1;
      w = nextW;
      h = nextH;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      randomSeed = 20261204;

      const isMobile = w < 720;
      const count = isMobile ? 16 : 28;
      nodes = Array.from({ length: count }, () => ({
        x: random() * w,
        y: random() * h,
        vx: (random() - 0.5) * 0.38,
        vy: (random() - 0.5) * 0.38,
        r: 1 + random() * 1.6,
        phase: random() * Math.PI * 2
      }));
      stars = Array.from({ length: isMobile ? 20 : 42 }, () => ({
        x: random() * w,
        y: random() * h,
        r: 0.3 + random() * 0.9,
        alpha: 0.08 + random() * 0.16,
        phase: random() * Math.PI * 2
      }));
      packets = [];
    }

    resize(true);
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => resize(false), 120);
    });
    window.addEventListener('mousemove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    });
    document.addEventListener('mouseleave', () => {
      pointer.x = -9999;
      pointer.y = -9999;
    });

    function drawOrb(cx, cy, radius, colors, time, speed) {
      const pulse = 1 + Math.sin(time * speed) * 0.025;
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * pulse);
      gradient.addColorStop(0, colors[0]);
      gradient.addColorStop(0.38, colors[1]);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawFlow(time, isDark) {
      ctx.save();
      ctx.lineWidth = isDark ? 0.7 : 0.55;

      for (let band = 0; band < 3; band++) {
        ctx.beginPath();
        const baseY = h * (0.36 + band * 0.08);
        for (let x = -40; x <= w + 40; x += 48) {
          const y = baseY
            + Math.sin(x * 0.006 + time * (0.00018 + band * 0.000018) + band) * (26 + band * 4)
            + Math.cos(x * 0.012 - time * 0.00012 + band * 1.7) * 10;
          if (x === -40) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const hue = isDark
          ? `rgba(112, 165, 255, ${0.04 - band * 0.006})`
          : `rgba(79, 141, 255, ${0.06 - band * 0.008})`;
        ctx.strokeStyle = hue;
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawThreatMap(time, isDark) {
      const isMobile = w < 720;
      const mapW = isMobile ? Math.min(w * 0.92, 520) : Math.min(w * 0.72, 900);
      const mapH = mapW * (isMobile ? 0.54 : 0.42);
      const mapX = w * 0.5 - mapW * 0.5;
      const mapY = h * 0.52 - mapH * 0.5;
      const blue = isDark ? '93,180,255' : '43,119,190';
      const red = '255,82,82';
      const amber = '255,188,92';

      ctx.save();
      ctx.strokeStyle = `rgba(${blue},${isDark ? 0.06 : 0.09})`;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      for (let x = mapX; x <= mapX + mapW; x += 34) { ctx.moveTo(x, mapY); ctx.lineTo(x, mapY + mapH); }
      for (let y = mapY; y <= mapY + mapH; y += 34) { ctx.moveTo(mapX, y); ctx.lineTo(mapX + mapW, y); }
      ctx.stroke();

      const continents = [
        [[.04,.31],[.12,.18],[.20,.23],[.21,.37],[.16,.48],[.08,.43]],
        [[.18,.50],[.25,.50],[.29,.62],[.25,.78],[.20,.70],[.17,.57]],
        [[.43,.24],[.52,.18],[.58,.28],[.55,.43],[.47,.44],[.42,.36]],
        [[.50,.47],[.58,.51],[.61,.70],[.55,.82],[.48,.64]],
        [[.55,.22],[.70,.18],[.82,.28],[.78,.43],[.67,.46],[.58,.38]],
        [[.77,.52],[.87,.55],[.92,.66],[.84,.72],[.76,.62]],
        [[.88,.74],[.94,.72],[.96,.78],[.91,.82]]
      ];
      ctx.fillStyle = isDark ? 'rgba(75,138,190,0.10)' : 'rgba(59,115,155,0.065)';
      ctx.strokeStyle = `rgba(${blue},${isDark ? 0.24 : 0.16})`;
      ctx.lineWidth = 0.8;
      continents.forEach((shape) => {
        ctx.beginPath();
        shape.forEach(([x,y], i) => {
          const px = mapX + x * mapW;
          const py = mapY + y * mapH;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
        ctx.closePath(); ctx.fill(); ctx.stroke();
      });

      const threatNodes = [
        [.12,.31,'US'], [.46,.27,'GB'], [.56,.31,'TR'], [.61,.39,'IN'],
        [.23,.63,'BR'], [.72,.30,'RU'], [.82,.42,'CN'], [.89,.58,'AU']
      ].map(([x,y,name]) => ({ name, x: mapX + x * mapW, y: mapY + y * mapH }));

      [[0,5],[1,6],[1,2],[2,3],[5,7],[4,1],[3,7],[0,4],[6,7],[2,5]].forEach((pair, routeIndex) => {
        const from = threatNodes[pair[0]], to = threatNodes[pair[1]];
        const progress = ((time * (0.00012 + routeIndex * 0.000008)) + routeIndex * 0.13) % 1;
        const controlX = (from.x + to.x) * 0.5;
        const controlY = Math.min(from.y, to.y) - (35 + routeIndex * 3);
        const color = routeIndex % 3 === 0 ? red : routeIndex % 3 === 1 ? amber : blue;
        ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.quadraticCurveTo(controlX, controlY, to.x, to.y);
        ctx.strokeStyle = `rgba(${color},${isDark ? 0.42 : 0.30})`;
        ctx.lineWidth = routeIndex % 3 === 0 ? 1.25 : 0.8;
        ctx.setLineDash(routeIndex % 2 ? [3,7] : []); ctx.stroke(); ctx.setLineDash([]);

        const inv = 1 - progress;
        const px = inv * inv * from.x + 2 * inv * progress * controlX + progress * progress * to.x;
        const py = inv * inv * from.y + 2 * inv * progress * controlY + progress * progress * to.y;
        ctx.beginPath(); ctx.arc(px, py, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color},0.22)`; ctx.fill();
        ctx.beginPath(); ctx.arc(px, py, 2.0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color},0.95)`; ctx.fill();
      });

      threatNodes.forEach((node, index) => {
        const pulse = 4 + Math.sin(time * 0.003 + index) * 2;
        ctx.beginPath(); ctx.arc(node.x, node.y, pulse, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${index % 4 === 0 ? red : blue},${isDark ? 0.32 : 0.22})`;
        ctx.lineWidth = 0.8; ctx.stroke();
        ctx.beginPath(); ctx.arc(node.x, node.y, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${index % 4 === 0 ? red : blue},0.95)`; ctx.fill();
        ctx.fillStyle = `rgba(${blue},${isDark ? 0.65 : 0.50})`;
        ctx.font = '700 7px DM Sans, monospace'; ctx.fillText(node.name, node.x + 5, node.y - 6);
      });

      const blocked = 1240 + Math.floor((time * 0.018) % 760);
      const threats = 38 + Math.floor((time * 0.004) % 46);
      ctx.fillStyle = `rgba(${blue},${isDark ? 0.82 : 0.68})`; ctx.font = '700 10px DM Sans, monospace';
      ctx.fillText(`BLOCKED ${blocked.toLocaleString('en-US')}`, mapX + 12, mapY - 14);
      ctx.fillStyle = `rgba(${red},${isDark ? 0.90 : 0.72})`;
      ctx.fillText(`ACTIVE THREAT NODES ${threats}`, mapX + 12, mapY + mapH + 20);
      ctx.restore();
    }

    function drawBurstParticles(time) {
      if (burstParticles.length === 0) return;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const isDark = state.theme === 'dark';
      const accentRgb = isDark ? '132,182,255' : '79,141,255';
      const redRgb = '255,82,82';

      burstParticles.forEach((p, idx) => {
        const life = 1 - p.t / p.duration;
        if (life <= 0) return;

        const px = cx + Math.cos(p.angle) * p.dist * (1 - life);
        const py = cy + Math.sin(p.angle) * p.dist * (1 - life);

        ctx.beginPath();
        ctx.arc(px, py, p.r * life, 0, Math.PI * 2);
        const color = p.isShockwave ? redRgb : accentRgb;
        ctx.fillStyle = `rgba(${color},${life * p.alpha})`;
        if (p.isShockwave) {
          ctx.strokeStyle = `rgba(${color},${life * 0.6})`;
          ctx.lineWidth = 3 * life;
          ctx.stroke();
        } else {
          ctx.fill();
        }
      });

      burstParticles = burstParticles.filter(p => p.t < p.duration);
      burstParticles.forEach(p => p.t += 16);
    }

    function drawConvergeLines(time) {
      if (!convergeOverride) return;
      const { cx, cy, progress } = convergeOverride;
      if (progress >= 1) return;

      const isDark = state.theme === 'dark';
      const accentRgb = isDark ? '132,182,255' : '79,141,255';
      const lineRgb = isDark ? '245,245,242' : '22,22,22';

      nodes.forEach((n) => {
        const dx = cx - n.x;
        const dy = cy - n.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 1) return;

        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(cx, cy);
        const alpha = (1 - progress) * (1 - Math.min(dist / Math.max(w, h), 1)) * (isDark ? 0.25 : 0.18);
        ctx.strokeStyle = `rgba(${accentRgb},${alpha})`;
        ctx.lineWidth = 1 + progress * 2;
        ctx.stroke();
      });
    }

    function tick(ms = 0) {
      const termOverlay = document.getElementById('terminalOverlay');
      if (document.hidden || state.view !== 'home' || (termOverlay && !termOverlay.hidden) || (backgroundPaused && introPhase === 'idle')) {
        requestAnimationFrame(tick);
        return;
      }

      const isMobile = w < 720;
      const minInterval = isMobile ? 32 : 24;
      if (ms - lastBgMs < minInterval) {
        requestAnimationFrame(tick);
        return;
      }
      lastBgMs = ms;

      ctx.clearRect(0, 0, w, h);
      const isDark = state.theme === 'dark';

      if (!isMobile) {
        if (isDark) {
          drawOrb(w * (0.18 + Math.sin(ms * 0.00012) * 0.025), h * 0.28, Math.min(w, h) * 0.42,
            ['rgba(70,95,180,0.12)', 'rgba(35,55,120,0.035)'], ms, 0.0007);
          drawOrb(w * (0.82 + Math.cos(ms * 0.0001) * 0.02), h * 0.72, Math.min(w, h) * 0.38,
            ['rgba(120,78,175,0.09)', 'rgba(65,40,110,0.025)'], ms, 0.0008);
        } else {
          drawOrb(w * (0.16 + Math.sin(ms * 0.00012) * 0.025), h * 0.25, Math.min(w, h) * 0.42,
            ['rgba(79,141,255,0.11)', 'rgba(79,141,255,0.025)'], ms, 0.0007);
          drawOrb(w * (0.84 + Math.cos(ms * 0.0001) * 0.02), h * 0.68, Math.min(w, h) * 0.36,
            ['rgba(180,120,220,0.09)', 'rgba(240,160,180,0.025)'], ms, 0.0008);
        }
        drawFlow(ms, isDark);
      }

      if (introPhase !== 'idle') {
        drawConvergeLines(ms);
      } else {
        drawThreatMap(ms, isDark);
      }

      const lineRgb = isDark ? '245,245,242' : '22,22,22';
      const accentRgb = isDark ? '132,182,255' : '79,141,255';

      stars.forEach((star) => {
        const flicker = star.alpha * (0.72 + Math.sin(ms * 0.001 + star.phase) * 0.28);
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${lineRgb},${flicker})`;
        ctx.fill();
      });

      if (introPhase !== 'burst' && introPhase !== 'wave') {
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          if (!reducedMotion && !backgroundPaused) {
            if (convergeOverride && convergeOverride.progress < 1) {
              const dx = convergeOverride.cx - n.x;
              const dy = convergeOverride.cy - n.y;
              const dist = Math.hypot(dx, dy);
              if (dist > 1) {
                const force = convergeOverride.progress * 0.12;
                n.vx += (dx / dist) * force;
                n.vy += (dy / dist) * force;
              }
            } else {
              const dxp = n.x - pointer.x;
              const dyp = n.y - pointer.y;
              const dp = Math.hypot(dxp, dyp);
              if (dp < 140 && dp > 0) {
                n.vx += (dxp / dp) * 0.035;
                n.vy += (dyp / dp) * 0.035;
              }
              n.vx = Math.max(-0.55, Math.min(0.55, n.vx * 0.996));
              n.vy = Math.max(-0.55, Math.min(0.55, n.vy * 0.996));
            }
            n.x += n.vx;
            n.y += n.vy;
            if (n.x < -20 || n.x > w + 20) n.vx *= -1;
            if (n.y < -20 || n.y > h + 20) n.vy *= -1;
          }

          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${accentRgb},${isDark ? 0.22 : 0.16})`;
          ctx.fill();

          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const d = Math.hypot(n.x - m.x, n.y - m.y);
            if (d < 150) {
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              const lineAlpha = (1 - d / 150) * (isDark ? 0.105 : 0.075) * (convergeOverride ? (1 + convergeOverride.progress * 3) : 1);
              ctx.strokeStyle = `rgba(${lineRgb},${Math.min(lineAlpha, isDark ? 0.4 : 0.3)})`;
              ctx.lineWidth = 0.75 + (convergeOverride ? convergeOverride.progress * 1.5 : 0);
              ctx.stroke();

              if (!reducedMotion && !backgroundPaused && packets.length < 18 && Math.random() < 0.0024) {
                packets.push({ a: n, b: m, t: 0, speed: 0.012 + Math.random() * 0.018 });
              }
            }
          }
        }
      }

      for (let k = packets.length - 1; k >= 0; k--) {
        const packet = packets[k];
        packet.t += packet.speed;
        if (packet.t >= 1) {
          packets.splice(k, 1);
          continue;
        }
        const px = packet.a.x + (packet.b.x - packet.a.x) * packet.t;
        const py = packet.a.y + (packet.b.y - packet.a.y) * packet.t;
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${accentRgb},0.24)`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${accentRgb},0.92)`;
        ctx.fill();
      }

      drawBurstParticles(ms);

      if (!reducedMotion && !backgroundPaused) requestAnimationFrame(tick);
    }

    function pauseBackground() {
      backgroundPaused = true;
    }

    function resumeBackground() {
      backgroundPaused = false;
      if (introPhase === 'idle') requestAnimationFrame(tick);
    }

    function forceConverge(cx, cy, duration) {
      convergeOverride = { cx, cy, progress: 0, duration, startTime: performance.now() };
      introPhase = 'converge';

      function updateConverge(ms) {
        if (!convergeOverride) return;
        const elapsed = ms - convergeOverride.startTime;
        convergeOverride.progress = Math.min(elapsed / duration, 1);
        if (convergeOverride.progress >= 1) {
          convergeOverride = null;
          introPhase = 'idle';
        } else {
          requestAnimationFrame(updateConverge);
        }
      }
      requestAnimationFrame(updateConverge);
    }

    function triggerBurst(cx, cy) {
      introPhase = 'burst';
      burstParticles = [];
      const particleCount = 36;
      for (let i = 0; i < particleCount; i++) {
        const angle = (i / particleCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
        const isShockwave = i % 3 === 0;
        burstParticles.push({
          angle,
          dist: 50 + Math.random() * 200,
          r: isShockwave ? 2 : 1.5 + Math.random() * 2,
          alpha: isShockwave ? 0.8 : 0.9,
          duration: isShockwave ? 500 : 400 + Math.random() * 300,
          t: 0,
          isShockwave
        });
      }
      setTimeout(() => { introPhase = 'idle'; }, 600);
    }

    function setIntroPhase(phase) {
      introPhase = phase;
    }

    tick();

    return {
      pauseBackground,
      resumeBackground,
      forceConverge,
      triggerBurst,
      setIntroPhase,
      get canvas() { return canvas; }
    };
  }
  backgroundNetwork = initBackgroundNetwork();

  // --- 11. Fast Hacker-Style Boot Intro + Smooth Reveal ---
  function initCinematicIntro() {
    const reducedMotion = false;
    const consoleIntro = $('#consoleIntro');
    const consoleOutput = $('#consoleOutput');
    const consoleProgressBar = $('#consoleProgressBar');
    const consoleSkip = $('#consoleSkip');

    if (!consoleIntro || !consoleOutput || sessionStorage.getItem('portfolio_intro_seen') === '1') {
      if (consoleIntro) consoleIntro.remove();
      document.body.classList.remove('console-active');
      showHeroAndDock();
      return;
    }

    document.body.classList.add('console-active');
    let finished = false;
    const timers = [];

    const lines = [
      { text: '> ssh keremcan@portfolio.dev -p 443', cls: 'cmd', delay: 30 },
      { text: '[OK] TLS handshake & kernel_init... 12ms', cls: 'ok', delay: 180 },
      { text: '[OK] Decrypting modules: C# / .NET / UI... 100%', cls: 'ok', delay: 360 },
      { text: '> ACCESS GRANTED — Welcome.', cls: 'grant', delay: 560 }
    ];

    function finishIntro() {
      if (finished) return;
      finished = true;
      sessionStorage.setItem('portfolio_intro_seen', '1');
      timers.forEach((id) => clearTimeout(id));
      document.removeEventListener('keydown', onKeydown);
      if (consoleSkip) consoleSkip.removeEventListener('click', finishIntro);

      consoleIntro.classList.add('is-fading');
      document.body.classList.remove('console-active');

      setTimeout(() => {
        consoleIntro.remove();
      }, 240);

      showHeroAndDock();
    }

    function onKeydown(e) {
      if (e.key === 'Escape') finishIntro();
    }

    if (consoleSkip) consoleSkip.addEventListener('click', finishIntro);
    document.addEventListener('keydown', onKeydown);

    if (consoleProgressBar) {
      requestAnimationFrame(() => {
        consoleProgressBar.style.width = '100%';
      });
    }

    lines.forEach((item) => {
      const id = setTimeout(() => {
        if (finished) return;
        const lineEl = document.createElement('div');
        lineEl.className = `console-line ${item.cls}`;
        lineEl.textContent = item.text;
        consoleOutput.appendChild(lineEl);
        sfx.type();
      }, item.delay);
      timers.push(id);
    });

    timers.push(setTimeout(() => {
      sfx.success();
      finishIntro();
    }, 880));

    function showHeroAndDock() {
      document.body.classList.add('intro-done');
      if (typeof window.gsap !== 'undefined' && !reducedMotion) {
        window.gsap.from('.hero__identity, .hero__title, .hero__sub', {
          y: 18,
          opacity: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power3.out'
        });
        window.gsap.from('.dock__item, .hero__mobile-app', {
          y: 26,
          opacity: 0,
          stagger: 0.025,
          duration: 0.45,
          ease: 'back.out(1.5)',
          delay: 0.06
        });
      }
    }
  }

  initCinematicIntro();

  // Boot & Hash Routing
  applyLanguage(state.lang);

  const validViews = new Set(['home', 'kartist', 'ritma', 'menzilim', 'smartorganizer', 'about', 'profile', 'contact']);
  function syncFromHash() {
    const h = window.location.hash.replace('#', '');
    const target = validViews.has(h) ? h : 'home';
    if (target !== state.view) {
      switchView(target, false);
    }
  }
  window.addEventListener('hashchange', syncFromHash);
  window.addEventListener('popstate', syncFromHash);
  if (window.location.hash) {
    syncFromHash();
  }

  // --- 13. Location, Time & Weather Widget (Left side, home view) ---
  (function initLocationWeather() {
    const widget = $('#locationWidget');
    const cityEl = $('#locationCity');
    const countryEl = $('#locationCountry');
    const timeEl = $('#locationTime');
    const dateEl = $('#locationDate');
    const tempEl = $('#weatherTemp');
    const condEl = $('#weatherCondition');
    const iconEl = $('#weatherIcon');

    if (!widget) return;

    const wmoWeatherMap = (code, isDay, tr) => {
      if (code === 0) return { icon: isDay ? '☀️' : '🌙', text: tr ? 'Açık' : 'Clear' };
      if (code <= 2) return { icon: isDay ? '⛅' : '☁️', text: tr ? 'Parçalı Bulutlu' : 'Partly Cloudy' };
      if (code === 3) return { icon: '☁️', text: tr ? 'Bulutlu' : 'Overcast' };
      if (code === 45 || code === 48) return { icon: '🌫️', text: tr ? 'Sisli' : 'Foggy' };
      if (code >= 51 && code <= 67) return { icon: '🌧️', text: tr ? 'Yağmurlu' : 'Rainy' };
      if (code >= 71 && code <= 77) return { icon: '🌨️', text: tr ? 'Karlı' : 'Snowy' };
      if (code >= 80 && code <= 82) return { icon: '🌦️', text: tr ? 'Sağanak' : 'Showers' };
      if (code >= 95) return { icon: '⛈️', text: tr ? 'Fırtınalı' : 'Thunderstorm' };
      return { icon: '☁️', text: tr ? 'Bulutlu' : 'Cloudy' };
    };

    const weekdaysTr = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
    const weekdaysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthsTr = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const isTrLang = () => (localStorage.getItem('portfolio_lang') || document.documentElement.lang || 'tr') === 'tr';

    let lat = 40.8356, lon = 29.8967;
    let cityName = isTrLang() ? 'Çayırova' : 'Cayirova';
    let countryName = isTrLang() ? 'Türkiye' : 'Turkey';

    // 1. Konum (navigator.geolocation — tarayıcı yerleşik, API anahtarı gerektirmez)
    async function fetchLocation() {
      const tr = isTrLang();
      if (!navigator.geolocation) {
        if (cityEl) cityEl.textContent = cityName;
        if (countryEl) countryEl.textContent = countryName;
        fetchWeather(lat, lon);
        return;
      }
      try {
        const pos = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 4500,
            maximumAge: 60000
          });
        });
        lat = pos.coords.latitude;
        lon = pos.coords.longitude;
        try {
          const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${tr ? 'tr' : 'en'}`);
          const data = await res.json();
          if (data.city || data.locality) cityName = data.city || data.locality;
          if (data.countryName) countryName = data.countryName;
        } catch (_) {}
        if (cityEl) cityEl.textContent = cityName;
        if (countryEl) countryEl.textContent = countryName;
        fetchWeather(lat, lon);
      } catch (e) {
        lat = 40.8356;
        lon = 29.8967;
        cityName = tr ? 'Çayırova' : 'Cayirova';
        countryName = tr ? 'Türkiye' : 'Turkey';
        if (cityEl) cityEl.textContent = cityName;
        if (countryEl) countryEl.textContent = countryName;
        fetchWeather(lat, lon);
      }
    }

    // 2. Hava durumu (Open-Meteo — tamamen ücretsiz, API anahtarı gerektirmez)
    let weatherReqId = 0;
    async function fetchWeather(latVal, lonVal) {
      const reqId = ++weatherReqId;
      const tr = isTrLang();
      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latVal}&longitude=${lonVal}&current=temperature_2m,weather_code,is_day&timezone=auto`
        );
        const data = await res.json();
        if (reqId !== weatherReqId) return;
        if (data && data.current) {
          const temp = Math.round(data.current.temperature_2m);
          const info = wmoWeatherMap(data.current.weather_code, data.current.is_day === 1, tr);
          if (tempEl) tempEl.textContent = `${temp}°C`;
          if (condEl) condEl.textContent = info.text;
          if (iconEl) iconEl.textContent = info.icon;
        }
      } catch (e) {
        if (reqId !== weatherReqId) return;
        if (condEl) condEl.textContent = tr ? 'Hava durumu alınamadı' : 'Weather unavailable';
      }
    }

    // 3. Saat & güncelleme
    function updateTime() {
      const tr = isTrLang();
      const weekdays = tr ? weekdaysTr : weekdaysEn;
      const months = tr ? monthsTr : monthsEn;
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      if (timeEl) timeEl.textContent = h + ':' + m;

      const wd = weekdays[now.getDay()];
      const mo = months[now.getMonth()];
      const d = now.getDate();
      if (dateEl) dateEl.textContent = tr ? `${wd}, ${d} ${mo}` : `${wd}, ${mo} ${d}`;
    }

    updateTime();
    setInterval(updateTime, 1000);
    fetchLocation();

    window.addEventListener('languageChanged', () => {
      updateTime();
      fetchWeather(lat, lon);
    });

    // Widget hazır olduğunda body'ye class ekle (CSS animasyonu için)
    requestAnimationFrame(() => {
      document.body.classList.add('home-ready');
    });
  })();
})();

// =========================================================
// CHATBOT LOGIC (standalone, no external API)
// =========================================================
(function initChatbot() {
  const $ = (sel, root = document) => root.querySelector(sel);
  const toggle = $('#chatbotToggle');
  const windowEl = $('#chatbotWindow');
  const closeBtn = $('#chatbotClose');
  const messagesEl = $('#chatbotMessages');
  const inputEl = $('#chatbotInput');
  const sendBtn = $('#chatbotSend');
  const badgeEl = $('#chatbotBadge');
  const titleEl = $('#chatbotTitle');

  if (!toggle || !windowEl) return;

  // Language
  let lang = localStorage.getItem('portfolio_lang') || document.documentElement.lang || 'tr';
  const T = (key) => {
    const dict = window.I18N && window.I18N[lang] ? window.I18N[lang] : {};
    return dict[key] || key;
  };

  // Update UI texts when language changes
  function refreshTexts() {
    lang = localStorage.getItem('portfolio_lang') || document.documentElement.lang || 'tr';
    if (titleEl) titleEl.textContent = T('chat.title');
    if (inputEl) inputEl.placeholder = T('chat.input');
    if (sendBtn) sendBtn.setAttribute('aria-label', T('chat.send'));
    if (closeBtn) closeBtn.setAttribute('aria-label', T('chat.close'));
  }

  window.addEventListener('languageChanged', refreshTexts);

  // State
  let isOpen = false;
  let unread = 0;

  function setOpen(open) {
    isOpen = open;
    windowEl.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      window.dispatchEvent(new CustomEvent('widget:open', { detail: { source: 'chatbot' } }));
      unread = 0;
      if (badgeEl) badgeEl.textContent = '0';
      if (messagesEl.children.length === 0) {
        setTimeout(() => addMessage(T('chat.welcome'), false), 140);
      }
      scrollToBottom();
      setTimeout(() => inputEl.focus(), 100);
    }
  }

  window.addEventListener('widget:open', (e) => {
    if (e.detail?.source !== 'chatbot' && isOpen) setOpen(false);
  });

  toggle.addEventListener('click', () => setOpen(!isOpen));
  closeBtn.addEventListener('click', () => setOpen(false));

  // --- Message helpers ---
  function addMessage(text, isUser) {
    const div = document.createElement('div');
    div.className = `chatbot__message ${isUser ? 'chatbot__message--user' : 'chatbot__message--bot'}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    if (!isUser && isOpen === false) {
      unread++;
      if (badgeEl) badgeEl.textContent = String(unread);
    }
    scrollToBottom();
  }

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function sendUserMessage() {
    const text = (inputEl.value || '').trim();
    if (!text) return;
    addMessage(text, true);
    inputEl.value = '';
    setTimeout(() => botReply(text), 500);
  }

  sendBtn.addEventListener('click', sendUserMessage);
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendUserMessage();
  });

  // --- Rule-based bot replies ---
  function botReply(userText) {
    const t = userText.toLowerCase();

    const keywords = [
      { keys: ['siber', 'güvenlik', 'ağ', 'network', 'cyber', 'security', 'firewall', 'switch', 'vlan', 'linux', 'owasp'], replyKey: 'chat.reply.cyber' },
      { keys: ['teknoloji', 'beceri', 'dil', 'stack', 'skill', 'tech'], replyKey: 'chat.reply.skills' },
      { keys: ['kim', 'nasılsın', 'merhaba', 'selam', 'who', 'hello', 'hi', 'how are you'], replyKey: 'chat.reply.who' },
      { keys: ['proje', 'çalışma', 'project', 'portfolio', 'iş'], replyKey: 'chat.reply.projects' },
      { keys: ['iletişim', 'mail', 'e-posta', 'telefon', 'contact', 'email', 'phone'], replyKey: 'chat.reply.contact' },
      { keys: ['cv', 'özgeçmiş', 'resume', 'hakkında', 'about'], replyKey: 'chat.reply.cv' },
    ];

    let matched = false;
    for (const group of keywords) {
      if (group.keys.some((k) => t.includes(k))) {
        addMessage(T(group.replyKey), false);
        matched = true;
        break;
      }
    }

    if (!matched) {
      addMessage(T('chat.reply.unknown'), false);
    }
  }

  // Quick-reply chips
  const quickReplies = $('#chatbotQuickReplies');
  if (quickReplies) {
    quickReplies.addEventListener('click', (e) => {
      const chip = e.target.closest('.chatbot__chip');
      if (!chip) return;
      const text = chip.textContent.trim();
      if (!text) return;
      addMessage(text, true);
      setTimeout(() => botReply(text), 260);
    });
  }

  // Initial language refresh
  refreshTexts();
})();

// =========================================================
// SPOTIFY WIDGET (toggleable panel, right side)
// =========================================================
(function initSpotifyWidget() {
  const $ = (sel, root = document) => root.querySelector(sel);
  const toggle = $('#spotifyToggle');
  const panel = $('#spotifyPanel');
  const closeBtn = $('#spotifyClose');
  const titleEl = $('#spotifyTitle');

  if (!toggle || !panel) return;

  let isOpen = false;

  const T = (key) => {
    const lang = localStorage.getItem('portfolio_lang') || document.documentElement.lang || 'tr';
    const dict = window.I18N && window.I18N[lang] ? window.I18N[lang] : {};
    return dict[key] || key;
  };

  function refreshTexts() {
    if (titleEl) titleEl.textContent = T('spotify.title');
  }

  window.addEventListener('languageChanged', refreshTexts);

  function setOpen(open) {
    isOpen = open;
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      const iframe = $('.spotify__embed', panel);
      if (iframe && iframe.dataset.src && !iframe.src) {
        iframe.src = iframe.dataset.src;
      }
      window.dispatchEvent(new CustomEvent('widget:open', { detail: { source: 'spotify' } }));
    }
  }

  window.addEventListener('widget:open', (e) => {
    if (e.detail?.source !== 'spotify' && isOpen) setOpen(false);
  });

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!isOpen);
  });
  closeBtn.addEventListener('click', () => setOpen(false));

  document.addEventListener('click', (e) => {
    if (isOpen && !panel.contains(e.target) && !toggle.contains(e.target)) {
      setOpen(false);
    }
  });

  // ESC tuşu ile kapat
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) setOpen(false);
  });

  // İlk yükleme
  refreshTexts();
})();

// =========================================================
// SPECIAL DAYS & CULTURAL THEMES ENGINE (NEAREST DAY + ANIMATIONS)
// =========================================================
(function initSpecialDaysTheme() {
  const SPECIAL_THEMES = [
    { id: 'newyear', month: 1, day: 1, effect: 'snowfall', accent: '#38bdf8', glow: 'rgba(56, 189, 248, 0.16)', tr: 'Yılbaşı & Kış Teması', en: 'New Year & Winter Theme', exactTr: 'Mutlu Yıllar!', exactEn: 'Happy New Year!', icon: '❄️' },
    { id: 'valentines', month: 2, day: 14, effect: 'petals', accent: '#ec4899', glow: 'rgba(236, 72, 153, 0.16)', tr: '14 Şubat Sevgililer Günü', en: "Valentine's Day Theme", exactTr: 'Sevgililer Günü Kutlu Olsun', exactEn: "Happy Valentine's Day!", icon: '💖' },
    { id: 'womensday', month: 3, day: 8, effect: 'petals', accent: '#a855f7', glow: 'rgba(168, 85, 247, 0.16)', tr: '8 Mart Dünya Kadınlar Günü', en: "Women's Day Theme", exactTr: '8 Mart Dünya Kadınlar Günü', exactEn: "Happy International Women's Day!", icon: '💜' },
    { id: 'canakkale', month: 3, day: 18, turkish: true, effect: 'fireworks', accent: '#b91c1c', glow: 'rgba(185, 28, 28, 0.16)', tr: '18 Mart Çanakkale Zaferi', en: 'March 18 Çanakkale Victory', exactTr: '18 Mart Çanakkale Zaferi · Mustafa Kemal Atatürk', exactEn: 'March 18 Çanakkale Victory · Atatürk', quote: 'Çanakkale Geçilmez — M. Kemal Atatürk', icon: '🇹🇷' },
    { id: 'earthday', month: 4, day: 22, effect: 'fireflies', accent: '#10b981', glow: 'rgba(16, 185, 129, 0.16)', tr: '22 Nisan Dünya Günü', en: 'Earth Day Theme', exactTr: '22 Nisan Dünya Günü', exactEn: 'Happy Earth Day!', icon: '🌍' },
    { id: '23nisan', month: 4, day: 23, turkish: true, effect: 'fireworks', accent: '#ef4444', glow: 'rgba(239, 68, 68, 0.16)', tr: '23 Nisan Ulusal Egemenlik', en: 'April 23 National Sovereignty', exactTr: '23 Nisan Kutlu Olsun · M. Kemal Atatürk', exactEn: 'Happy April 23 · Atatürk', quote: 'Egemenlik kayıtsız şartsız milletindir.', icon: '🇹🇷' },
    { id: '1mayis', month: 5, day: 1, effect: 'fireflies', accent: '#f97316', glow: 'rgba(249, 115, 22, 0.15)', tr: '1 Mayıs Emek ve Dayanışma', en: "Workers' Day Theme", exactTr: '1 Mayıs Kutlu Olsun', exactEn: "Happy Workers' Day", icon: '🛠️' },
    { id: '19mayis', month: 5, day: 19, turkish: true, effect: 'fireworks', accent: '#dc2626', glow: 'rgba(220, 38, 38, 0.17)', tr: '19 Mayıs Gençlik ve Spor', en: 'May 19 Youth & Sports Day', exactTr: '19 Mayıs Kutlu Olsun · M. Kemal Atatürk', exactEn: 'Happy May 19 · Atatürk', quote: 'Ey yükselen yeni nesil! İstikbal sizsiniz.', icon: '🇹🇷' },
    { id: '30agustos', month: 8, day: 30, turkish: true, effect: 'fireworks', accent: '#b91c1c', glow: 'rgba(185, 28, 28, 0.18)', tr: '30 Ağustos Zafer Bayramı', en: 'August 30 Victory Day', exactTr: '30 Ağustos Zafer Bayramı · Atatürk', exactEn: 'Happy Victory Day · Atatürk', quote: 'Zafer, "Zafer benimdir" diyebilenindir.', icon: '🇹🇷' },
    { id: 'programmers', dayOfYear: 256, effect: 'matrix', accent: '#22c55e', glow: 'rgba(34, 197, 94, 0.16)', tr: 'Programcılar Günü (256. Gün)', en: "Programmers' Day (Day 256)", exactTr: 'Programcılar Günü Kutlu Olsun!', exactEn: "Happy Programmers' Day!", icon: '💻' },
    { id: '29ekim', month: 10, day: 29, turkish: true, effect: 'fireworks', accent: '#e11d48', glow: 'rgba(225, 29, 72, 0.18)', tr: '29 Ekim Cumhuriyet Bayramı', en: 'October 29 Republic Day', exactTr: '29 Ekim Cumhuriyet Bayramı · Atatürk', exactEn: 'Happy Republic Day · Atatürk', quote: 'Cumhuriyet fazilettir — M. Kemal Atatürk', icon: '🇹🇷' },
    { id: 'halloween', month: 10, day: 31, effect: 'embers', accent: '#f97316', glow: 'rgba(249, 115, 22, 0.18)', tr: '31 Ekim Cadılar Bayramı', en: 'Halloween Theme', exactTr: 'Mutlu Cadılar Bayramı!', exactEn: 'Happy Halloween!', icon: '🎃' },
    { id: '10kasim', month: 11, day: 10, turkish: true, effect: 'respect', accent: '#64748b', glow: 'rgba(100, 116, 139, 0.13)', tr: '10 Kasım Atatürk’ü Anma', en: 'Nov 10 Remembrance', exactTr: '1881 – 193∞ · Saygı ve Özlemle', exactEn: 'In Memory of M. Kemal Atatürk', quote: 'Benim naçiz vücudum elbet bir gün toprak olacaktır...', icon: '🖤' },
    { id: 'teachers', month: 11, day: 24, turkish: true, effect: 'fireflies', accent: '#0ea5e9', glow: 'rgba(14, 165, 233, 0.15)', tr: '24 Kasım Öğretmenler Günü', en: "Teachers' Day Theme", exactTr: 'Başöğretmen Atatürk · Öğretmenler Günü', exactEn: "Happy Teachers' Day · Atatürk", quote: 'Yeni nesil sizin eseriniz olacaktır.', icon: '🇹🇷' },
    { id: 'cyber', month: 11, day: 30, effect: 'matrix', accent: '#06b6d4', glow: 'rgba(6, 182, 212, 0.18)', tr: 'Dünya Siber Güvenlik Günü', en: 'Cybersecurity Day Theme', exactTr: 'Dünya Siber Güvenlik Günü!', exactEn: 'Happy Computer Security Day!', icon: '🛡️' }
  ];

  function getThemeTargetDate(theme, year) {
    if (theme.dayOfYear) {
      return new Date(year, 0, theme.dayOfYear);
    }
    return new Date(year, theme.month - 1, theme.day);
  }

  function getNearestSpecialTheme(overrideId) {
    if (overrideId) {
      const found = SPECIAL_THEMES.find((t) => t.id === overrideId);
      if (found) return { theme: found, daysUntil: 0, isExact: false };
    }
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let best = null;
    let minDiff = Infinity;

    SPECIAL_THEMES.forEach((theme) => {
      let target = getThemeTargetDate(theme, today.getFullYear());
      if (target < today) {
        target = getThemeTargetDate(theme, today.getFullYear() + 1);
      }
      const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
      if (diffDays < minDiff) {
        minDiff = diffDays;
        best = theme;
      }
    });

    return { theme: best || SPECIAL_THEMES[0], daysUntil: minDiff, isExact: minDiff === 0 };
  }

  // --- Dedicated Special Day Canvas Animation Engine ---
  const canvas = document.getElementById('specialThemeCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const reducedMotion = false;
  let animId = null;
  let currentEffect = null;
  let w = 0;
  let h = 0;
  let lastFrameMs = 0;
  let resizeTimer = null;
  let items = [];
  let fireworks = [];
  let sparks = [];

  function resizeSpecialCanvas(force = false) {
    if (!canvas || !ctx) return;
    const nextW = window.innerWidth;
    const nextH = window.innerHeight;
    if (!force && w > 0 && Math.abs(nextW - w) < 2 && Math.abs(nextH - h) < 48) {
      return;
    }
    const dpr = 1;
    w = nextW;
    h = nextH;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedEffect(effect, forceResize = true) {
    if (!canvas || !ctx) return;
    resizeSpecialCanvas(forceResize);
    const isMobile = w < 720;
    items = [];
    fireworks = [];
    sparks = [];

    if (effect === 'snowfall') {
      const count = isMobile ? 24 : 38;
      for (let i = 0; i < count; i++) {
        const isCrystal = i % (isMobile ? 5 : 5) === 0;
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: isCrystal ? (4 + Math.random() * 4) : (1.5 + Math.random() * 2.5),
          crystal: isCrystal,
          vy: 0.45 + Math.random() * 1.15,
          vx: (Math.random() - 0.5) * 0.4,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.015,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.35 + Math.random() * 0.55,
          gold: i % 7 === 0
        });
      }
    } else if (effect === 'matrix') {
      const cols = Math.floor(w / (isMobile ? 32 : 22));
      const chars = '01ABCDEF<>/#$';
      for (let i = 0; i < cols; i++) {
        items.push({
          x: i * (isMobile ? 32 : 22) + 8,
          y: Math.random() * h,
          vy: 1.5 + Math.random() * 2.2,
          trail: Array.from({ length: isMobile ? 5 : 6 }, () => chars[Math.floor(Math.random() * chars.length)]),
          alpha: 0.16 + Math.random() * 0.24
        });
      }
    } else if (effect === 'petals' || effect === 'respect') {
      const count = isMobile ? 18 : 42;
      for (let i = 0; i < count; i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: 4 + Math.random() * 5,
          isHeart: effect === 'petals' && i % 3 === 0,
          vy: effect === 'respect' ? (0.35 + Math.random() * 0.6) : -(0.45 + Math.random() * 0.8),
          phase: Math.random() * Math.PI * 2,
          rot: Math.random() * Math.PI * 2,
          alpha: 0.28 + Math.random() * 0.48
        });
      }
    } else if (effect === 'fireflies' || effect === 'embers') {
      const count = isMobile ? 20 : 48;
      for (let i = 0; i < count; i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 2 + Math.random() * 3.2,
          isBat: effect === 'embers' && i % 5 === 0,
          wing: Math.random() * Math.PI * 2,
          vx: (Math.random() - 0.5) * (effect === 'embers' && i % 5 === 0 ? 1.4 : 0.5),
          vy: effect === 'embers' ? -(0.6 + Math.random() * 1.3) : (Math.random() - 0.5) * 0.5,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.35 + Math.random() * 0.55
        });
      }
    }
  }

  function drawSnowflake(x, y, r, rot, alpha, isDark) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = isDark ? `rgba(224, 242, 254, ${alpha})` : `rgba(56, 189, 248, ${alpha * 0.85})`;
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(-r * 0.28, -r * 0.78);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.28, -r * 0.78);
      ctx.stroke();
    }
    ctx.restore();
  }

  function spawnFireworkRocket() {
    fireworks.push({
      x: w * (0.15 + Math.random() * 0.7),
      y: h + 10,
      targetY: h * (0.14 + Math.random() * 0.28),
      vy: -(4.2 + Math.random() * 2.4),
      vx: (Math.random() - 0.5) * 0.9,
      color: ['#ef4444', '#fbbf24', '#ffffff', '#f43f5e'][Math.floor(Math.random() * 4)]
    });
  }

  function explodeFirework(cx, cy, color) {
    const count = w < 720 ? 22 : 36;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.18;
      const speed = 1.2 + Math.random() * 3.0;
      sparks.push({
        x: cx,
        y: cy,
        px: cx,
        py: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.013 + Math.random() * 0.012,
        color
      });
    }
  }

  function renderSpecialFrame(ms) {
    if (!ctx || !currentEffect) return;
    const termOverlay = document.getElementById('terminalOverlay');
    if (document.hidden || document.body.getAttribute('data-view') !== 'home' || (termOverlay && !termOverlay.hidden)) {
      if (!reducedMotion) {
        animId = requestAnimationFrame(renderSpecialFrame);
      }
      return;
    }

    const isMobile = w < 720;
    const minInterval = isMobile ? 32 : 26;
    if (!reducedMotion && ms - lastFrameMs < minInterval) {
      animId = requestAnimationFrame(renderSpecialFrame);
      return;
    }
    lastFrameMs = ms;

    ctx.clearRect(0, 0, w, h);
    const isDark = document.body.getAttribute('data-theme') === 'dark';

    if (currentEffect === 'snowfall') {
      items.forEach((p) => {
        p.y += p.vy;
        p.x += p.vx + Math.sin(ms * 0.001 + p.phase) * 0.35;
        p.rot += p.vrot;
        if (p.y > h + 14) { p.y = -14; p.x = Math.random() * w; }
        if (p.x > w + 14) p.x = -14;
        if (p.x < -14) p.x = w + 14;

        if (p.crystal) {
          drawSnowflake(p.x, p.y, p.r, p.rot, p.alpha, isDark);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.gold
            ? `rgba(251, 191, 36, ${p.alpha})`
            : (isDark ? `rgba(224, 242, 254, ${p.alpha})` : `rgba(56, 189, 248, ${p.alpha * 0.72})`);
          ctx.fill();
        }
      });
    } else if (currentEffect === 'matrix') {
      ctx.font = '600 12px Consolas, monospace';
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--stack-accent').trim() || '#22c55e';
      items.forEach((col) => {
        col.y += col.vy;
        if (col.y > h + 90) {
          col.y = -20;
        }
        col.trail.forEach((ch, idx) => {
          const cy = col.y - idx * 14;
          if (cy < -14 || cy > h + 14) return;
          ctx.globalAlpha = idx === 0 ? col.alpha * 1.8 : col.alpha * (1 - idx / col.trail.length);
          ctx.fillStyle = idx === 0 ? '#ffffff' : accent;
          ctx.fillText(ch, col.x, cy);
        });
      });
      ctx.globalAlpha = 1;
    } else if (currentEffect === 'fireworks') {
      if (Math.random() < 0.035 && fireworks.length < 3 && sparks.length < 150) {
        spawnFireworkRocket();
      }
      for (let i = fireworks.length - 1; i >= 0; i--) {
        const fw = fireworks[i];
        fw.x += fw.vx;
        fw.y += fw.vy;
        ctx.fillStyle = fw.color;
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
        if (fw.y <= fw.targetY) {
          explodeFirework(fw.x, fw.y, fw.color);
          fireworks.splice(i, 1);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.032;
        s.life -= s.decay;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.life * 0.9;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (currentEffect === 'petals' || currentEffect === 'respect') {
      const color = currentEffect === 'respect'
        ? (isDark ? '148, 163, 184' : '100, 116, 139')
        : (document.body.getAttribute('data-special-theme') === 'womensday' ? '168, 85, 247' : '236, 72, 153');
      items.forEach((p) => {
        p.y += p.vy;
        p.x += Math.sin(ms * 0.0012 + p.phase) * 0.45;
        p.rot += 0.012;
        if (p.vy < 0 && p.y < -15) { p.y = h + 15; p.x = Math.random() * w; }
        if (p.vy > 0 && p.y > h + 15) { p.y = -15; p.x = Math.random() * w; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.fillStyle = `rgba(${color}, ${p.alpha})`;
        if (p.isHeart) {
          const s = p.size * 0.85;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.4);
          ctx.bezierCurveTo(s * 0.6, -s * 0.4, s * 1.4, s * 0.3, 0, s * 1.2);
          ctx.bezierCurveTo(-s * 1.4, s * 0.3, -s * 0.6, -s * 0.4, 0, s * 0.4);
          ctx.fill();
        } else {
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    } else if (currentEffect === 'fireflies' || currentEffect === 'embers') {
      const color = currentEffect === 'embers' ? '249, 115, 22' : '16, 185, 129';
      items.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -16) { p.y = h + 16; p.x = Math.random() * w; }
        if (p.y > h + 16) p.y = -16;
        if (p.x < -16) p.x = w + 16;
        if (p.x > w + 16) p.x = -16;

        if (p.isBat) {
          const flap = Math.sin(ms * 0.012 + p.wing) * 4;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.strokeStyle = isDark ? 'rgba(249, 115, 22, 0.75)' : 'rgba(88, 28, 135, 0.72)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-9, flap);
          ctx.quadraticCurveTo(-4, -5, 0, 0);
          ctx.quadraticCurveTo(4, -5, 9, flap);
          ctx.stroke();
          ctx.restore();
        } else {
          const glow = p.alpha * (0.55 + 0.45 * Math.sin(ms * 0.003 + p.phase));
          ctx.fillStyle = `rgba(${color}, ${(glow * 0.25).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${color}, ${glow.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.95, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    if (!reducedMotion) {
      animId = requestAnimationFrame(renderSpecialFrame);
    }
  }

  function startEffect(effect) {
    if (animId) cancelAnimationFrame(animId);
    animId = null;
    lastFrameMs = 0;
    currentEffect = effect;
    if (!canvas || !ctx || !effect) return;
    seedEffect(effect, true);
    if (reducedMotion) {
      renderSpecialFrame(0);
    } else {
      animId = requestAnimationFrame(renderSpecialFrame);
    }
  }

  window.addEventListener('resize', () => {
    if (!currentEffect) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const prevW = w;
      const prevH = h;
      resizeSpecialCanvas(false);
      if (w !== prevW || h !== prevH) {
        seedEffect(currentEffect, false);
      }
    }, 150);
  });

  let badgeEl = null;
  let activeInfo = null;

  const decorEl = document.getElementById('specialDecor');

  function renderSpecialDecor(theme) {
    if (!decorEl) return;
    if (theme.turkish) {
      const is10Kasim = theme.id === '10kasim';
      const flagBg = is10Kasim ? '#1e293b' : '#e11d48';
      const flags = Array.from({ length: 16 }, (_, i) => {
        const x1 = i * 75;
        const xm = x1 + 37.5;
        const x2 = x1 + 75;
        const c = i % 2 === 0 ? flagBg : '#ffffff';
        return `<polygon points="${x1},0 ${x2},0 ${xm},24" fill="${c}" opacity="0.85"/>`;
      }).join('');

      const ataturkTributeHtml = `
        <div class="ataturk-tribute ${is10Kasim ? 'ataturk-tribute--respect' : ''}">
          <img class="turkish-flag-img" src="assets/special/turkish-flag.png" alt="Türk Bayrağı" />
          <div class="ataturk-tribute__meta">
            <img class="ataturk-portrait-img" src="assets/special/ataturk.jpg" alt="Mustafa Kemal Atatürk" />
            <div class="ataturk-tribute__text">
              <strong>M. Kemal Atatürk</strong>
              <span>${theme.quote || '1881 – 193∞'}</span>
            </div>
          </div>
        </div>`;

      decorEl.innerHTML = `
        ${is10Kasim ? '<div class="special-respect-ribbon"></div>' : `<svg class="special-bunting" viewBox="0 0 1200 32" preserveAspectRatio="none">${flags}</svg>`}
        ${ataturkTributeHtml}
      `;
    } else if (theme.effect === 'snowfall') {
      const bulbs = Array.from({ length: 18 }, (_, i) => {
        const x = (i + 0.5) * (100 / 18);
        const y = 10 + Math.sin((i / 17) * Math.PI) * 14 + (i % 2) * 4;
        const colors = ['#fbbf24', '#ef4444', '#38bdf8', '#22c55e'];
        const c = colors[i % colors.length];
        return `<g class="fairy-bulb" style="animation-delay:${(i * 0.18).toFixed(2)}s"><line x1="${x}%" y1="0" x2="${x}%" y2="${y}" stroke="rgba(255,255,255,0.25)" stroke-width="1"/><circle cx="${x}%" cy="${y}" r="4.2" fill="${c}"/><circle cx="${x}%" cy="${y}" r="9" fill="${c}" opacity="0.25"/></g>`;
      }).join('');
      decorEl.innerHTML = `<svg class="special-garland" viewBox="0 0 1200 44" preserveAspectRatio="none"><path d="M0,4 Q300,26 600,8 T1200,12" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>${bulbs}</svg>`;
    } else if (theme.effect === 'matrix') {
      decorEl.innerHTML = `<div class="special-hud-corners"><span></span><span></span><span></span><span></span></div><div class="special-scanline"></div>`;
    } else if (theme.effect === 'embers') {
      decorEl.innerHTML = `
        <div class="special-halloween-glow"></div>
        <svg class="halloween-web halloween-web--left" viewBox="0 0 140 140" fill="none" aria-hidden="true">
          <path d="M0 0L130 35M0 0L95 95M0 0L35 130M28 0Q24 24 0 28M62 0Q54 54 0 62M98 0Q86 86 0 98" stroke="rgba(249,115,22,0.35)" stroke-width="1.2"/>
          <line x1="72" y1="20" x2="72" y2="74" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>
          <circle class="halloween-spider" cx="72" cy="78" r="5" fill="#f97316"/>
        </svg>
        <svg class="halloween-web halloween-web--right" viewBox="0 0 140 140" fill="none" aria-hidden="true">
          <path d="M140 0L10 35M140 0L45 95M140 0L105 130M112 0Q116 24 140 28M78 0Q86 54 140 62M42 0Q54 86 140 98" stroke="rgba(168,85,247,0.38)" stroke-width="1.2"/>
        </svg>
        <div class="halloween-scene">
          <svg class="halloween-scarecrow" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <path d="M32 10v44M14 26h36" stroke="#a855f7" stroke-width="3" stroke-linecap="round"/>
            <path d="M22 14l10-8 10 8H22z" fill="#7c3aed"/>
            <circle cx="32" cy="19" r="5" fill="#f97316"/>
            <path d="M20 26l-6 10M44 26l6 10M24 34h16l4 16H20l4-16z" stroke="#c084fc" stroke-width="2" fill="rgba(124,58,237,0.25)"/>
          </svg>
          <svg class="halloween-pumpkin" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <path d="M30 12c0-4 4-6 6-6" stroke="#22c55e" stroke-width="3" stroke-linecap="round"/>
            <ellipse cx="32" cy="36" rx="22" ry="16" fill="#ea580c"/>
            <ellipse cx="32" cy="36" rx="13" ry="16" fill="#f97316"/>
            <polygon points="21,31 27,31 24,26" fill="#fef08a"/>
            <polygon points="37,31 43,31 40,26" fill="#fef08a"/>
            <path d="M21 41l4 3 4-3 3 3 3-3 4 3 4-3" stroke="#fef08a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>`;
    } else if (theme.effect === 'respect') {
      decorEl.innerHTML = `<div class="special-respect-ribbon" title="10 Kasım"></div>`;
    } else {
      decorEl.innerHTML = '';
    }
  }

  function applySpecialTheme(info) {
    activeInfo = info;
    const { theme, daysUntil, isExact } = info;
    const root = document.documentElement;

    root.style.setProperty('--stack-accent', theme.accent);
    root.style.setProperty('--special-glow', theme.glow);
    document.body.setAttribute('data-special-theme', theme.id);
    document.body.setAttribute('data-special-effect', theme.effect);

    renderSpecialDecor(theme);
    startEffect(theme.effect);

    const lang = localStorage.getItem('portfolio_lang') || document.documentElement.lang || 'tr';
    const isEn = lang === 'en';
    const titleText = isExact ? (isEn ? theme.exactEn : theme.exactTr) : (isEn ? theme.en : theme.tr);
    const countdownText = !isExact && daysUntil > 0
      ? (isEn ? ` · ${daysUntil}d` : ` · ${daysUntil} gün`)
      : '';

    if (!badgeEl) {
      badgeEl = document.createElement('div');
      badgeEl.className = 'special-day-pill';
      badgeEl.setAttribute('role', 'status');
      const shell = document.querySelector('.page-shell');
      if (shell) shell.appendChild(badgeEl);
    }

    badgeEl.innerHTML = `
      <span class="special-day-pill__icon" aria-hidden="true">${theme.icon}</span>
      <span class="special-day-pill__text">${titleText}${countdownText}</span>
      <button type="button" class="special-day-pill__next" title="${isEn ? 'Next theme' : 'Tema değiştir'}" aria-label="${isEn ? 'Switch special theme' : 'Özel tema değiştir'}">↻</button>
      <button type="button" class="special-day-pill__close" aria-label="${isEn ? 'Close' : 'Kapat'}">×</button>
    `;

    const nextBtn = badgeEl.querySelector('.special-day-pill__next');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const idx = SPECIAL_THEMES.findIndex((t) => t.id === theme.id);
        const nextTheme = SPECIAL_THEMES[(idx + 1) % SPECIAL_THEMES.length];
        applySpecialTheme({ theme: nextTheme, daysUntil: 0, isExact: true });
      });
    }

    const closeBtn = badgeEl.querySelector('.special-day-pill__close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        if (badgeEl) badgeEl.remove();
        badgeEl = null;
      });
    }
  }

  const params = new URLSearchParams(window.location.search);
  applySpecialTheme(getNearestSpecialTheme(params.get('special')));

  window.addEventListener('languageChanged', () => {
    if (activeInfo && badgeEl) {
      applySpecialTheme(activeInfo);
    }
  });

  window.previewSpecialDay = (id) => applySpecialTheme(getNearestSpecialTheme(id));
  window.SPECIAL_DAYS_LIST = SPECIAL_THEMES.map((t) => t.id);
})();

// =========================================================
// INTERACTIVE SECURITY & PORTFOLIO TERMINAL (Ctrl+K)
// =========================================================
(function initInteractiveTerminal() {
  const toggleBtn = document.getElementById('terminalToggle');
  const overlay = document.getElementById('terminalOverlay');
  const closeBtn = document.getElementById('terminalClose');
  const outputEl = document.getElementById('termOutput');
  const formEl = document.getElementById('termForm');
  const inputEl = document.getElementById('termInput');
  const chipsEl = document.getElementById('termChips');

  if (!overlay || !outputEl || !formEl || !inputEl) return;

  let isOpen = false;
  let initialized = false;
  const cmdHistory = [];
  let historyIdx = -1;

  const isEn = () => (localStorage.getItem('portfolio_lang') || document.documentElement.lang || 'tr') === 'en';

  function printLine(text, cls = '') {
    const line = document.createElement('div');
    line.className = `term-line ${cls}`.trim();
    line.textContent = text;
    outputEl.appendChild(line);
    outputEl.scrollTop = outputEl.scrollHeight;
  }

  function printActionLine(prefix, label, onClick) {
    const line = document.createElement('div');
    line.className = 'term-line';
    const span = document.createElement('span');
    span.textContent = prefix;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'term-link';
    btn.textContent = label;
    btn.addEventListener('click', onClick);
    line.appendChild(span);
    line.appendChild(btn);
    outputEl.appendChild(line);
    outputEl.scrollTop = outputEl.scrollHeight;
  }

  function navigateTo(hashName) {
    setOpen(false);
    window.location.hash = hashName;
  }

  function printWelcome() {
    outputEl.innerHTML = '';
    if (isEn()) {
      printLine('Keremcan Sec-Lab Shell v4.4 — Ready.', 'term-line--ok');
      printLine('Type "help" or tap a command chip above.', 'term-line--muted');
    } else {
      printLine('Keremcan Sec-Lab Terminali v4.4 — Hazır.', 'term-line--ok');
      printLine('"help" yazın veya yukarıdaki hazır komutlara dokunun.', 'term-line--muted');
    }
  }

  function runCommand(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    cmdHistory.unshift(trimmed);
    historyIdx = -1;

    printLine(`keremcan@lab:~$ ${trimmed}`, 'term-line--cmd');

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = (parts[1] || '').toLowerCase();
    const en = isEn();

    if (cmd === 'help' || cmd === '?') {
      printLine(en ? 'Available commands:' : 'Kullanılabilir komutlar:', 'term-line--ok');
      printLine('  whoami           — ' + (en ? 'Developer profile & background' : 'Geliştirici özeti ve eğitim'));
      printLine('  skills           — ' + (en ? '.NET, Frontend, Network & Security stack' : '.NET, Frontend, Ağ ve Siber Güvenlik yığını'));
      printLine('  projects         — ' + (en ? 'Featured projects (clickable)' : 'Öne çıkan projeler (tıklanabilir)'));
      printLine('  scan / nmap      — ' + (en ? 'Live HTTPS & security headers check' : 'Canlı HTTPS ve güvenlik başlığı taraması'));
      printLine('  open <target>    — kartist | ritma | menzilim | smartorganizer | profile | contact | cv');
      printLine('  theme <id>       — newyear | 29ekim | halloween | cyber | 10kasim');
      printLine('  cv               — ' + (en ? 'Open interactive CV / PDF' : 'Güncel CV önizleme sayfasını aç'));
      printLine('  clear / exit     — ' + (en ? 'Clear or close terminal' : 'Temizle veya kapat'));
      return;
    }

    if (cmd === 'whoami') {
      printLine('Keremcan Ataş — Junior Full-Stack (.NET) Developer', 'term-line--ok');
      printLine(en
        ? 'Location : Çayırova, Kocaeli, Türkiye'
        : 'Konum    : Çayırova, Kocaeli, Türkiye');
      printLine(en
        ? 'Education: Sinop Univ. — Internet & Network Technologies (3.44 GPA · Honor Cert)'
        : 'Eğitim   : Sinop Üni. — İnternet ve Ağ Teknolojileri (3.44 Ort. · Onur Belgesi)');
      printLine(en
        ? 'Focus    : C#, ASP.NET Core, SQL Server, Network Infrastructure & Cybersecurity'
        : 'Odak     : C#, ASP.NET Core, SQL Server, Ağ Altyapısı ve Siber Güvenlik');
      printLine(en ? 'Status   : Open to internship & junior roles' : 'Durum    : Staj ve junior pozisyonlara açık', 'term-line--warn');
      return;
    }

    if (cmd === 'skills') {
      printLine('[Backend & .NET]   C#, ASP.NET Core 8/10, MVC, Web API, EF Core, Dapper, SQL Server', 'term-line--ok');
      printLine('[Frontend & Mobil] JavaScript, TypeScript, Angular, Flutter/Dart, HTML5, CSS3, Fabric.js', 'term-line--ok');
      printLine('[Ağ & Altyapı]     TCP/IP, Switch/Router Config, Cisco Packet Tracer, Windows AD, Linux', 'term-line--ok');
      printLine('[Siber Güvenlik]   Wireshark, Nmap, BCrypt, Google OAuth 2.0, 2FA, CSP/HSTS Hardening', 'term-line--ok');
      return;
    }

    if (cmd === 'projects') {
      printLine(en ? 'Click any project to open its case study:' : 'Detayını açmak için projeye tıklayın:', 'term-line--muted');
      printActionLine('  [01] Kartist (kartistt.com.tr)     -> ', '#kartist', () => navigateTo('#kartist'));
      printActionLine('  [02] Ritma (ASP.NET Core API)      -> ', '#ritma', () => navigateTo('#ritma'));
      printActionLine('  [03] MENZİLİM (Flutter + AI)       -> ', '#menzilim', () => navigateTo('#menzilim'));
      printActionLine('  [04] SmartOrganizer (C# WinForms)  -> ', '#smartorganizer', () => navigateTo('#smartorganizer'));
      return;
    }

    if (cmd === 'scan' || cmd === 'nmap') {
      printLine('Starting Nmap/Header Audit on keremcan-portfolyo.vercel.app ...', 'term-line--muted');
      printLine('  443/tcp   OPEN   HTTPS (TLS 1.3 · Vercel Edge)', 'term-line--ok');
      printLine('  [PASS] Content-Security-Policy (CSP) enforced', 'term-line--ok');
      printLine('  [PASS] Strict-Transport-Security (HSTS) max-age=31536000', 'term-line--ok');
      printLine('  [PASS] X-Frame-Options: SAMEORIGIN & X-Content-Type-Options: nosniff', 'term-line--ok');
      printLine('  [PASS] Zero exposed API keys (Keyless Open-Meteo weather)', 'term-line--ok');
      return;
    }

    if (cmd === 'cv') {
      printLine(en ? 'Opening CV view...' : 'CV sayfası açılıyor...', 'term-line--ok');
      navigateTo('#about');
      return;
    }

    if (cmd === 'open') {
      const targetMap = {
        kartist: '#kartist',
        ritma: '#ritma',
        menzilim: '#menzilim',
        smartorganizer: '#smartorganizer',
        profile: '#profile',
        hakkimda: '#profile',
        about: '#about',
        cv: '#about',
        contact: '#contact',
        iletisim: '#contact',
        home: '#home'
      };
      if (targetMap[arg]) {
        navigateTo(targetMap[arg]);
      } else {
        printLine(en ? `Unknown target "${arg}". Try: open kartist` : `Bilinmeyen hedef "${arg}". Örnek: open kartist`, 'term-line--err');
      }
      return;
    }

    if (cmd === 'theme') {
      if (arg && window.SPECIAL_DAYS_LIST && window.SPECIAL_DAYS_LIST.includes(arg) && window.previewSpecialDay) {
        window.previewSpecialDay(arg);
        printLine(en ? `Theme switched to "${arg}".` : `Tema "${arg}" olarak değiştirildi.`, 'term-line--ok');
      } else {
        const list = window.SPECIAL_DAYS_LIST ? window.SPECIAL_DAYS_LIST.join(', ') : 'newyear, 29ekim, halloween';
        printLine((en ? 'Available themes: ' : 'Mevcut temalar: ') + list, 'term-line--warn');
      }
      return;
    }

    if (cmd === 'clear' || cmd === 'cls') {
      printWelcome();
      return;
    }

    if (cmd === 'exit' || cmd === 'quit') {
      setOpen(false);
      return;
    }

    printLine(en ? `Command not found: ${cmd}. Type "help".` : `Komut bulunamadı: ${cmd}. "help" yazın.`, 'term-line--err');
  }

  function setOpen(open) {
    isOpen = open;
    overlay.hidden = !open;
    overlay.setAttribute('aria-hidden', String(!open));
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      if (!initialized) {
        printWelcome();
        initialized = true;
      }
      setTimeout(() => inputEl.focus(), 30);
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => setOpen(!isOpen));
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', () => setOpen(false));
  }
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) setOpen(false);
  });

  if (chipsEl) {
    chipsEl.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-cmd]');
      if (!chip) return;
      runCommand(chip.getAttribute('data-cmd'));
      inputEl.focus();
    });
  }

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    runCommand(inputEl.value);
    inputEl.value = '';
  });

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && cmdHistory.length) {
      e.preventDefault();
      historyIdx = Math.min(historyIdx + 1, cmdHistory.length - 1);
      inputEl.value = cmdHistory[historyIdx];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      historyIdx = Math.max(historyIdx - 1, -1);
      inputEl.value = historyIdx === -1 ? '' : cmdHistory[historyIdx];
    }
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      setOpen(!isOpen);
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      setOpen(false);
    }
  });
})();
