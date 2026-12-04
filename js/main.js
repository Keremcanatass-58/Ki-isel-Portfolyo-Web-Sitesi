/* =========================================================
   YEVTAM.COM-INSPIRED SPATIAL PORTFOLIO LOGIC
   ========================================================= */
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
    'C#', 'ASP.NET Core', '.NET 10', 'EF Core', 'SQL Server',
    'SignalR', 'Angular', 'TypeScript', 'Flutter', 'React Native'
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
      const dist = 120 + Math.random() * 110;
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
            title: 'Ürünler üreten, öğrenmeyi alışkanlık eden bir yazılımcı.',
            intro: 'Kocaeli merkezli C# odaklı full-stack geliştiriciyim. Kodun ötesinde kullanıcıya dokunan, ölçülebilir ve sürdürülebilir dijital deneyimler oluşturmayı amaçlıyorum.',
            journey: 'Geçmişten Bugüne',
            journeyText: "Sinop Üniversitesi'nde İnternet ve Ağ Teknolojileri alanında 3.44 ortalama ve onur belgesiyle eğitim aldım. Staj sürecimde kurumsal ağ, Canias ERP ve IT destek alanlarında deneyim kazandım. Bugün ASP.NET Core, .NET ekosistemi ve modern web teknolojileriyle ürün geliştiriyorum.",
            focus: 'Odak Alanlarım',
            focusText: 'Backend mimarisi, REST API, veri modelleme, gerçek zamanlı uygulamalar ve çok platformlu kullanıcı deneyimleri.',
            building: 'Şu An İnşa Ettiklerim',
            buildingText: 'Kartist, Ritma ve MENZİLİM gibi farklı problemleri gerçek kullanıcı ihtiyaçlarına dönüştüren uçtan uca projeler geliştiriyorum.',
            contact: 'Birlikte çalışalım',
            github: 'GitHub Profilim',
            linkedin: 'LinkedIn Profilim',
            mail: 'Mesaj Gönder'
          }
        : {
            eyebrow: "Hello, I'm Keremcan",
            title: 'A software developer who builds products and makes learning a habit.',
            intro: "I'm a C#-focused full-stack developer based in Kocaeli. Beyond writing code, I aim to create measurable, sustainable digital experiences that make a real impact on users.",
            journey: 'My Journey',
            journeyText: 'I studied Internet and Network Technologies at Sinop University, graduating with a 3.44 GPA and Honor Roll distinction. During my internship, I gained experience in corporate networking, Canias ERP, and IT support. Today, I build products with ASP.NET Core, the .NET ecosystem, and modern web technologies.',
            focus: 'Areas of Focus',
            focusText: 'Backend architecture, REST APIs, data modeling, real-time applications, and cross-platform user experiences.',
            building: "What I'm Building",
            buildingText: 'I develop end-to-end projects such as Kartist, Ritma, and MENZİLİM, turning real user needs into practical digital products.',
            contact: "Let's work together",
            github: 'GitHub Profile',
            linkedin: 'LinkedIn Profile',
            mail: 'Send a Message'
          };

      inner.innerHTML = `
        <div class="profile-page" id="profilePage">
          <section class="profile-hero">
            <div class="profile-portrait-wrap">
              <span class="profile-orbit profile-orbit--one"></span>
              <span class="profile-orbit profile-orbit--two"></span>
              <img class="profile-portrait" src="assets/images/avatar.png" alt="Keremcan Ataş" />
              <span class="profile-status"><i></i>${isTr ? 'Yeni fırsatlara açık' : 'Open to opportunities'}</span>
            </div>
            <div class="profile-hero__copy">
              <span class="profile-eyebrow">${copy.eyebrow}</span>
              <h1 class="profile-title">${copy.title}</h1>
              <p class="profile-intro">${copy.intro}</p>
            </div>
          </section>

          <div class="profile-stats">
            <article><strong>3.44</strong><span>${isTr ? 'Not Ortalaması' : 'GPA'}</span></article>
            <article><strong>.NET</strong><span>${isTr ? 'Ana Teknoloji' : 'Core Stack'}</span></article>
            <article><strong>5+</strong><span>${isTr ? 'Ürün & Proje' : 'Products & Projects'}</span></article>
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
              <div class="profile-project-dots"><i></i><i></i><i></i></div>
            </article>
          </section>

          <section class="profile-contact">
            <div><span>${copy.contact}</span><strong>Keremcan Ataş</strong></div>
            <div class="profile-links">
              <a href="https://github.com/Keremcanatass-58" target="_blank" rel="noreferrer">${copy.github} →</a>
              <a href="https://www.linkedin.com/in/keremcan-atas" target="_blank" rel="noreferrer">${copy.linkedin} →</a>
              <a href="mailto:keremcanatass13@gmail.com">${copy.mail} →</a>
            </div>
          </section>
        </div>`;

      if (typeof window.gsap !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.gsap.from('#profilePage > *', { y: 24, opacity: 0, duration: 0.55, stagger: 0.08, ease: 'power3.out' });
      }
      return;
    }

    if (view === 'about') {
      const isTr = state.lang === 'tr';
      inner.innerHTML = `
        <div class="cv-page" id="cvSheet">
          <div class="cv-sheet">
            <img class="cv-sheet__img" src="assets/cv/cv-page.png" alt="Keremcan Ataş CV" />
          </div>

          <div class="case-actions cv-actions">
            <a class="case-btn case-btn--primary" href="assets/cv/Keremcan_Atas_CV.pdf" download="Keremcan_Atas_CV.pdf">${isTr ? 'PDF İndir ↓' : 'Download PDF ↓'}</a>
            <a class="case-btn case-btn--ghost" href="assets/cv/Keremcan_Atas_CV.pdf" target="_blank" rel="noreferrer">${isTr ? 'PDF Aç →' : 'Open PDF →'}</a>
          </div>
        </div>
      `;

      if (typeof window.gsap !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
            <img src="${visual.desktop}" alt="${copy.title} masaüstü görünümü" />
          </div>
          ${view === 'smartorganizer' ? '' : `
          <div class="project-showcase__mobile">
            <div class="project-showcase__speaker"></div>
            <img src="${visual.mobile}" alt="${copy.title} mobil görünümü" />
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

    inner.innerHTML = `
      <article class="project-page" id="projectPage">
        <header class="project-hero">
          <div class="project-hero__copy">
            ${logoHtml}
            <span class="case-badge">${project.year} · ${project.category.toUpperCase()}</span>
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

        <div class="case-tags">${project.tags.map((tag) => `<span>${tag}</span>`).join('')}</div>

        <div class="case-pager">
          <button type="button" data-pager-target="${prevView}"><span>←</span>${prevView.toUpperCase()}</button>
          <button type="button" data-pager-target="${nextView}">${nextView.toUpperCase()}<span>→</span></button>
        </div>
      </article>
    `;

    if (typeof window.gsap !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.gsap.from('#projectPage > *', { y: 28, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out' });
      window.gsap.to('.project-showcase__desktop', { y: -8, duration: 3.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }

    $$('[data-pager-target]', inner).forEach((pager) => {
      pager.addEventListener('click', () => {
        window.location.hash = pager.getAttribute('data-pager-target');
      });
    });
  }

  // --- 7. GSAP SVG Curved Wave Page Transition + Hash Routing ---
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

    if (typeof window.gsap === 'undefined' || !pathEl) {
      commitView();
      return;
    }

    state.isTransitioning = true;
    pathEl.setAttribute('fill', gradientMap[nextView] || 'url(#grad-default)');

    const tl = window.gsap.timeline({
      onComplete: () => {
        state.isTransitioning = false;
      }
    });

    tl.set(pathEl, { attr: { d: 'M 0 100 V 100 Q 50 100 100 100 V 100 z' } })
      .to(pathEl, {
        duration: 0.34,
        ease: 'power2.in',
        attr: { d: 'M 0 100 V 50 Q 50 0 100 50 V 100 z' }
      })
      .to(pathEl, {
        duration: 0.24,
        ease: 'power2.out',
        attr: { d: 'M 0 100 V 0 Q 50 0 100 0 V 100 z' },
        onComplete: commitView
      })
      .to(pathEl, {
        duration: 0.38,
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
  }

  $('[data-lang-toggle]').addEventListener('click', () => {
    sfx.toggle();
    applyLanguage(state.lang === 'tr' ? 'en' : 'tr');
  });

  // --- 9. Smooth Physics-Lerped macOS Dock Magnification ---
  const dock = $('#dock');
  const dockItems = $$('.dock__item', dock);
  if (dock && dockItems.length) {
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
    });

    dock.addEventListener('mouseleave', () => {
      dockState.forEach((item) => {
        item.targetScale = 1;
        item.targetLift = 0;
      });
    });

    function animateDock() {
      dockState.forEach((item) => {
        item.scale += (item.targetScale - item.scale) * 0.22;
        item.lift += (item.targetLift - item.lift) * 0.22;
        const spread = (item.scale - 1) * 14;
        item.el.style.transform = `translateY(${item.lift.toFixed(2)}px) scale(${item.scale.toFixed(3)})`;
        item.el.style.marginLeft = `${spread.toFixed(2)}px`;
        item.el.style.marginRight = `${spread.toFixed(2)}px`;
      });
      requestAnimationFrame(animateDock);
    }
    animateDock();
  }

  // --- 10. Creative Neural-Art Home Background ---
  function initBackgroundNetwork() {
    const canvas = $('#bgNetworkCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let nodes = [];
    let packets = [];
    let stars = [];
    let randomSeed = 20261204;
    const random = () => {
      randomSeed |= 0;
      randomSeed = (randomSeed + 0x6D2B79F5) | 0;
      let value = Math.imul(randomSeed ^ (randomSeed >>> 15), 1 | randomSeed);
      value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
    const pointer = { x: -9999, y: -9999 };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      randomSeed = 20261204;

      const count = Math.min(52, Math.max(24, Math.floor((w * h) / 28000)));
      nodes = Array.from({ length: count }, () => ({
        x: random() * w,
        y: random() * h,
        vx: (random() - 0.5) * 0.38,
        vy: (random() - 0.5) * 0.38,
        r: 1 + random() * 1.6,
        phase: random() * Math.PI * 2
      }));
      stars = Array.from({ length: Math.min(90, Math.floor(w / 14)) }, () => ({
        x: random() * w,
        y: random() * h,
        r: 0.3 + random() * 0.9,
        alpha: 0.08 + random() * 0.16,
        phase: random() * Math.PI * 2
      }));
      packets = [];
    }

    resize();
    window.addEventListener('resize', resize);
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
      ctx.globalCompositeOperation = isDark ? 'screen' : 'multiply';
      ctx.lineWidth = isDark ? 0.7 : 0.55;

      for (let band = 0; band < 5; band++) {
        ctx.beginPath();
        const baseY = h * (0.34 + band * 0.065);
        for (let x = -40; x <= w + 40; x += 18) {
          const y = baseY
            + Math.sin(x * 0.006 + time * (0.00018 + band * 0.000018) + band) * (28 + band * 4)
            + Math.cos(x * 0.012 - time * 0.00012 + band * 1.7) * 12;
          if (x === -40) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const hue = isDark
          ? `rgba(112, 165, 255, ${0.035 - band * 0.004})`
          : `rgba(79, 141, 255, ${0.055 - band * 0.006})`;
        ctx.strokeStyle = hue;
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawThreatMap(time, isDark) {
      if (w < 720) return;
      const mapW = Math.min(w * 0.72, 900);
      const mapH = mapW * 0.42;
      const mapX = w * 0.5 - mapW * 0.5;
      const mapY = h * 0.52 - mapH * 0.5;
      const blue = isDark ? '93,180,255' : '43,119,190';
      const red = '255,82,82';
      const amber = '255,188,92';

      ctx.save();
      ctx.globalCompositeOperation = isDark ? 'screen' : 'multiply';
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

      const nodes = [
        [.12,.31,'US'], [.46,.27,'GB'], [.56,.31,'TR'], [.61,.39,'IN'],
        [.23,.63,'BR'], [.72,.30,'RU'], [.82,.42,'CN'], [.89,.58,'AU']
      ].map(([x,y,name]) => ({ name, x: mapX + x * mapW, y: mapY + y * mapH }));

      [[0,5],[1,6],[1,2],[2,3],[5,7],[4,1],[3,7],[0,4],[6,7],[2,5]].forEach((pair, routeIndex) => {
        const from = nodes[pair[0]], to = nodes[pair[1]];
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
        ctx.beginPath(); ctx.arc(px, py, 2.1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color},0.95)`; ctx.shadowBlur = 10;
        ctx.shadowColor = `rgba(${color},0.75)`; ctx.fill(); ctx.shadowBlur = 0;
      });

      nodes.forEach((node, index) => {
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

    function tick(ms = 0) {
      ctx.clearRect(0, 0, w, h);
      const isDark = state.theme === 'dark';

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
      drawThreatMap(ms, isDark);

      const lineRgb = isDark ? '245,245,242' : '22,22,22';
      const accentRgb = isDark ? '132,182,255' : '79,141,255';

      stars.forEach((star) => {
        const flicker = star.alpha * (0.72 + Math.sin(ms * 0.001 + star.phase) * 0.28);
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${lineRgb},${flicker})`;
        ctx.fill();
      });

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!reducedMotion) {
          const dxp = n.x - pointer.x;
          const dyp = n.y - pointer.y;
          const dp = Math.hypot(dxp, dyp);
          if (dp < 140 && dp > 0) {
            n.vx += (dxp / dp) * 0.035;
            n.vy += (dyp / dp) * 0.035;
          }
          n.vx = Math.max(-0.55, Math.min(0.55, n.vx * 0.996));
          n.vy = Math.max(-0.55, Math.min(0.55, n.vy * 0.996));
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
            ctx.strokeStyle = `rgba(${lineRgb},${(1 - d / 150) * (isDark ? 0.105 : 0.075)})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();

            if (!reducedMotion && packets.length < 18 && Math.random() < 0.0024) {
              packets.push({ a: n, b: m, t: 0, speed: 0.012 + Math.random() * 0.018 });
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
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${accentRgb},0.9)`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = `rgba(${accentRgb},0.7)`;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      if (!reducedMotion) requestAnimationFrame(tick);
    }

    tick();
  }
  initBackgroundNetwork();

  // --- 11. Hero Entrance Animation ---
  if (typeof window.gsap !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.gsap.from('.hero__identity, .hero__title, .hero__sub', {
      y: 18,
      opacity: 0,
      duration: 0.65,
      stagger: 0.1,
      ease: 'power3.out'
    });
  }

  // Boot & Hash Routing
  applyLanguage(state.lang);

  const validViews = new Set(['home', 'kartist', 'ritma', 'menzilim', 'smartorganizer', 'about', 'profile']);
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

  // --- 12. Console Boot Intro (Terminal-style startup) ---
  (function consoleIntro() {
    const consoleEl = $('#console-intro');
    if (!consoleEl) return;

    const output = $('#consoleOutput');
    if (!output) return;

    const isTr = document.documentElement.lang === 'tr';

    const lines = [
      { text: 'initializing kernel...', delay: 220 },
      { text: '[OK] core modules loaded', delay: 280 },
      { text: 'scanning network interfaces...', delay: 220 },
      { text: '[OK] port 8080 secure', delay: 320 },
      { text: 'loading portfolio assets...', delay: 240 },
      { text: '[OK] assets/ -> 14.2 MB', delay: 280 },
      { text: 'authenticating user: Keremcan Ataş', delay: 280 },
      { text: '[OK] access granted', delay: 220 },
      { text: 'launching interface...', delay: 320 },
      { text: isTr ? 'sisteme giris yapiliyor' : 'entering system...', delay: 400 },
    ];

    document.body.classList.add('console-active');

    let idx = 0;
    let charIdx = 0;
    let timer = null;

    function typeLine() {
      if (idx >= lines.length) {
        setTimeout(endConsole, 400);
        return;
      }

      const line = lines[idx];
      const div = document.createElement('div');
      div.className = 'console-line';
      output.appendChild(div);
      output.scrollTop = output.scrollHeight;

      charIdx = 0;
      timer = setInterval(() => {
        sfx.type();
        div.textContent += line.text[charIdx];
        charIdx++;
        output.scrollTop = output.scrollHeight;

        if (charIdx >= line.text.length) {
          clearInterval(timer);
          timer = null;
          idx++;
          setTimeout(typeLine, line.delay);
        }
      }, 25);
    }

    setTimeout(typeLine, 100);

    function endConsole() {
      if (timer) clearInterval(timer);
      consoleEl.classList.add('is-fading');
      setTimeout(() => {
        consoleEl.style.display = 'none';
        document.body.classList.remove('console-active');
      }, 300);
    }
  })();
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

    // OpenWeatherMap API key — ücretsiz anahtar için: https://openweathermap.org/api
    const WEATHER_API_KEY = 'f074d8cb3db307d6fc7cf04f179d1d88';

    const weatherIcons = {
      '01d': '☀️', '01n': '🌙',
      '02d': '⛅', '02n': '☁️',
      '03d': '☁️', '03n': '☁️',
      '04d': '☁️', '04n': '☁️',
      '09d': '🌧️', '09n': '🌧️',
      '10d': '🌦️', '10n': '🌧️',
      '11d': '⛈️', '11n': '⛈️',
      '13d': '🌨️', '13n': '🌨️',
      '50d': '🌫️', '50n': '🌫️',
    };

    const weekdaysTr = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
    const weekdaysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthsTr = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const isTr = document.documentElement.lang === 'tr';
    const weekdays = isTr ? weekdaysTr : weekdaysEn;
    const months = isTr ? monthsTr : monthsEn;

    let lat = 0, lon = 0;
    let cityName = 'Konum';
    let countryName = '';

    // 1. Konum (navigator.geolocation — tarayıcı yerleşik, API anahtarı gerektirmez)
    async function fetchLocation() {
      if (!navigator.geolocation) {
        if (cityEl) cityEl.textContent = isTr ? 'Konum erişimi desteklenmiyor' : 'Geolocation not supported';
        if (countryEl) countryEl.textContent = '';
        return;
      }
      try {
        const pos = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0
          });
        });
        lat = pos.coords.latitude;
        lon = pos.coords.longitude;
        // Reverse geocoding: try a free, CORS-friendly endpoint; fallback to generic labels
        try {
          const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${isTr ? 'tr' : 'en'}`);
          const data = await res.json();
          if (data.city) cityName = data.city;
          if (data.countryName) countryName = data.countryName;
        } catch (_) {
          // keep fallback labels
        }
        if (cityEl) cityEl.textContent = cityName;
        if (countryEl) countryEl.textContent = countryName;
        fetchWeather(lat, lon);
      } catch (e) {
        // Geolocation reddedildi veya engellendi → varsayılan konuma düş (Çayırova, Kocaeli)
        lat = 40.8356;
        lon = 29.8967;
        cityName = isTr ? 'Çayırova' : 'Cayirova';
        countryName = isTr ? 'Türkiye' : 'Turkey';
        if (cityEl) cityEl.textContent = cityName;
        if (countryEl) countryEl.textContent = countryName;
        fetchWeather(lat, lon);
      }
    }

    // 2. Hava durumu (OpenWeatherMap)
    async function fetchWeather(lat, lon) {
      if (!WEATHER_API_KEY || WEATHER_API_KEY === 'YOUR_OPENWEATHERMAP_API_KEY') {
        if (tempEl) tempEl.textContent = '--°C';
        if (condEl) condEl.textContent = isTr ? 'API anahtarı gerekli' : 'API key required';
        return;
      }
      try {
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=${isTr ? 'tr' : 'en'}&appid=${WEATHER_API_KEY}`
        );
        const data = await res.json();
        if (tempEl) tempEl.textContent = Math.round(data.main.temp) + '°C';
        if (condEl) condEl.textContent = data.weather[0].description;
        if (iconEl) iconEl.textContent = weatherIcons[data.weather[0].icon] || '☁️';
      } catch (e) {
        console.warn('Weather fetch failed:', e);
      }
    }

    // 3. Saat & güncelleme
    function updateTime() {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      if (timeEl) timeEl.textContent = h + ':' + m;

      const wd = weekdays[now.getDay()];
      const mo = months[now.getMonth()];
      const d = now.getDate();
      if (dateEl) dateEl.textContent = isTr ? `${wd}, ${d} ${mo}` : `${wd}, ${mo} ${d}`;
    }

    updateTime();
    setInterval(updateTime, 1000);

    fetchLocation();

    // Widget hazır olduğunda body'ye class ekle (CSS animasyonu için)
    setTimeout(() => {
      document.body.classList.add('home-ready');
    }, 800);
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
      unread = 0;
      if (badgeEl) badgeEl.textContent = '0';
      scrollToBottom();
      setTimeout(() => inputEl.focus(), 100);
    }
  }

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

  // Welcome message on first open
  toggle.addEventListener('click', () => {
    if (!isOpen && messagesEl.children.length === 0) {
      setTimeout(() => addMessage(T('chat.welcome'), false), 200);
    }
  });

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
  }

  toggle.addEventListener('click', () => setOpen(!isOpen));
  closeBtn.addEventListener('click', () => setOpen(false));

  // ESC tuşu ile kapat
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) setOpen(false);
  });

  // İlk yükleme
  refreshTexts();
})();
