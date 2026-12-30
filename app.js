(function () {
  const DISCORD_USER = 'laveu_';
  const LYCHEE_START = new Date(2026, 7, 30); // 30 August 2026

  // ---------- Subtle Web Audio UI Feedback (Default Off) ----------
  let soundEnabled = false;
  let audioCtx = null;

  function playUiTick(freq = 640) {
    if (!soundEnabled) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, audioCtx.currentTime + 0.045);
      gain.gain.setValueAtTime(0.045, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.065);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.07);
    } catch (_) {}
  }
  window.playUiTick = playUiTick;

  const soundBtn = document.getElementById('sound-toggle');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundBtn.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
      soundBtn.textContent = soundEnabled ? 'SFX: On' : 'SFX: Off';
      if (soundEnabled) playUiTick(780);
    });
  }

  // ---------- Mobile Navigation Toggle ----------
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---------- Scroll Progress Bar ----------
  const progressBar = document.getElementById('scroll-progress');
  function updateProgress() {
    if (!progressBar) return;
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    progressBar.style.width = `${pct.toFixed(1)}%`;
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // ---------- Toast Notification ----------
  let toastTimer = null;
  const toastEl = document.getElementById('toast');
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2300);
  }

  // ---------- One-Click Discord Copy ----------
  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }

  document.querySelectorAll('[data-copy-discord]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(DISCORD_USER);
        } else {
          fallbackCopy(DISCORD_USER);
        }
      } catch (_) {
        fallbackCopy(DISCORD_USER);
      }
      playUiTick(820);
      showToast(`Copied Discord username: ${DISCORD_USER}`);
      const original = btn.dataset.originalLabel || btn.textContent;
      btn.dataset.originalLabel = original;
      btn.textContent = 'Copied: laveu_';
      setTimeout(() => {
        btn.textContent = original;
      }, 1700);
    });
  });

  // ---------- Live Tenure Calculation (Since 30 August 2026) ----------
  function computeTenure() {
    const now = new Date();
    const diffMs = now - LYCHEE_START;
    if (diffMs < 0) return 'Starting 30 Aug 2026';
    const totalDays = Math.floor(diffMs / 86400000);
    const months = Math.floor(totalDays / 30);
    const days = totalDays % 30;
    if (months >= 12) {
      const yrs = Math.floor(months / 12);
      const remM = months % 12;
      return `Active · ${yrs}y ${remM}m`;
    }
    if (months >= 1) {
      return `Active · ${months} ${months === 1 ? 'month' : 'months'}${days >= 10 ? '+' : ''}`;
    }
    return `Active · ${totalDays} days`;
  }
  document.querySelectorAll('[data-tenure="lychee"]').forEach((el) => {
    el.textContent = computeTenure();
  });

  // ---------- Mouse Spotlight Cards ----------
  const supportsHover = window.matchMedia('(hover: hover)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (supportsHover && !reducedMotion) {
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.spotlight-card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  }

  // ---------- Scroll Reveal ----------
  const reveals = document.querySelectorAll('.reveal');
  function revealVisibleAboveFold() {
    const vh = window.innerHeight || 900;
    reveals.forEach((el) => {
      if (el.getBoundingClientRect().top < vh * 1.05) {
        el.classList.add('is-in');
      }
    });
  }
  if ('IntersectionObserver' in window && !reducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px -10px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
    window.addEventListener('scroll', revealVisibleAboveFold, { passive: true });
    window.addEventListener('hashchange', () => setTimeout(revealVisibleAboveFold, 120));
    window.addEventListener('load', revealVisibleAboveFold);
    revealVisibleAboveFold();
    setTimeout(revealVisibleAboveFold, 250);
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  // ---------- Modal / Lightbox ----------
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalDialog = document.getElementById('modal-dialog');
  let lastTrigger = null;

  function openModal(html, isLightbox = false) {
    if (!modalBackdrop || !modalDialog) return;
    lastTrigger = document.activeElement;
    modalDialog.classList.toggle('is-lightbox', isLightbox);
    modalDialog.innerHTML = html;
    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const closeBtn = modalDialog.querySelector('[data-close-modal]');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop || e.target.closest('[data-close-modal]')) {
        closeModal();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalBackdrop.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  // Lightbox image triggers
  document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.dataset.lightboxSrc;
      const alt = btn.dataset.lightboxAlt || 'Proof image';
      openModal(
        `<div style="display:flex;justify-content:flex-end;margin-bottom:8px;">
          <button type="button" class="modal-close" data-close-modal aria-label="Close preview">✕</button>
        </div>
        <img src="${src}" alt="${alt}">`,
        true
      );
      playUiTick(580);
    });
  });

  // ---------- Projects Grid + Filters + Detail Drawer (Home) ----------
  const projectsGrid = document.getElementById('projects-grid');
  const filterBar = document.getElementById('project-filters');
  const PROJECTS = window.PROJECTS_DATA || [];

  function catClass(cat) {
    if (cat === 'mod') return 'cat-mod';
    if (cat === 'plugin') return 'cat-plugin';
    return 'cat-bot';
  }

  function renderProjects(filter = 'all') {
    if (!projectsGrid) return;
    const list = filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);
    projectsGrid.innerHTML = list
      .map(
        (p) => `
      <button type="button" class="project-card spotlight-card${filter === 'all' && p.featured ? ' is-featured' : ''}" data-project-id="${p.id}">
        <div class="project-top">
          <span class="cat-pill ${catClass(p.category)}">${p.categoryLabel}</span>
          <span class="project-ver">${p.version}</span>
        </div>
        <h3>${p.title}</h3>
        <p class="project-summary">${p.summary}</p>
        <div class="project-tags">
          ${p.tags.map((t) => `<span class="tag-chip">${t}</span>`).join('')}
        </div>
        <div class="project-foot">
          <span>Inspect build notes</span>
          <span aria-hidden="true">→</span>
        </div>
      </button>
    `
      )
      .join('');
  }

  if (projectsGrid) {
    renderProjects('all');
    projectsGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.project-card');
      if (!card) return;
      const proj = PROJECTS.find((p) => p.id === card.dataset.projectId);
      if (!proj) return;
      playUiTick(690);
      openModal(`
        <div class="modal-head">
          <div>
            <span class="cat-pill ${catClass(proj.category)}">${proj.categoryLabel} · ${proj.version}</span>
            <h3 style="font-size:1.55rem;margin-top:10px;">${proj.title}</h3>
          </div>
          <button type="button" class="modal-close" data-close-modal aria-label="Close modal">✕</button>
        </div>
        <div class="modal-body">
          <p>${proj.summary}</p>
          <h4>// KEY IMPLEMENTATION DETAILS</h4>
          <ul class="modal-list">
            ${proj.highlights.map((h) => `<li>${h}</li>`).join('')}
          </ul>
          <h4>// PRIMARY ENTRY / USAGE</h4>
          <code class="modal-cmd">${proj.command}</code>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:18px;">
            ${proj.tags.map((t) => `<span class="tag-chip">${t}</span>`).join('')}
          </div>
          <div style="margin-top:24px;display:flex;flex-wrap:wrap;gap:10px;">
            <button type="button" class="btn btn-primary btn-sm" data-close-modal>Done</button>
            <a href="experience.html" class="btn btn-secondary btn-sm">View Experience Proof</a>
          </div>
        </div>
      `);
    });
  }

  if (filterBar) {
    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      filterBar.querySelectorAll('.filter-btn').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      renderProjects(btn.dataset.filter);
      playUiTick(600);
    });
  }

  // ---------- Interactive Dev Console (Home) ----------
  const consoleOut = document.getElementById('console-output');
  const consoleForm = document.getElementById('console-form');
  const consoleInput = document.getElementById('console-input');

  const COMMANDS = {
    help: [
      { cls: 'is-accent', text: 'Available commands:' },
      { cls: '', text: '  /experience   -> View current role & proof link' },
      { cls: '', text: '  /discord      -> Print contact handle & copy hint' },
      { cls: '', text: '  /autoserver   -> Inspect AutoServerMaker subcommands' },
      { cls: '', text: '  /bodyparts    -> Inspect BodyParts mod & plugin notes' },
      { cls: '', text: '  /cosmetics    -> Check custom Blockbench model stats' },
      { cls: '', text: '  /hire         -> How to book commissions' },
      { cls: 'is-muted', text: '  /clear        -> Clear console output' }
    ],
    experience: [
      { cls: 'is-accent', text: '[Experience] LycheeMC — Developer' },
      { cls: '', text: 'Working since: 30 August 2026 – Present (' + computeTenure() + ')' },
      { cls: 'is-muted', text: 'Server IP intentionally hidden. Open experience.html to view redacted proof.' }
    ],
    discord: [
      { cls: 'is-accent', text: 'Discord: Laveu! (@laveu_)' },
      { cls: '', text: 'Pronouns: He/Him · Guild tag: GOAT' },
      { cls: 'is-muted', text: 'Click any "Copy Discord" button on this page to copy laveu_.' }
    ],
    autoserver: [
      { cls: 'is-accent', text: 'AutoServerMaker v1.0.0 (Paper 1.21)' },
      { cls: '', text: 'Usage: /autoserver <create|join|list|start|stop|delete|console|logs|info>' },
      { cls: 'is-muted', text: 'Spawns & manages isolated child servers straight from in-game.' }
    ],
    bodyparts: [
      { cls: 'is-accent', text: 'BodyParts v1.0.0 (Fabric 1.21.11 + Paper 1.20+)' },
      { cls: '', text: 'Usage: /bodyparts <status|restore|give>' },
      { cls: 'is-muted', text: 'Drops player limbs/organs on kill and revives via placed head.' }
    ],
    cosmetics: [
      { cls: 'is-accent', text: 'Cosmetics Catalog: 39 custom .bbmodel / .bbm assets' },
      { cls: '', text: 'Includes Cyber Dragon Wings (42 cubes), Dual Katanas (67 cubes), Imperial Crown (50 cubes).' },
      { cls: 'is-muted', text: 'Drag inside the 3D Studio above to spin real geometry.' }
    ],
    hire: [
      { cls: 'is-amber', text: '[Open for Work] Professional Minecraft Plugins, Fabric Mods, MC Bots & 3D Cosmetics' },
      { cls: '', text: 'Fastest way to reach Laveu_: DM @laveu_ on Discord with your Paper/Fabric version & plugin spec.' }
    ]
  };

  function appendLine(text, cls = '') {
    if (!consoleOut) return;
    const div = document.createElement('div');
    div.className = `console-line ${cls}`.trim();
    div.textContent = text;
    consoleOut.appendChild(div);
    consoleOut.scrollTop = consoleOut.scrollHeight;
  }

  function runCommand(raw) {
    if (!consoleOut) return;
    const cleaned = raw.trim().replace(/^\/+/, '').toLowerCase();
    if (!cleaned) return;
    appendLine(`> /${cleaned}`, 'is-cmd');
    playUiTick(540);
    if (cleaned === 'clear') {
      consoleOut.innerHTML = '';
      appendLine('Console cleared. Type /help for commands.', 'is-muted');
      return;
    }
    const resp = COMMANDS[cleaned];
    if (!resp) {
      appendLine(`Unknown command "/${cleaned}". Try /help.`, 'is-amber');
      return;
    }
    resp.forEach((line) => appendLine(line.text, line.cls));
  }

  if (consoleForm && consoleInput) {
    consoleForm.addEventListener('submit', (e) => {
      e.preventDefault();
      runCommand(consoleInput.value);
      consoleInput.value = '';
    });
  }

  document.querySelectorAll('[data-run-cmd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      runCommand(btn.dataset.runCmd);
    });
  });
})();
