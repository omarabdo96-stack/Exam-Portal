const STORAGE_KEY = 'smart_exam_platform_v4';
// Old Apps Script deployments that no longer work (a saved copy is swapped for the current link).
const DEAD_SCRIPT_URLS = ['AKfycbxoWusKsbKvZB1pvOcssH-8ZzLIsHWUvrmpJFcmy4ZweUNkEKr9j9AtPOULgNtq1i4z3g'];
const DARK_MODE_KEY = 'smart_exam_dark_mode_v1';
const STRICT_ID_REGEX = /^[A-Z][0-9]+$/;
const SENT_KEY = 'smart_exam_sent_marks_v1';

/* ---------------- Web Audio API Sound Effects (Click, Swipe, Success Chime) ---------------- */
const SoundFX = (() => {
  let ctx = null;
  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function playClick() {
    try {
      const ac = getCtx();
      if (!ac) return;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(780, ac.currentTime + 0.06);
      gain.gain.setValueAtTime(0.12, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.07);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + 0.075);
    } catch (e) {}
  }

  function playSwipe() {
    try {
      const ac = getCtx();
      if (!ac) return;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(540, ac.currentTime + 0.14);
      gain.gain.setValueAtTime(0.11, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + 0.16);
    } catch (e) {}
  }

  function playSuccessChime() {
    try {
      const ac = getCtx();
      if (!ac) return;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        const start = ac.currentTime + idx * 0.11;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.14, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(start);
        osc.stop(start + 0.46);
      });
    } catch (e) {}
  }

  return { playClick, playSwipe, playSuccessChime };
})();

/* ---------------- Ambient Physics Particles & Celebration Confetti ---------------- */
(function initParticlesSystem() {
  const canvas = document.getElementById('particlesCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  const count = Math.min(48, Math.floor((w * h) / 26000));
  const particles = Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.42,
    vy: (Math.random() - 0.5) * 0.42,
    r: Math.random() * 2.2 + 1.2
  }));

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const isComp = document.body.classList.contains('theme-comprehensive');
    const isDark = document.body.classList.contains('dark-mode');
    const rgb = isComp ? '139, 92, 246' : '37, 99, 235';
    const dotAlpha = isDark ? 0.36 : 0.24;
    const lineAlpha = isDark ? 0.12 : 0.075;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, ${dotAlpha})`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(${rgb}, ${lineAlpha * (1 - dist / 130)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

function launchConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = (canvas.width = window.innerWidth);
  const h = (canvas.height = window.innerHeight);
  const colors = ['#2563eb', '#7c3aed', '#059669', '#f59e0b', '#ec4899', '#06b6d4'];

  const pieces = Array.from({ length: 140 }, () => ({
    x: Math.random() * w,
    y: -20 - Math.random() * h * 0.4,
    w: Math.random() * 9 + 5,
    h: Math.random() * 5 + 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    vx: (Math.random() - 0.5) * 4.5,
    vy: Math.random() * 4.5 + 2.8,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.18
  }));

  let frames = 0;
  function animateConfetti() {
    frames++;
    ctx.clearRect(0, 0, w, h);
    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.rot += p.vRot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (frames < 190) {
      requestAnimationFrame(animateConfetti);
    } else {
      ctx.clearRect(0, 0, w, h);
    }
  }
  requestAnimationFrame(animateConfetti);
}

/* ---------------- Dark Mode ---------------- */
function initDarkMode() {
  const saved = localStorage.getItem(DARK_MODE_KEY);
  if (saved === 'true') {
    document.body.classList.add('dark-mode');
  }
  updateDarkModeIcon();
}

function toggleDarkMode() {
  const isDark = document.body.classList.toggle('dark-mode');
  localStorage.setItem(DARK_MODE_KEY, String(isDark));
  updateDarkModeIcon();
  SoundFX.playClick();
}

function updateDarkModeIcon() {
  const ico = document.getElementById('darkModeIcon');
  if (!ico) return;
  const isDark = document.body.classList.contains('dark-mode');
  ico.innerHTML = isDark
    ? '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>'
    : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
}

/* ---------------- IndexedDB Image Store ---------------- */
const IMG_DB_NAME = 'smart_exam_images_v1';
const IMG_STORE = 'images';
const imageCache = new Map();
const idbPersisted = new Set();
let imgDbPromise = null;
let idbReady = false;

function isDataUrl(v) { return typeof v === 'string' && v.startsWith('data:'); }

function openImgDb() {
  if (imgDbPromise) return imgDbPromise;
  imgDbPromise = new Promise((resolve) => {
    try {
      if (!window.indexedDB) return resolve(null);
      const req = indexedDB.open(IMG_DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(IMG_STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch (e) { resolve(null); }
  });
  return imgDbPromise;
}

async function idbLoadAll() {
  const db = await openImgDb();
  if (!db) return false;
  return new Promise((resolve) => {
    const tx = db.transaction(IMG_STORE, 'readonly');
    const req = tx.objectStore(IMG_STORE).openCursor();
    req.onsuccess = () => {
      const cur = req.result;
      if (cur) {
        imageCache.set(String(cur.key), cur.value);
        idbPersisted.add(String(cur.key));
        cur.continue();
      }
    };
    tx.oncomplete = () => resolve(true);
    tx.onerror = tx.onabort = () => resolve(false);
  });
}

async function idbSyncImages() {
  const db = await openImgDb();
  if (!db) return false;
  const liveIds = new Set();
  const toPut = [];
  (config.questions || []).forEach((q) => {
    const id = String(q.id);
    liveIds.add(id);
    if (isDataUrl(q.image) && (!idbPersisted.has(id) || imageCache.get(id) !== q.image)) toPut.push([id, q.image]);
  });
  const toDelete = [...idbPersisted].filter((id) => !liveIds.has(id));
  if (!toPut.length && !toDelete.length) return true;

  return new Promise((resolve) => {
    const tx = db.transaction(IMG_STORE, 'readwrite');
    const st = tx.objectStore(IMG_STORE);
    toPut.forEach(([id, v]) => st.put(v, id));
    toDelete.forEach((id) => st.delete(id));
    tx.oncomplete = () => {
      toPut.forEach(([id, v]) => { imageCache.set(id, v); idbPersisted.add(id); });
      toDelete.forEach((id) => { idbPersisted.delete(id); imageCache.delete(id); });
      resolve(true);
    };
    tx.onerror = tx.onabort = () => resolve(false);
  });
}

function loadImageEl(src) {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error('image load failed'));
    im.src = src;
  });
}

async function compressImageDataUrl(dataUrl, maxW = 1000, quality = 0.78, crop = null) {
  try {
    if (!isDataUrl(dataUrl) || dataUrl.startsWith('data:image/svg')) return dataUrl;
    const im = await loadImageEl(dataUrl);
    const nw = im.naturalWidth || im.width;
    const nh = im.naturalHeight || im.height;
    const hasCrop = !!crop && (crop.l || crop.t || crop.r || crop.b);
    const sx = hasCrop ? Math.round(nw * (crop.l || 0) / 100) : 0;
    const sy = hasCrop ? Math.round(nh * (crop.t || 0) / 100) : 0;
    const sw = nw - sx - (hasCrop ? Math.round(nw * (crop.r || 0) / 100) : 0);
    const sh = nh - sy - (hasCrop ? Math.round(nh * (crop.b || 0) / 100) : 0);
    if (sw < 20 || sh < 20) return dataUrl;
    const scale = Math.min(1, maxW / sw);
    const w = Math.max(1, Math.round(sw * scale));
    const h = Math.max(1, Math.round(sh * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(im, sx, sy, sw, sh, 0, 0, w, h);
    const out = canvas.toDataURL('image/jpeg', quality);
    return (hasCrop || out.length < dataUrl.length) ? out : dataUrl;
  } catch (e) {
    return dataUrl;
  }
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error('file read failed'));
    reader.readAsDataURL(file);
  });
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildFallbackQuestionSvg(qNum, titleText) {
  const safeTitle = escapeXml(titleText || `Question ${qNum}`);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="760" height="320" viewBox="0 0 760 320">
      <rect width="760" height="320" rx="18" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>
      <rect x="24" y="22" width="64" height="34" rx="8" fill="#2563eb"/>
      <text x="56" y="45" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#ffffff" text-anchor="middle">Q${qNum}</text>
      <text x="104" y="45" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#0f172a">${safeTitle}</text>
      <line x1="24" y1="72" x2="736" y2="72" stroke="#e2e8f0" stroke-width="2"/>
      <text x="40" y="125" font-family="Arial, sans-serif" font-size="18" fill="#1e293b">A) Option A</text>
      <text x="40" y="170" font-family="Arial, sans-serif" font-size="18" fill="#1e293b">B) Option B</text>
      <text x="40" y="215" font-family="Arial, sans-serif" font-size="18" fill="#1e293b">C) Option C</text>
      <text x="40" y="260" font-family="Arial, sans-serif" font-size="18" fill="#1e293b">D) Option D</text>
    </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());
}

function buildMissingImageSvg(qNum, titleText) {
  const safeTitle = escapeXml(String(titleText || `Question ${qNum}`).slice(0, 90));
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="760" height="200" viewBox="0 0 760 200">
      <rect width="760" height="200" rx="18" fill="#fffbeb" stroke="#f59e0b" stroke-width="3" stroke-dasharray="8 6"/>
      <rect x="24" y="22" width="64" height="34" rx="8" fill="#d97706"/>
      <text x="56" y="45" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#ffffff" text-anchor="middle">Q${qNum}</text>
      <text x="104" y="45" font-family="Arial, sans-serif" font-size="17" font-weight="bold" fill="#0f172a">${safeTitle}</text>
      <text x="380" y="125" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#b45309" text-anchor="middle">No image found for this question</text>
    </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());
}

function hasRealImage(q) {
  return !!q && typeof q.image === 'string' && q.image.trim().length > 4;
}

function getSafeImageSrc(q, index = 0) {
  if (hasRealImage(q)) return q.image.trim();
  const title = q && q.title ? q.title : `Question ${index + 1}`;
  if (q && String(q.id || '').startsWith('demo_')) return buildFallbackQuestionSvg(index + 1, title);
  return buildMissingImageSvg(index + 1, title);
}

const DEFAULT_CONFIG = {
  examCode: 'MAIN',
  brandName: 'PHYSICS — MR / OMAR ABD AL HADY',
  logoUrl: './LOGO_NAME.png',
  examTitle: 'اختبار الفيزياء — الحركة والقوى',
  examType: 'Quiz',
  groups: ['Group A', 'Group B', 'Group C'],
  examDesc: 'أجب عن الأسئلة المصورة بدقة. يتم حفظ إجابتك تلقائياً بعد كل سؤال ولا يمكن الرجوع للسؤال السابق.',
  instructions: 'التزم بالوقت المحدد ولا تغادر نافذة الاختبار. اختر الإجابة الصحيحة (Option A, B, C, D) ثم اضغط التالي.',
  timerMode: 'total',
  timerValue: 10,
  formQuotas: {},
  maxTabSwitches: 2,
  showResult: true,
  adminPass: '',
  scriptUrl: 'https://script.google.com/macros/s/AKfycbyIEzDQI_lkx95vvCFVHD_lv6GDm_GCfW_PhGQUdmddNhohG-TFh1MmSWC5yhZCdKwz/exec',
  waCountryCode: '20',
  groupGrades: {},
  owaUrl: 'http://localhost:2785',
  owaKey: '',
  owaMinDelay: 8,
  owaMaxDelay: 18,
  imageCrop: { l: 10, t: 0, r: 0, b: 0 },
  questions: [
    {
      id: 'demo_q1',
      title: 'سؤال تجريبي 1 — قانون نيوتن الثاني',
      sourceKey: 'lesson_1',
      sourceLabel: 'الدرس الأول — القوة والحركة',
      image: buildFallbackQuestionSvg(1, 'A 5 kg object accelerates at 4 m/s^2. Force?'),
      correct: 'B',
      points: 1
    },
    {
      id: 'demo_q2',
      title: 'سؤال تجريبي 2 — الإزاحة والسرعة',
      sourceKey: 'lesson_1',
      sourceLabel: 'الدرس الأول — القوة والحركة',
      image: buildFallbackQuestionSvg(2, 'Velocity 25 m/s for 6 s. Distance?'),
      correct: 'B',
      points: 1
    },
    {
      id: 'demo_q3',
      title: 'سؤال تجريبي 3 — الشغل والطاقة',
      sourceKey: 'lesson_2',
      sourceLabel: 'الدرس الثاني — الشغل والطاقة',
      image: buildFallbackQuestionSvg(3, 'Work when force is perpendicular to displacement?'),
      correct: 'C',
      points: 1
    }
  ]
};

let config = loadConfig();
let isAdminAuthenticated = false;
let fetchedResults = [];
let cloudExamsList = [];

let session = {
  student: null,
  questions: [],
  currentIndex: 0,
  selectedOption: null,
  answers: {},
  startTimeMs: 0,
  tabSwitches: 0,
  timerInterval: null,
  remainingSeconds: 0,
  totalTimerSeconds: 600,
  isFinished: false
};

// Open-WA settings saved by Student Management App (same browser + same origin only)
function adoptSmsOwaSettings(target, force) {
  try {
    const raw = localStorage.getItem('owa_settings_v1');
    if (!raw) return false;
    const st = JSON.parse(raw) || {};
    if (!force && target.owaKey) return false;
    if (st.url) target.owaUrl = String(st.url).trim();
    if (st.key) target.owaKey = String(st.key).trim();
    if (st.minDelay) target.owaMinDelay = Number(st.minDelay) || target.owaMinDelay;
    if (st.maxDelay) target.owaMaxDelay = Number(st.maxDelay) || target.owaMaxDelay;
    return true;
  } catch (e) { return false; }
}

function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw);
    const merged = { ...structuredClone(DEFAULT_CONFIG), ...parsed };
    merged.logoUrl = DEFAULT_CONFIG.logoUrl;
    merged.adminPass = '';
    if (!merged.brandName) merged.brandName = DEFAULT_CONFIG.brandName;
    if (!merged.scriptUrl && DEFAULT_CONFIG.scriptUrl) merged.scriptUrl = DEFAULT_CONFIG.scriptUrl;
  // Old Apps Script deployments that no longer work: always move to the current one.
  if (DEAD_SCRIPT_URLS.some((u) => String(merged.scriptUrl || '').includes(u))) merged.scriptUrl = DEFAULT_CONFIG.scriptUrl;
    adoptSmsOwaSettings(merged, false);
    return merged;
  } catch (e) {
    return structuredClone(DEFAULT_CONFIG);
  }
}

function saveConfig() {
  let payload = config;
  if (idbReady) {
    payload = {
      ...config,
      questions: (config.questions || []).map((q) => (isDataUrl(q.image) ? { ...q, image: '', imageInIDB: true } : q))
    };
    idbSyncImages().then((ok) => {
      if (ok) return;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(config)); }
      catch (e) { showToast('تعذر حفظ صور الأسئلة في المتصفح'); }
    });
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch (e) {
    showToast('مساحة التخزين في المتصفح ممتلئة — لم يتم حفظ التغييرات');
    return false;
  }
}

async function initApp() {
  initDarkMode();
  flushOutbox();
  try {
    idbReady = await idbLoadAll();
    if (idbReady) {
      let legacyImages = false;
      (config.questions || []).forEach((q) => {
        const id = String(q.id);
        if (!hasRealImage(q) && imageCache.has(id)) q.image = imageCache.get(id);
        else if (isDataUrl(q.image)) legacyImages = true;
      });
      if (legacyImages) saveConfig();
    }
  } catch (e) {
    idbReady = false;
  }
  applyBrandingToUI();

  const urlParams = new URLSearchParams(window.location.search);
  const urlCode = (urlParams.get('code') || '').trim().toUpperCase();
  if (urlCode) {
    document.getElementById('studentExamCodeInput').value = urlCode;
    if (config.scriptUrl) {
      await loadExamByCodeForStudent(urlCode, true);
    }
  }
}

function showToast(msg) {
  const box = document.getElementById('toastBox');
  box.textContent = msg;
  box.classList.add('show');
  setTimeout(() => box.classList.remove('show'), 2800);
}

function sanitizeStudentIdInput(inputEl) {
  let val = inputEl.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (val.length > 0 && !/[A-Z]/.test(val[0])) {
    val = val.replace(/^[0-9]+/, '');
  }
  if (val.length > 0) {
    const firstChar = val[0];
    const restDigits = val.slice(1).replace(/[^0-9]/g, '');
    val = firstChar + restDigits;
  }
  inputEl.value = val;
}

function populateStudentGroupDropdown() {
  const selectEl = document.getElementById('stuGroup');
  const currentVal = selectEl.value;
  const groups = Array.isArray(config.groups) && config.groups.length
    ? config.groups
    : DEFAULT_CONFIG.groups;

  selectEl.innerHTML = '<option value="" disabled selected>اختر المجموعة...</option>';
  const grades = config.groupGrades || {};
  const sections = [['3rd', 'تالتة ثانوي'], ['2nd', 'تانية ثانوي'], ['1st', 'أولى ثانوي'], ['', '']];
  const hasGrades = groups.some((g) => grades[g]);
  sections.forEach(([gr, label]) => {
    const list = hasGrades ? groups.filter((g) => (grades[g] || '') === gr || (gr === '' && !['3rd', '2nd', '1st'].includes(grades[g] || ''))) : (gr === '' ? groups : []);
    if (!list.length) return;
    let parent = selectEl;
    if (hasGrades && label) {
      parent = document.createElement('optgroup');
      parent.label = label;
      selectEl.appendChild(parent);
    }
    list.forEach((grp) => {
      const opt = document.createElement('option');
      opt.value = grp;
      opt.textContent = grp;
      parent.appendChild(opt);
    });
  });

  if (groups.includes(currentVal)) {
    selectEl.value = currentVal;
  }
}

function getGroupedSources() {
  const map = new Map();
  (config.questions || []).forEach((q) => {
    const key = q.sourceKey || 'default_bank';
    const label = q.sourceLabel || 'بنك الأسئلة العام';
    if (!map.has(key)) {
      map.set(key, { key, label, questions: [] });
    }
    map.get(key).questions.push(q);
  });
  return Array.from(map.values());
}

function buildDistributedExamQuestions() {
  const groups = getGroupedSources();
  const quotas = config.formQuotas || {};
  const selected = [];

  groups.forEach((grp) => {
    const pool = shuffleArray(grp.questions);
    const rawQuota = Number(quotas[grp.key] ?? 0);
    const takeCount = rawQuota > 0 ? Math.min(rawQuota, pool.length) : pool.length;
    selected.push(...pool.slice(0, takeCount));
  });

  return shuffleArray(selected);
}

function getEffectiveExamQuestionCount() {
  return buildDistributedExamQuestions().length;
}

function switchScreen(screenId) {
  if (screenId === 'adminScreen' && !isAdminAuthenticated) {
    openAdminGate();
    return;
  }
  document.querySelectorAll('.screen').forEach((sec) => sec.classList.remove('active'));
  const target = document.getElementById(screenId);
  if (target) target.classList.add('active');
  const mainEl = document.getElementById('mainContainer');
  if (screenId === 'adminScreen') mainEl.classList.add('wide');
  else mainEl.classList.remove('wide');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function applyBrandingToUI() {
  const effectiveQCount = getEffectiveExamQuestionCount();
  const activeLogo = DEFAULT_CONFIG.logoUrl;
  document.getElementById('topLogo').src = activeLogo;
  document.getElementById('welcomeLogo').src = activeLogo;
  document.getElementById('topBrandName').textContent = config.brandName || DEFAULT_CONFIG.brandName;
  document.getElementById('metaExamCode').textContent = config.examCode || 'MAIN';
  if (!document.getElementById('studentExamCodeInput').value && config.examCode && config.examCode !== 'MAIN') {
    document.getElementById('studentExamCodeInput').value = config.examCode;
  }

  const badge = document.getElementById('topExamTypeBadge');
  const pill = document.getElementById('welcomeExamTypePill');
  const isComp = config.examType === 'Comprehensive';

  // Dynamic Color System: Quiz = Blue, Comprehensive = Purple
  document.body.classList.toggle('theme-comprehensive', isComp);

  if (isComp) {
    badge.textContent = 'امتحان شامل';
    pill.innerHTML = `<svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg><span>امتحان شامل (Comprehensive Exam)</span>`;
  } else {
    badge.textContent = 'Quiz';
    pill.innerHTML = `<svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg><span>اختبار قصير (Quiz)</span>`;
  }

  document.getElementById('welcomeExamTitle').textContent = config.examTitle;
  document.getElementById('welcomeExamDesc').textContent = config.examDesc;
  document.getElementById('customInstructionsText').textContent = config.instructions;
  document.getElementById('metaQuestionsCount').textContent = `${effectiveQCount} سؤال`;
  document.getElementById('metaTimerMode').textContent = config.timerMode === 'per_question'
    ? `${config.timerValue} ثانية / سؤال`
    : `${config.timerValue} دقيقة كلي`;

  populateStudentGroupDropdown();
}

/* ---------------- Multi-exam & Exam Code ---------------- */
function buildFullExamPayload(code) {
  const questionsWithImages = (config.questions || []).map((q, idx) => ({
    ...q,
    image: getSafeImageSrc(q, idx)
  }));
  return {
    examCode: code,
    brandName: config.brandName || DEFAULT_CONFIG.brandName,
    logoUrl: DEFAULT_CONFIG.logoUrl,
    examTitle: config.examTitle,
    examType: config.examType,
    groups: config.groups,
    groupGrades: config.groupGrades || {},
    verifyStudents: !!config.verifyStudents,
    studentRoster: config.verifyStudents ? (buildRosterFromDirectory() || config.studentRoster || null) : null,
    resultsAnnounced: !!config.resultsAnnounced,
    examDesc: config.examDesc,
    instructions: config.instructions,
    timerMode: config.timerMode,
    timerValue: config.timerValue,
    formQuotas: config.formQuotas,
    maxTabSwitches: config.maxTabSwitches,
    showResult: config.showResult,
    waCountryCode: config.waCountryCode,
    imageCrop: config.imageCrop,
    questions: questionsWithImages
  };
}

function applyFetchedExamBundle(bundle) {
  if (!bundle || typeof bundle !== 'object') return;
  let keepScriptUrl = config.scriptUrl || bundle.scriptUrl || DEFAULT_CONFIG.scriptUrl || '';
  if (DEAD_SCRIPT_URLS.some((u) => keepScriptUrl.includes(u))) keepScriptUrl = DEFAULT_CONFIG.scriptUrl;
  const keepAdminPass = config.adminPass || DEFAULT_CONFIG.adminPass;
  const keepOwa = { owaUrl: config.owaUrl || DEFAULT_CONFIG.owaUrl, owaKey: config.owaKey || '', owaMinDelay: config.owaMinDelay || 8, owaMaxDelay: config.owaMaxDelay || 18 };
  const resolvedLogo = DEFAULT_CONFIG.logoUrl;
  const resolvedBrand = bundle.brandName || config.brandName || DEFAULT_CONFIG.brandName;
  config = {
    ...structuredClone(DEFAULT_CONFIG),
    ...bundle,
    ...keepOwa,
    brandName: resolvedBrand,
    logoUrl: resolvedLogo,
    scriptUrl: keepScriptUrl,
    adminPass: keepAdminPass,
    questions: Array.isArray(bundle.questions) ? bundle.questions : []
  };
  saveConfig();
  applyBrandingToUI();
  if (isAdminAuthenticated) {
    populateAdminInputs();
  }
}

async function loadExamByCodeForStudent(overrideCode = null, silent = false) {
  const rawCode = overrideCode !== null
    ? String(overrideCode).trim().toUpperCase()
    : document.getElementById('studentExamCodeInput').value.trim().toUpperCase();

  if (!rawCode) {
    if (!silent) showToast('يرجى إدخال كود الامتحان أولاً');
    return false;
  }
  if (!config.scriptUrl) {
    if (!silent) showToast('رابط Google Apps Script غير مضبوط في الإعدادات');
    return false;
  }

  const btn = document.getElementById('btnLoadExamByCode');
  if (btn) btn.disabled = true;
  if (!silent) showToast('جاري تحميل الامتحان...');

  try {
    const res = await fetch(`${config.scriptUrl}?action=getExam&code=${encodeURIComponent(rawCode)}${isAdminAuthenticated ? adminTokenParam() : ''}`);
    const data = await res.json();
    if (!data.success || !data.exam) {
      if (!silent) showToast(data.error || 'كود الامتحان غير صحيح');
      return false;
    }
    applyFetchedExamBundle(data.exam);
    document.getElementById('studentExamCodeInput').value = rawCode;
    if (!silent) {
      SoundFX.playSuccessChime();
      showToast(`تم تحميل امتحان "${data.exam.examTitle || rawCode}" ✓`);
    }
    return true;
  } catch (e) {
    if (!silent) showToast('تعذر الاتصال بجلب الامتحان');
    return false;
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function saveCurrentExamToSheet() {
  const code = document.getElementById('adminExamCodeInput').value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!code) {
    showToast('يرجى كتابة كود صالح للامتحان (حروف إنجليزية وأرقام)');
    return;
  }
  if (!config.scriptUrl) {
    showToast('أدخل رابط Google Apps Script في تبويب الإعدادات أولاً');
    return;
  }

  config.examCode = code;
  saveConfig();
  applyBrandingToUI();

  const btn = document.getElementById('btnSaveExamToCloud');
  btn.disabled = true;
  showToast('جاري حفظ ونشر الامتحان على Google Sheet...');

  try {
    const payload = {
      action: 'saveExam',
      token: getAdminToken(),
      examCode: code,
      exam: buildFullExamPayload(code)
    };
    await fetch(config.scriptUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });

    const shareUrl = `${window.location.origin}${window.location.pathname}?code=${encodeURIComponent(code)}`;
    document.getElementById('examShareLinkBox').innerHTML = `
      تم إرسال الحفظ للكود <strong>${escapeXml(code)}</strong> ✓<br>
      رابط مباشر للطلاب بهذا الكود: <span style="user-select:all; direction:ltr; display:inline-block;">${escapeXml(shareUrl)}</span>
    `;
    SoundFX.playSuccessChime();
    showToast(`تم حفظ الامتحان بالكود ${code} ✓`);
    setTimeout(refreshExamsListFromSheet, 1200);
  } catch (e) {
    showToast('حدث خطأ أثناء حفظ الامتحان');
  } finally {
    btn.disabled = false;
  }
}

async function refreshExamsListFromSheet() {
  if (!config.scriptUrl) {
    showToast('أدخل رابط Google Apps Script في الإعدادات أولاً');
    return;
  }
  try {
    const res = await fetch(`${config.scriptUrl}?action=listExams${adminTokenParam()}`);
    const data = await res.json();
    if (handleAuthError(data)) return;
    if (data.success && Array.isArray(data.exams)) {
      cloudExamsList = data.exams;
      renderCloudExamsList();
    }
  } catch (e) {
    showToast('تعذر جلب قائمة الامتحانات');
  }
}

function renderCloudExamsList() {
  const box = document.getElementById('cloudExamsList');
  if (!cloudExamsList.length) {
    box.innerHTML = '<p style="color: var(--text-muted); font-size: 0.9rem;">لا توجد امتحانات محفوظة على الشيت بعد.</p>';
    return;
  }
  box.innerHTML = cloudExamsList.map((ex) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?code=${encodeURIComponent(ex.examCode)}`;
    return `
      <div class="q-bank-item">
        <div>
          <strong style="direction:ltr; display:inline-block;">${escapeXml(ex.examCode)}</strong>
          — <strong>${escapeXml(ex.examTitle)}</strong>
          <span class="badge-topic">${escapeXml(ex.examType)}</span>
          <span class="badge-topic">${Number(ex.questionsCount || 0)} سؤال</span>
          <div style="font-size:0.78rem; color:var(--text-muted); margin-top:3px; user-select:all; direction:ltr;">${escapeXml(shareUrl)}</div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" onclick="loadCloudExamIntoAdmin('${escapeXml(ex.examCode)}')">تحميل للتعديل</button>
          <button class="btn btn-danger btn-sm" onclick="deleteCloudExam('${escapeXml(ex.examCode)}')">حذف</button>
        </div>
      </div>
    `;
  }).join('');
}

async function loadCloudExamIntoAdmin(code) {
  const ok = await loadExamByCodeForStudent(code, false);
  if (ok) {
    document.getElementById('adminExamCodeInput').value = code;
    populateAdminInputs();
    showToast(`تم تحميل الامتحان ${code} في لوحة المعلم`);
  }
}

async function deleteCloudExam(code) {
  if (!config.scriptUrl) return;
  try {
    await fetch(config.scriptUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'deleteExam', token: getAdminToken(), examCode: code })
    });
    showToast(`تم طلب حذف الامتحان ${code}`);
    setTimeout(refreshExamsListFromSheet, 1000);
  } catch (e) {
    showToast('تعذر حذف الامتحان');
  }
}

function createNewBlankExam() {
  const keepScript = config.scriptUrl;
  const keepPass = config.adminPass;
  const keepBrand = config.brandName || DEFAULT_CONFIG.brandName;
  const keepLogo = DEFAULT_CONFIG.logoUrl;
  const keepGroups = config.groups;
  const keepGrades = config.groupGrades || {};
  const keepOwa = { owaUrl: config.owaUrl || DEFAULT_CONFIG.owaUrl, owaKey: config.owaKey || '', owaMinDelay: config.owaMinDelay || 8, owaMaxDelay: config.owaMaxDelay || 18 };
  config = {
    ...structuredClone(DEFAULT_CONFIG),
    ...keepOwa,
    examCode: '',
    examTitle: 'امتحان جديد',
    questions: [],
    formQuotas: {},
    scriptUrl: keepScript,
    adminPass: keepPass,
    brandName: keepBrand,
    logoUrl: keepLogo,
    groups: keepGroups,
    groupGrades: keepGrades,
    verifyStudents: !!config.verifyStudents,
    resultsAnnounced: false
  };
  saveConfig();
  applyBrandingToUI();
  populateAdminInputs();
  document.getElementById('adminExamCodeInput').value = '';
  document.getElementById('examShareLinkBox').textContent = '';
  showToast('تم تجهيز امتحان جديد فارغ — أضف الأسئلة ثم احفظه بكود');
}

/* ---------------- Student registration & exam session ---------------- */
async function handleStudentRegister(e) {
  e.preventDefault();
  SoundFX.playClick();
  const typedCode = document.getElementById('studentExamCodeInput').value.trim().toUpperCase();
  if (typedCode && typedCode !== (config.examCode || '').toUpperCase() && config.scriptUrl) {
    const loaded = await loadExamByCodeForStudent(typedCode, false);
    if (!loaded) return;
  }

  const name = document.getElementById('stuName').value.trim();
  const idInput = document.getElementById('stuId');
  sanitizeStudentIdInput(idInput);
  const id = idInput.value.trim();
  const group = document.getElementById('stuGroup').value;
  const phoneEl = document.getElementById('stuPhone');
  const phone = phoneEl ? phoneEl.value.trim() : '';

  if (!name || !id || !group) {
    showToast('يرجى استكمال جميع البيانات المطلوبة');
    return;
  }
  if (!STRICT_ID_REGEX.test(id)) {
    showToast('صيغة الكود غير صحيحة — مثال: T173');
    idInput.focus();
    return;
  }
  const rosterErr = verifyStudentAgainstRoster(name, id, group);
  if (rosterErr) {
    showToast(rosterErr);
    return;
  }
  const attemptErr = await checkPreviousAttempt(id);
  if (attemptErr) {
    showToast(attemptErr);
    return;
  }
  const pool = buildDistributedExamQuestions();
  if (!pool.length) {
    showToast('لا توجد أسئلة متاحة في الامتحان حالياً');
    return;
  }

  session.student = { name, id, group, phone };
  document.getElementById('agreeRulesCheckbox').checked = false;
  toggleStartExamBtn();
  switchScreen('instructionsScreen');
}

function toggleStartExamBtn() {
  document.getElementById('btnStartExam').disabled = !document.getElementById('agreeRulesCheckbox').checked;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function startExamSession() {
  const pool = buildDistributedExamQuestions();
  if (!pool.length) {
    showToast('لا توجد أسئلة موزعة للامتحان');
    return;
  }

  SoundFX.playSwipe();
  session.attemptId = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  session.serverResult = null;
  session.questions = pool;
  session.currentIndex = 0;
  session.selectedOption = null;
  session.answers = {};
  session.startTimeMs = Date.now();
  session.tabSwitches = 0;
  session.isFinished = false;

  history.pushState(null, '', location.href);
  window.onpopstate = function () {
    if (!session.isFinished && document.getElementById('examScreen').classList.contains('active')) {
      history.pushState(null, '', location.href);
      showToast('غير مسموح بالرجوع للخلف أثناء الامتحان');
    }
  };

  sendPayloadToSheet('saveStep', false, null, 0);  // registers the attempt (one attempt per student)
  document.body.classList.add('protected-mode');
  switchScreen('examScreen');
  renderCurrentQuestion();
  startTimer();
}

function startTimer() {
  clearInterval(session.timerInterval);
  const totalSec = config.timerMode === 'per_question'
    ? Number(config.timerValue || 60)
    : Number(config.timerValue || 10) * 60;

  session.totalTimerSeconds = Math.max(1, totalSec);
  session.remainingSeconds = totalSec;

  updateTimerUI();

  session.timerInterval = setInterval(() => {
    session.remainingSeconds--;
    updateTimerUI();

    if (session.remainingSeconds <= 0) {
      if (config.timerMode === 'per_question') {
        showToast('انتهى وقت السؤال — جاري الانتقال للتالي');
        handleNextQuestion(true);
      } else {
        showToast('انتهى وقت الامتحان — جاري التسليم التلقائي');
        finishExam('Time Expired');
      }
    }
  }, 1000);
}

function updateTimerUI() {
  const sec = Math.max(0, session.remainingSeconds);
  const mins = Math.floor(sec / 60);
  const remSec = sec % 60;
  const el = document.getElementById('timerDisplay');
  const wrap = document.getElementById('timerDisplayWrap');
  const circle = document.getElementById('timerCircleFg');

  el.textContent = `${String(mins).padStart(2, '0')}:${String(remSec).padStart(2, '0')}`;

  const dangerThreshold = config.timerMode === 'per_question' ? 10 : 60;
  wrap.classList.toggle('danger', sec <= dangerThreshold);

  if (circle) {
    const circumference = 113.1; // 2 * PI * 18
    const ratio = Math.max(0, Math.min(1, sec / (session.totalTimerSeconds || 1)));
    circle.style.strokeDashoffset = String(circumference * (1 - ratio));
  }
}

function renderCurrentQuestion() {
  const idx = session.currentIndex;
  const total = session.questions.length;
  const q = session.questions[idx];

  session.selectedOption = null;
  session.questionStartMs = Date.now();
  document.getElementById('qCounterLabel').textContent = `السؤال ${idx + 1} من ${total}`;
  document.getElementById('qPointsPill').textContent = `درجة السؤال: ${q.points || 1}`;
  document.getElementById('qTopicBadge').textContent = q.sourceLabel || '';
  document.getElementById('examProgressBar').style.width = `${((idx + 1) / total) * 100}%`;

  const safeSrc = getSafeImageSrc(q, idx);
  const imgEl = document.getElementById('currentQuestionImg');
  imgEl.src = safeSrc;
  document.getElementById('zoomModalImg').src = safeSrc;

  document.querySelectorAll('#choicesGrid .choice-btn').forEach((btn) => btn.classList.remove('selected'));
  document.getElementById('autoSaveStatus').textContent = '';
  document.getElementById('btnNextQuestion').innerHTML = idx === total - 1
    ? `<span>إنهاء وتسليم الامتحان</span><svg class="ico" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>`
    : `<span>السؤال التالي</span><svg class="ico" viewBox="0 0 24 24"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`;

  applyQuestionWatermark();

  const card = document.getElementById('questionCard');
  card.classList.remove('question-animate');
  void card.offsetWidth;
  card.classList.add('question-animate');

  if (config.timerMode === 'per_question') {
    const qSec = Number(config.timerValue || 60);
    session.totalTimerSeconds = Math.max(1, qSec);
    session.remainingSeconds = qSec;
    updateTimerUI();
  }
}

function selectAnswer(opt) {
  if (session.isFinished) return;
  SoundFX.playClick();
  session.selectedOption = opt;
  document.querySelectorAll('#choicesGrid .choice-btn').forEach((btn) => {
    btn.classList.toggle('selected', btn.dataset.opt === opt);
  });
}

function handleNextQuestion(isAutoAdvance = false) {
  if (session.isFinished) return;
  const q = session.questions[session.currentIndex];
  const chosen = session.selectedOption || (isAutoAdvance ? 'NO_ANSWER' : null);

  if (!chosen) {
    showToast('يرجى اختيار إجابة (Option A, B, C, D) قبل المتابعة');
    return;
  }

  const isCorrect = chosen === q.correct;
  const earnedPoints = isCorrect ? Number(q.points || 1) : 0;
  const timeSpentSec = Math.max(0, Math.round((Date.now() - (session.questionStartMs || Date.now())) / 1000));

  session.answers[q.id] = {
    questionId: q.id,
    questionNumber: session.currentIndex + 1,
    questionTitle: q.title || `Q${session.currentIndex + 1}`,
    sourceLabel: q.sourceLabel || '',
    selected: chosen,
    correct: q.correct,
    isCorrect: isCorrect,
    points: earnedPoints,
    maxPoints: Number(q.points || 1),
    timeSpentSec
  };

  document.getElementById('autoSaveStatus').textContent = `✓ تم حفظ الإجابة (${chosen}) تلقائياً`;

  if (session.currentIndex === session.questions.length - 1 || (session.currentIndex + 1) % 3 === 0) {
    sendPayloadToSheet('saveStep', false, {
      index: session.currentIndex + 1,
      questionId: q.id,
      selected: chosen,
      correct: q.correct,
      isCorrect: isCorrect,
      number: session.currentIndex + 1,
      sourceLabel: q.sourceLabel || '',
      points: earnedPoints,
      timeSpentSec
    });
  }

  if (session.currentIndex < session.questions.length - 1) {
    SoundFX.playSwipe();
    session.currentIndex++;
    renderCurrentQuestion();
  } else {
    finishExam('Completed');
  }
}

function calculateTotalScore() {
  return Object.values(session.answers).reduce((sum, item) => sum + Number(item.points || 0), 0);
}

function calculateMaxScore() {
  return session.questions.reduce((sum, q) => sum + Number(q.points || 1), 0);
}

function renderGamificationRewards(score, maxScore, pct, timeTakenSec, totalQCount) {
  const box = document.getElementById('gamificationArea');
  if (!box) return;

  // Calculate Stars (1 to 3 based on accuracy & speed)
  const avgSecPerQ = totalQCount > 0 ? timeTakenSec / totalQCount : 999;
  let stars = 1;
  if (pct >= 90 && avgSecPerQ <= 45) stars = 3;
  else if (pct >= 70) stars = 2;

  const starSvg = (earned, delay) => `
    <svg class="star-item ${earned ? 'earned' : ''}" style="animation-delay:${delay}s;" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>`;

  const badges = [];
  if (maxScore > 0 && score === maxScore) {
    badges.push(`
      <span class="ach-badge">
        <svg class="ico ico-sm" viewBox="0 0 24 24"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>
        <span>All Correct — الدرجة النهائية</span>
      </span>`);
  }
  if (pct >= 75 && avgSecPerQ <= 30) {
    badges.push(`
      <span class="ach-badge speed">
        <svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
        <span>Speed Master — سرعة ودقة فائقة</span>
      </span>`);
  }
  if (pct >= 80 && badges.length === 0) {
    badges.push(`
      <span class="ach-badge">
        <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
        <span>High Achiever — أداء متميز</span>
      </span>`);
  }

  box.innerHTML = `
    <div style="font-size: 0.82rem; font-weight: 800; color: var(--text-muted); margin-bottom: 6px;">تقييم السرعة والدقة</div>
    <div class="stars-row">
      ${starSvg(stars >= 1, 0.1)}
      ${starSvg(stars >= 2, 0.25)}
      ${starSvg(stars >= 3, 0.4)}
    </div>
    ${badges.length ? `<div class="badges-row">${badges.join('')}</div>` : ''}
  `;
  box.style.display = 'block';
}

function finishExam(statusReason = 'Completed') {
  if (session.isFinished) return;
  session.isFinished = true;
  clearInterval(session.timerInterval);
  document.body.classList.remove('protected-mode');
  window.onpopstate = null;

  const score = calculateTotalScore();
  const maxScore = calculateMaxScore();
  const pct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  const timeTakenSec = Math.round((Date.now() - session.startTimeMs) / 1000);

  sendPayloadToSheet('submitExam', true, null, score, maxScore, timeTakenSec, statusReason);

  SoundFX.playSuccessChime();
  if (statusReason !== 'Cheating Auto-Submit' && pct >= 50) {
    launchConfetti();
  }

  document.getElementById('resultStudentTitle').textContent = `أحسنت يا ${session.student.name} (${session.student.id})`;
  clearQuestionWatermark();
  const statusMsgEl = document.getElementById('resultStatusMsg');
  statusMsgEl.dataset.cheat = statusReason === 'Cheating Auto-Submit' ? '1' : '0';
  statusMsgEl.textContent = statusReason === 'Cheating Auto-Submit'
    ? 'تم إنهاء الامتحان تلقائياً لتجاوز حد الخروج من الصفحة.'
    : 'جاري إرسال إجاباتك...';
  updateSyncStatusUI();

  const scoreArea = document.getElementById('scoreDisplayArea');
  const reviewCard = document.getElementById('detailedReviewCard');
  const gamiBox = document.getElementById('gamificationArea');

  const gradedOnServer = session.questions.some((q) => !q.correct);
  session.timeTakenSec = timeTakenSec;
  if (config.showResult && gradedOnServer) {
    gamiBox.style.display = 'none';
    reviewCard.style.display = 'none';
    scoreArea.innerHTML = `<p style="font-weight: 700; color: var(--text-muted);">جاري تصحيح إجاباتك...</p>`;
    if (session.serverResult) renderServerGradedResult(session.serverResult);
  } else if (config.showResult) {
    renderGamificationRewards(score, maxScore, pct, timeTakenSec, session.questions.length);
    scoreArea.innerHTML = `
      <div class="meta-strip">
        <div class="meta-box"><div class="label">الدرجة</div><div class="val" style="color: var(--primary); font-size: 1.4rem;">${score} / ${maxScore}</div></div>
        <div class="meta-box"><div class="label">النسبة المئوية</div><div class="val" style="font-size: 1.4rem;">${pct}%</div></div>
        <div class="meta-box"><div class="label">الزمن المستغرق</div><div class="val">${timeTakenSec} ثانية</div></div>
      </div>
    `;
    renderStudentReview();
    reviewCard.style.display = 'block';
  } else {
    gamiBox.style.display = 'none';
    scoreArea.innerHTML = `<p style="font-weight: 700; color: var(--text-muted);">سيتم إعلان النتيجة الرسمية من قِبل المعلم قريباً.</p>`;
    reviewCard.style.display = 'none';
  }

  switchScreen('resultScreen');
}

function renderStudentReview() {
  const container = document.getElementById('reviewItemsContainer');
  container.innerHTML = '';
  session.questions.forEach((q, i) => {
    const ans = session.answers[q.id] || { selected: 'لم يُجب', correct: q.correct, isCorrect: false };
    const div = document.createElement('div');
    div.className = 'q-bank-item';
    div.innerHTML = `
      <div style="display:flex; align-items:center; gap:12px;">
        <img src="${getSafeImageSrc(q, i)}" alt="Q${i + 1}" />
        <div>
          <strong>Question ${i + 1}</strong> <span class="badge-topic">${escapeXml(q.sourceLabel || '')}</span>
          <div style="font-size:0.88rem; margin-top:3px;">
            Your Answer: <strong>${ans.selected}</strong> | Correct Answer: <strong>${q.correct}</strong>
          </div>
        </div>
      </div>
      <span class="${ans.isCorrect ? 'badge-pass' : 'badge-fail'}">${ans.isCorrect ? 'Correct ✓' : 'Wrong ✕'}</span>
    `;
    container.appendChild(div);
  });
}

function sendPayloadToSheet(action, isFinal, questionLog = null, scoreOverride = null, maxScoreOverride = null, timeTakenOverride = null, statusOverride = null) {
  if (!config.scriptUrl) return;
  const score = scoreOverride !== null ? scoreOverride : calculateTotalScore();
  const totalQuestions = maxScoreOverride !== null ? maxScoreOverride : calculateMaxScore();
  const timeTakenSec = timeTakenOverride !== null ? timeTakenOverride : Math.round((Date.now() - session.startTimeMs) / 1000);

  const body = {
    action,
    examCode: config.examCode || '',
    examTitle: config.examTitle,
    student: session.student,
    attemptId: session.attemptId || '',
    questionLog,
    answers: isFinal ? session.answers : undefined,
    questionOrder: isFinal ? session.questions.map((q) => q.id) : undefined,
    score,
    totalQuestions,
    timeTakenSec,
    tabSwitches: session.tabSwitches,
    status: statusOverride || (isFinal ? 'Completed' : 'In Progress')
  };

  return queueSheetPost(body);
}

function resetForNewStudent() {
  document.getElementById('studentRegForm').reset();
  populateStudentGroupDropdown();
  switchScreen('welcomeScreen');
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden && !session.isFinished && document.getElementById('examScreen').classList.contains('active')) {
    session.tabSwitches++;
    const limit = Number(config.maxTabSwitches || 2);
    if (session.tabSwitches >= limit) {
      finishExam('Cheating Auto-Submit');
    } else {
      showToast(`تحذير! تم رصد خروج من نافذة الاختبار (${session.tabSwitches}/${limit})`);
    }
  }
});

/* ---------------- Interactive Pinch-to-Zoom & Pan Logic ---------------- */
const zoomState = { scale: 1, tx: 0, ty: 0, dragging: false, startX: 0, startY: 0, pinchDist: 0, pinchStartScale: 1 };

function applyZoomTransform() {
  const img = document.getElementById('zoomModalImg');
  const badge = document.getElementById('zoomLevelBadge');
  if (img) {
    img.style.transform = `translate(${zoomState.tx}px, ${zoomState.ty}px) scale(${zoomState.scale})`;
  }
  if (badge) {
    badge.textContent = `${Math.round(zoomState.scale * 100)}%`;
  }
}

function resetZoomTransform() {
  zoomState.scale = 1;
  zoomState.tx = 0;
  zoomState.ty = 0;
  applyZoomTransform();
}

function adjustZoom(delta) {
  zoomState.scale = Math.min(4.5, Math.max(0.8, zoomState.scale + delta));
  if (zoomState.scale <= 1) {
    zoomState.tx = 0;
    zoomState.ty = 0;
  }
  applyZoomTransform();
}

(function initZoomGestures() {
  const vp = document.getElementById('zoomViewport');
  if (!vp) return;

  vp.addEventListener('wheel', (e) => {
    e.preventDefault();
    adjustZoom(e.deltaY < 0 ? 0.25 : -0.25);
  }, { passive: false });

  vp.addEventListener('mousedown', (e) => {
    if (zoomState.scale <= 1) return;
    zoomState.dragging = true;
    zoomState.startX = e.clientX - zoomState.tx;
    zoomState.startY = e.clientY - zoomState.ty;
  });

  window.addEventListener('mousemove', (e) => {
    if (!zoomState.dragging) return;
    zoomState.tx = e.clientX - zoomState.startX;
    zoomState.ty = e.clientY - zoomState.startY;
    applyZoomTransform();
  });

  window.addEventListener('mouseup', () => { zoomState.dragging = false; });

  vp.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      zoomState.pinchDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      zoomState.pinchStartScale = zoomState.scale;
    } else if (e.touches.length === 1 && zoomState.scale > 1) {
      zoomState.dragging = true;
      zoomState.startX = e.touches[0].clientX - zoomState.tx;
      zoomState.startY = e.touches[0].clientY - zoomState.ty;
    }
  }, { passive: true });

  vp.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && zoomState.pinchDist > 0) {
      e.preventDefault();
      const curDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const ratio = curDist / zoomState.pinchDist;
      zoomState.scale = Math.min(4.5, Math.max(0.8, zoomState.pinchStartScale * ratio));
      applyZoomTransform();
    } else if (e.touches.length === 1 && zoomState.dragging) {
      e.preventDefault();
      zoomState.tx = e.touches[0].clientX - zoomState.startX;
      zoomState.ty = e.touches[0].clientY - zoomState.startY;
      applyZoomTransform();
    }
  }, { passive: false });

  vp.addEventListener('touchend', () => {
    zoomState.dragging = false;
    zoomState.pinchDist = 0;
  });
})();

function openZoomModal() {
  const src = document.getElementById('currentQuestionImg').src;
  if (!src) return;
  document.getElementById('zoomModalImg').src = src;
  resetZoomTransform();
  document.getElementById('zoomModal').classList.add('open');
}

function openZoomSrc(src) {
  if (!src) return;
  document.getElementById('zoomModalImg').src = src;
  resetZoomTransform();
  document.getElementById('zoomModal').classList.add('open');
}

function closeZoomModal(e) {
  if (!e || e.target.id === 'zoomModal') document.getElementById('zoomModal').classList.remove('open');
}

/* ---------------- Admin Authentication & Settings ---------------- */
function openAdminGate() {
  if (!isAdminAuthenticated && hasValidAdminToken()) isAdminAuthenticated = true;
  if (isAdminAuthenticated) {
    populateAdminInputs();
    switchScreen('adminScreen');
    return;
  }
  document.getElementById('adminPassInput').value = '';
  document.getElementById('adminAuthModal').classList.add('open');
}

function closeAdminAuthModal(e) {
  if (!e || e.target.id === 'adminAuthModal') document.getElementById('adminAuthModal').classList.remove('open');
}

async function verifyAdminPass() {
  const pass = document.getElementById('adminPassInput').value;
  if (!pass) return;
  if (!config.scriptUrl) {
    showToast('رابط Google Apps Script غير مضبوط — مش هينفع التحقق من كلمة المرور');
    return;
  }
  try {
    const res = await fetch(`${config.scriptUrl}?action=adminLogin&pass=${encodeURIComponent(pass)}`);
    const data = await res.json();
    if (data.success && data.token) {
      setAdminToken(data.token);
      isAdminAuthenticated = true;
      document.getElementById('adminAuthModal').classList.remove('open');
      populateAdminInputs();
      switchScreen('adminScreen');
      SoundFX.playSuccessChime();
      refreshExamsListFromSheet();
    } else if (data.success && !data.token) {
      showToast('لازم تحدّث كود Apps Script للنسخة الجديدة (v4) الأول');
    } else {
      showToast(data.error || 'كلمة المرور غير صحيحة');
    }
  } catch (e) {
    showToast('تعذر الاتصال للتحقق من كلمة المرور');
  }
}

function logoutAdmin() {
  isAdminAuthenticated = false;
  clearAdminToken();
  switchScreen('welcomeScreen');
}

function switchAdminTab(tabId) {
  document.querySelectorAll('.admin-tab').forEach((t) => (t.style.display = 'none'));
  document.getElementById(tabId).style.display = 'block';
  document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
  if (tabId === 'tabQuestions') {
    renderFormQuotasUI();
    renderQuestionBank();
  } else if (tabId === 'tabResults') {
    renderPaperModels();
    renderAnnounceToggle();
  } else if (tabId === 'tabExams' && config.scriptUrl) {
    refreshExamsListFromSheet();
  }
}

function populateAdminInputs() {
  if (typeof renderSmsBanner === 'function') renderSmsBanner();
  document.getElementById('adminExamCodeInput').value = config.examCode || '';
  document.getElementById('cfgBrandName').value = config.brandName || DEFAULT_CONFIG.brandName;
  document.getElementById('cfgLogoUrl').value = config.logoUrl || DEFAULT_CONFIG.logoUrl;
  document.getElementById('cfgExamTitle').value = config.examTitle;
  document.getElementById('cfgExamType').value = config.examType;
  document.getElementById('cfgGroupsList').value = (config.groups || DEFAULT_CONFIG.groups).join(', ');
  document.getElementById('cfgExamDesc').value = config.examDesc;
  document.getElementById('cfgInstructions').value = config.instructions;
  document.getElementById('cfgTimerMode').value = config.timerMode;
  document.getElementById('cfgTimerValue').value = config.timerValue;
  document.getElementById('cfgMaxTabSwitches').value = config.maxTabSwitches;
  document.getElementById('cfgShowResult').value = String(config.showResult);
  document.getElementById('cfgScriptUrl').value = config.scriptUrl;
  document.getElementById('cfgWaCountry').value = config.waCountryCode || '20';
  document.getElementById('cfgOwaUrl').value = config.owaUrl || DEFAULT_CONFIG.owaUrl;
  document.getElementById('cfgOwaKey').value = config.owaKey || '';
  document.getElementById('cfgOwaMinDelay').value = config.owaMinDelay || 8;
  document.getElementById('cfgOwaMaxDelay').value = config.owaMaxDelay || 18;
  updateSmsImportStatus();
  document.getElementById('cfgVerifyStudents').checked = !!config.verifyStudents;
  const ic = config.imageCrop || { l: 10, t: 0, r: 0, b: 0 };
  document.getElementById('impCropL').value = ic.l || 0;
  document.getElementById('impCropT').value = ic.t || 0;
  document.getElementById('impCropR').value = ic.r || 0;
  document.getElementById('impCropB').value = ic.b || 0;
  renderFormQuotasUI();
  renderQuestionBank();
}

function saveAdminSettings() {
  const parsedGroups = document.getElementById('cfgGroupsList').value.split(',').map((g) => g.trim()).filter(Boolean);
  const typedCode = document.getElementById('adminExamCodeInput').value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (typedCode) config.examCode = typedCode;
  config.brandName = document.getElementById('cfgBrandName').value.trim() || DEFAULT_CONFIG.brandName;
  config.logoUrl = DEFAULT_CONFIG.logoUrl;
  config.examTitle = document.getElementById('cfgExamTitle').value.trim() || DEFAULT_CONFIG.examTitle;
  config.examType = document.getElementById('cfgExamType').value;
  config.groups = parsedGroups.length ? parsedGroups : DEFAULT_CONFIG.groups;
  config.examDesc = document.getElementById('cfgExamDesc').value.trim();
  config.instructions = document.getElementById('cfgInstructions').value.trim();
  config.timerMode = document.getElementById('cfgTimerMode').value;
  config.timerValue = Number(document.getElementById('cfgTimerValue').value || 10);
  config.maxTabSwitches = Number(document.getElementById('cfgMaxTabSwitches').value || 2);
  config.showResult = document.getElementById('cfgShowResult').value === 'true';
  config.scriptUrl = document.getElementById('cfgScriptUrl').value.trim();
  config.waCountryCode = (document.getElementById('cfgWaCountry').value || '20').replace(/\D/g, '') || '20';
  readOwaInputs();
  config.verifyStudents = document.getElementById('cfgVerifyStudents').checked;
  if (config.verifyStudents && !buildRosterFromDirectory() && !(config.studentRoster && Object.keys(config.studentRoster).length)) {
    showToast('استورد الطلاب من Student Management الأول عشان التحقق يشتغل');
  }
  const gg = config.groupGrades || {};
  config.groupGrades = Object.fromEntries(config.groups.filter((g) => gg[g]).map((g) => [g, gg[g]]));

  saveConfig();
  applyBrandingToUI();
  SoundFX.playSuccessChime();
  showToast('تم حفظ الإعدادات وتحديث الثيم والمجموعات ✓');
}

/* ---------------- Question Bank & Import ---------------- */
function renderFormQuotasUI() {
  const container = document.getElementById('formQuotasContainer');
  const groups = getGroupedSources();
  config.formQuotas = config.formQuotas || {};

  if (!groups.length) {
    container.innerHTML = '<p style="color: var(--text-muted); font-size: 0.9rem;">لا توجد فورمات أو دروس في البنك حالياً.</p>';
    document.getElementById('totalDistributedCountPill').textContent = 'إجمالي أسئلة الامتحان: 0';
    return;
  }

  container.innerHTML = groups.map((grp) => {
    const currentQuota = Number(config.formQuotas[grp.key] ?? 0);
    return `
      <div class="form-quota-item">
        <div>
          <strong>${escapeXml(grp.label)}</strong>
          <span class="badge-topic" style="margin-right: 6px;">متاح: ${grp.questions.length} سؤال</span>
        </div>
        <div class="quota-input-wrap">
          <label style="font-size: 0.85rem; font-weight: 700;">عدد الأسئلة:</label>
          <input type="number" min="0" max="${grp.questions.length}" data-quota-key="${grp.key}" value="${currentQuota}" oninput="updateDistributedPillPreview()" />
        </div>
      </div>
    `;
  }).join('');

  updateDistributedPillPreview();
}

function updateDistributedPillPreview() {
  const groups = getGroupedSources();
  let total = 0;
  groups.forEach((grp) => {
    const input = document.querySelector(`input[data-quota-key="${grp.key}"]`);
    const val = input ? Math.max(0, Number(input.value || 0)) : Number(config.formQuotas?.[grp.key] ?? 0);
    total += val > 0 ? Math.min(val, grp.questions.length) : grp.questions.length;
  });
  document.getElementById('totalDistributedCountPill').textContent = `إجمالي أسئلة الامتحان: ${total}`;
}

function saveFormQuotas() {
  const groups = getGroupedSources();
  const nextQuotas = { ...(config.formQuotas || {}) };
  groups.forEach((grp) => {
    const input = document.querySelector(`input[data-quota-key="${grp.key}"]`);
    if (input) {
      const val = Math.max(0, Math.min(Number(input.value || 0), grp.questions.length));
      input.value = val;
      nextQuotas[grp.key] = val;
    }
  });
  config.formQuotas = nextQuotas;
  saveConfig();
  applyBrandingToUI();
  updateDistributedPillPreview();
  showToast('تم حفظ توزيع الأسئلة على الفورمات/الدروس ✓');
}

async function handleQuestionFileUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  try {
    const raw = await readFileAsDataUrl(file);
    document.getElementById('newQImgUrl').value = await compressImageDataUrl(raw);
  } catch (e) {
    showToast('تعذر قراءة ملف الصورة');
  }
}

async function replaceQuestionImage(idx, inputEl) {
  const file = inputEl.files && inputEl.files[0];
  if (!file || !config.questions[idx]) return;
  try {
    const raw = await readFileAsDataUrl(file);
    config.questions[idx].image = await compressImageDataUrl(raw);
    config.questions[idx].hasImage = true;
    saveConfig();
    renderQuestionBank();
    showToast('تم تحديث صورة السؤال ✓');
  } catch (e) {
    showToast('تعذر قراءة ملف الصورة');
  }
}

let cropState = { idx: -1, img: null };

function readCropInputs() {
  const g = (id) => Math.min(45, Math.max(0, Number(document.getElementById(id).value) || 0));
  return { l: g('cropL'), t: g('cropT'), r: g('cropR'), b: g('cropB') };
}

function readImportCrop() {
  const g = (id) => Math.min(45, Math.max(0, Number(document.getElementById(id).value) || 0));
  return { l: g('impCropL'), t: g('impCropT'), r: g('impCropR'), b: g('impCropB') };
}

async function openCropModal(idx) {
  const q = config.questions[idx];
  if (!q || !isDataUrl(q.image)) {
    showToast('القص متاح للصور المحفوظة داخل البرنامج فقط');
    return;
  }
  try {
    cropState.img = await loadImageEl(q.image);
  } catch (e) {
    showToast('تعذر فتح الصورة');
    return;
  }
  cropState.idx = idx;
  const c = config.imageCrop || { l: 10, t: 0, r: 0, b: 0 };
  document.getElementById('cropL').value = c.l || 0;
  document.getElementById('cropT').value = c.t || 0;
  document.getElementById('cropR').value = c.r || 0;
  document.getElementById('cropB').value = c.b || 0;
  document.getElementById('cropAllLesson').checked = true;
  updateCropPreview();
  document.getElementById('cropModal').classList.add('open');
}

function closeCropModal() {
  document.getElementById('cropModal').classList.remove('open');
  cropState = { idx: -1, img: null };
}

function updateCropPreview() {
  const im = cropState.img;
  if (!im) return;
  const c = readCropInputs();
  document.getElementById('cropLVal').textContent = c.l + '%';
  document.getElementById('cropRVal').textContent = c.r + '%';
  document.getElementById('cropTVal').textContent = c.t + '%';
  document.getElementById('cropBVal').textContent = c.b + '%';

  const W = Math.min(820, im.naturalWidth || im.width);
  const H = Math.round(W * (im.naturalHeight || im.height) / (im.naturalWidth || im.width));
  const cv = document.getElementById('cropCanvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.drawImage(im, 0, 0, W, H);
  const x0 = W * c.l / 100, x1 = W * (1 - c.r / 100), y0 = H * c.t / 100, y1 = H * (1 - c.b / 100);
  ctx.fillStyle = 'rgba(220, 38, 38, 0.45)';
  ctx.fillRect(0, 0, x0, H);
  ctx.fillRect(x1, 0, W - x1, H);
  ctx.fillRect(x0, 0, x1 - x0, y0);
  ctx.fillRect(x0, y1, x1 - x0, H - y1);
}

async function applyCrop() {
  const base = config.questions[cropState.idx];
  if (!base) return;
  const c = readCropInputs();
  if (!(c.l || c.t || c.r || c.b)) {
    showToast('حدد مقدار القص أولاً');
    return;
  }
  const all = document.getElementById('cropAllLesson').checked;
  const targets = config.questions.filter((q) => (all ? q.sourceKey === base.sourceKey : q === base) && isDataUrl(q.image));
  const btn = document.getElementById('btnApplyCrop');
  btn.disabled = true;
  try {
    for (const q of targets) q.image = await compressImageDataUrl(q.image, 1000, 0.82, c);
    config.imageCrop = c;
    saveConfig();
    renderQuestionBank();
    closeCropModal();
    showToast(`تم قص ${targets.length} صورة ✓`);
  } finally {
    btn.disabled = false;
  }
}

function setQuestionCorrect(idx, val) {
  if (!config.questions[idx]) return;
  config.questions[idx].correct = val;
  saveConfig();
  renderQuestionBank();
}

function addManualQuestion() {
  const img = document.getElementById('newQImgUrl').value.trim();
  const correct = document.getElementById('newQCorrect').value;
  const points = Number(document.getElementById('newQPoints').value || 1);
  const lessonLabel = document.getElementById('newQLesson').value.trim() || 'أسئلة عامة';
  const lessonKey = 'lesson_' + lessonLabel.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, '_');

  if (!img) {
    showToast('يرجى رفع صورة السؤال أو إدخال رابطها');
    return;
  }

  config.questions.push({
    id: 'q_' + Date.now(),
    title: `سؤال ${config.questions.length + 1}`,
    sourceKey: lessonKey,
    sourceLabel: lessonLabel,
    image: img,
    correct,
    points
  });

  saveConfig();
  applyBrandingToUI();
  renderFormQuotasUI();
  renderQuestionBank();
  document.getElementById('newQImgUrl').value = '';
  document.getElementById('newQFile').value = '';
  showToast('تمت إضافة السؤال بنجاح ✓');
}

function deleteQuestion(index) {
  config.questions.splice(index, 1);
  saveConfig();
  applyBrandingToUI();
  renderFormQuotasUI();
  renderQuestionBank();
  showToast('تم حذف السؤال');
}

function clearAllQuestions() {
  config.questions = [];
  config.formQuotas = {};
  saveConfig();
  applyBrandingToUI();
  renderFormQuotasUI();
  renderQuestionBank();
  showToast('تم مسح جميع الأسئلة');
}

function loadSampleQuestions() {
  config.questions = structuredClone(DEFAULT_CONFIG.questions);
  config.formQuotas = {};
  saveConfig();
  applyBrandingToUI();
  renderFormQuotasUI();
  renderQuestionBank();
  showToast('تم تحميل الأسئلة التجريبية');
}

function renderQuestionBank() {
  const listEl = document.getElementById('questionsBankList');
  document.getElementById('bankCountSpan').textContent = config.questions.length;
  listEl.innerHTML = '';

  const noImg = config.questions.filter((q) => !hasRealImage(q)).length;
  const noCorrect = config.questions.filter((q) => !['A', 'B', 'C', 'D'].includes(q.correct)).length;
  const warnEl = document.getElementById('bankWarnBox');
  const warnParts = [];
  if (noImg) warnParts.push(`${noImg} سؤال بدون صورة`);
  if (noCorrect) warnParts.push(`${noCorrect} سؤال بدون إجابة صحيحة (ستُحسب خطأ لأي طالب)`);
  warnEl.innerHTML = warnParts.length ? `<div class="bank-warn">تنبيه: ${warnParts.join(' — ')}. عالجها من الأزرار بجانب كل سؤال.</div>` : '';

  config.questions.forEach((q, idx) => {
    const real = hasRealImage(q);
    const missingCorrect = !['A', 'B', 'C', 'D'].includes(q.correct);
    const opts = ['A', 'B', 'C', 'D'].map((l) => `<option value="${l}" ${q.correct === l ? 'selected' : ''}>${l}</option>`).join('');
    const row = document.createElement('div');
    row.className = 'q-bank-item';
    row.innerHTML = `
      <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
        <img src="${getSafeImageSrc(q, idx)}" alt="Q${idx + 1}" style="cursor: zoom-in;" onclick="openZoomSrc(this.src)" />
        <div>
          <strong>سؤال #${idx + 1}</strong> <span class="badge-topic">${escapeXml(q.sourceLabel || 'عام')}</span>
          ${real ? '' : '<span class="warn-badge">بدون صورة</span>'}
          ${missingCorrect ? '<span class="warn-badge">الإجابة الصحيحة غير محددة</span>' : ''}
          <div style="font-size:0.85rem; margin-top:5px; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            الإجابة الصحيحة:
            <select class="mini-select" onchange="setQuestionCorrect(${idx}, this.value)">
              <option value="" ${missingCorrect ? 'selected' : ''}>— اختر —</option>${opts}
            </select>
            | الدرجة: <strong>${q.points || 1}</strong>
          </div>
        </div>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        ${real ? `<button class="btn btn-outline btn-sm" onclick="openCropModal(${idx})">قص</button>` : ''}
        <label class="btn btn-outline btn-sm" style="cursor:pointer;">${real ? 'استبدال' : 'إضافة'} الصورة
          <input type="file" accept="image/*" hidden onchange="replaceQuestionImage(${idx}, this)" />
        </label>
        <button class="btn btn-danger btn-sm" onclick="deleteQuestion(${idx})">حذف</button>
      </div>
    `;
    listEl.appendChild(row);
  });
}

async function fetchFormImage(formId, itemId, tries = 3) {
  let lastErr = new Error('no image');
  for (let t = 0; t < tries; t++) {
    try {
      const res = await fetch(`${config.scriptUrl}?action=getImage&formId=${encodeURIComponent(formId)}&itemId=${encodeURIComponent(itemId)}${adminTokenParam()}`);
      const d = await res.json();
      if (d.success && isDataUrl(d.image)) return d.image;
      lastErr = new Error(d.error || 'الصورة لم تُرجَع من السكريبت');
    } catch (e) {
      lastErr = e;
    }
    await new Promise((r) => setTimeout(r, 700 * (t + 1)));
  }
  throw lastErr;
}

let importBusy = false;

async function importFromGoogleForm() {
  const url = document.getElementById('googleFormUrlInput').value.trim();
  const customLabel = document.getElementById('customLessonNameInput').value.trim();
  const reportEl = document.getElementById('importReport');
  const btn = document.getElementById('btnImportForm');
  const setReport = (html) => { reportEl.style.display = 'block'; reportEl.innerHTML = html; };

  if (!config.scriptUrl) {
    showToast('يرجى إدخال رابط Google Apps Script في الإعدادات أولاً');
    return;
  }
  if (!url) {
    showToast('يرجى لصق رابط نموذج Google Form');
    return;
  }
  if (importBusy) return;
  importBusy = true;
  btn.disabled = true;

  try {
    setReport('جاري قراءة أسئلة الفورم...');
    const res = await fetch(`${config.scriptUrl}?action=importForm&formUrl=${encodeURIComponent(url)}${adminTokenParam()}`);
    const data = await res.json();

    if (!data.success || !Array.isArray(data.questions)) {
      setReport(`${escapeXml(data.error || 'تعذر استيراد الأسئلة من النموذج')}`);
      return;
    }
    if (!data.questions.length) {
      setReport('لم يتم العثور على أسئلة اختيار من متعدد في النموذج.');
      return;
    }

    const formId = data.formId;
    const sourceKey = 'form_' + (formId || Date.now());
    const sourceLabel = customLabel || data.formTitle || 'فورم مستورد';

    const questions = data.questions.map((item) => ({
      ...item,
      sourceKey,
      sourceLabel,
      image: typeof item.image === 'string' && item.image.length > 20 ? item.image : ''
    }));

    const previous = new Map((config.questions || []).filter((q) => q.sourceKey === sourceKey).map((q) => [q.id, q]));
    questions.forEach((q) => {
      const old = previous.get(q.id);
      if (!old) return;
      if (!q.correct && old.correct) q.correct = old.correct;
      if (!q.image && hasRealImage(old)) q.image = old.image;
    });

    const importCrop = readImportCrop();
    config.imageCrop = importCrop;

    const queue = questions.filter((q) => !q.image && q.imageItemId);
    const totalImgs = queue.length;
    const failed = [];
    let done = 0;
    const worker = async () => {
      while (queue.length) {
        const q = queue.shift();
        try {
          q.image = await compressImageDataUrl(await fetchFormImage(formId, q.imageItemId), 1000, 0.8, importCrop);
        } catch (e) {
          failed.push(q.number);
        }
        done++;
        setReport(`جاري تحميل الصور ${done}/${totalImgs} ...`);
      }
    };
    await Promise.all([worker(), worker(), worker()]);

    for (const q of questions) {
      if (isDataUrl(q.image)) q.image = await compressImageDataUrl(q.image);
      q.hasImage = hasRealImage(q);
    }

    config.questions = (config.questions || []).filter((q) => q.sourceKey !== sourceKey);
    config.questions.push(...questions);
    if (config.formQuotas && config.formQuotas[sourceKey] === undefined) {
      config.formQuotas[sourceKey] = 0;
    }

    const saved = saveConfig();
    applyBrandingToUI();
    renderFormQuotasUI();
    renderQuestionBank();

    const withImg = questions.filter((q) => q.hasImage).length;
    const noCorrect = questions.filter((q) => !q.correct).length;
    const notes = [];
    if (failed.length) notes.push(`فشل تحميل صور الأسئلة رقم: ${failed.sort((a, b) => a - b).join('، ')}`);
    (data.warnings || []).slice(0, 12).forEach((w) => notes.push(w));

    setReport(`
      <strong>تم استيراد ${questions.length} سؤال من "${escapeXml(sourceLabel)}"</strong>
      <div style="margin-top:4px;">الأسئلة التي لها صورة: <strong>${withImg}</strong> / ${questions.length}
      ${noCorrect ? ` — بدون إجابة صحيحة: <strong>${noCorrect}</strong>` : ''}</div>
      ${notes.length ? `<ul>${notes.map((n) => `<li>${escapeXml(n)}</li>`).join('')}</ul>` : ''}
    `);
    showToast(`تم استيراد ${questions.length} سؤال (${withImg} بصورة)`);
  } catch (err) {
    setReport(`حدث خطأ أثناء الاتصال بـ Google Apps Script: ${escapeXml(err && err.message ? err.message : String(err))}`);
  } finally {
    importBusy = false;
    btn.disabled = false;
  }
}

/* ---------------- Results Dashboard, Advanced Filtering & Analytics ---------------- */
async function fetchResultsFromSheet() {
  if (!config.scriptUrl) {
    showToast('أدخل رابط Google Apps Script في الإعدادات أولاً');
    return;
  }
  showToast('جاري جلب النتائج...');
  try {
    const endpoint = `${config.scriptUrl}?action=getResults&examTitle=${encodeURIComponent(config.examTitle)}&examCode=${encodeURIComponent(config.examCode || '')}${adminTokenParam()}`;
    const res = await fetch(endpoint);
    const data = await res.json();
    if (handleAuthError(data)) return;
    if (data.success && Array.isArray(data.results)) {
      fetchedResults = data.results;
      populateGroupFilter();
      renderResultsTable();
      showToast(`تم جلب ${fetchedResults.length} نتيجة ✓`);
    } else {
      showToast(data.error || 'تعذر جلب النتائج');
    }
  } catch (e) {
    showToast('خطأ في الاتصال بقاعدة البيانات');
  }
}

async function deleteResultsFromSheet(ri) {
  if (!config.scriptUrl) {
    showToast('رابط Google Apps Script غير مضبوط');
    return;
  }
  const single = (typeof ri === 'number') ? fetchedResults[ri] : null;
  if (typeof ri === 'number' && !single) return;

  const examCode = (single && single.examCode) || config.examCode || '';
  const examTitle = (single && single.examTitle) || config.examTitle || '';
  if (!single && !examCode) {
    showToast('اكتب كود الامتحان أولاً أو اضغط تحديث النتائج');
    return;
  }

  const msg = single
    ? `مسح نتيجة الطالب ${single.studentId} (${single.studentName}) نهائياً؟`
    : `مسح كل نتائج الامتحان (${examCode || examTitle}) نهائياً من Google Sheet؟\nلا يمكن التراجع.`;
  if (!confirm(msg)) return;

  const pass = '';

  showToast('جاري مسح النتائج...');
  try {
    await fetch(config.scriptUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'deleteResults',
        token: getAdminToken(),
        adminPass: pass,
        examCode: examCode,
        examTitle: examTitle,
        studentId: single ? single.studentId : ''
      })
    });
    const before = fetchedResults.length;
    setTimeout(async () => {
      await fetchResultsFromSheet();
      if (fetchedResults.length < before) showToast(`تم المسح ✓ (المتبقي ${fetchedResults.length})`);
      else showToast('لم يتم المسح — راجع كلمة المرور أو تحديث كود Apps Script');
    }, 2500);
  } catch (e) {
    showToast('تعذر مسح النتائج');
  }
}

function populateGroupFilter() {
  const sel = document.getElementById('filterGroupSelect');
  const fromResults = fetchedResults.map((r) => r.groupName).filter(Boolean);
  const groups = [...new Set([...(config.groups || []), ...fromResults])];
  sel.innerHTML = '<option value="ALL">كل المجموعات</option>';
  groups.forEach((g) => {
    const opt = document.createElement('option');
    opt.value = g;
    opt.textContent = g;
    sel.appendChild(opt);
  });
}

function resetAdvancedFilters() {
  document.getElementById('filterSearchInput').value = '';
  document.getElementById('filterGroupSelect').value = 'ALL';
  document.getElementById('sortResultsBy').value = 'id_asc';
  document.getElementById('filterDateFrom').value = '';
  document.getElementById('filterDateTo').value = '';
  document.getElementById('filterMinScore').value = '';
  document.getElementById('filterMaxScore').value = '';
  document.getElementById('filterMaxTime').value = '';
  renderResultsTable();
}

function extractResultDateStr(r) {
  const raw = r.timestamp || r.date || r.createdAt || r.submittedAt || '';
  if (!raw) return '';
  const d = new Date(raw);
  if (isNaN(d.getTime())) return String(raw).slice(0, 10);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function parseStudentIdParts(codeStr) {
  const clean = String(codeStr || '').trim().toUpperCase();
  const match = clean.match(/^([A-Z])([0-9]+)$/);
  if (!match) return { letter: clean, num: Number.MAX_SAFE_INTEGER };
  return { letter: match[1], num: parseInt(match[2], 10) };
}

function getSortedFilteredResults() {
  const searchStr = (document.getElementById('filterSearchInput')?.value || '').trim().toLowerCase();
  const groupFilter = document.getElementById('filterGroupSelect').value;
  const sortBy = document.getElementById('sortResultsBy').value;
  const dateFrom = document.getElementById('filterDateFrom')?.value || '';
  const dateTo = document.getElementById('filterDateTo')?.value || '';
  const minScoreRaw = document.getElementById('filterMinScore')?.value;
  const maxScoreRaw = document.getElementById('filterMaxScore')?.value;
  const maxTimeRaw = document.getElementById('filterMaxTime')?.value;

  const minScore = minScoreRaw !== '' && minScoreRaw !== undefined ? Number(minScoreRaw) : null;
  const maxScore = maxScoreRaw !== '' && maxScoreRaw !== undefined ? Number(maxScoreRaw) : null;
  const maxTime = maxTimeRaw !== '' && maxTimeRaw !== undefined ? Number(maxTimeRaw) : null;

  let rows = fetchedResults.filter((r) => {
    if (groupFilter !== 'ALL' && r.groupName !== groupFilter) return false;
    if (searchStr) {
      const hay = `${r.studentId || ''} ${r.studentName || ''} ${r.phone || ''}`.toLowerCase();
      if (!hay.includes(searchStr)) return false;
    }
    if (minScore !== null && Number(r.percentage || 0) < minScore) return false;
    if (maxScore !== null && Number(r.percentage || 0) > maxScore) return false;
    if (maxTime !== null && Number(r.timeTakenSec || 0) > maxTime) return false;
    if (dateFrom || dateTo) {
      const rDate = extractResultDateStr(r);
      if (rDate) {
        if (dateFrom && rDate < dateFrom) return false;
        if (dateTo && rDate > dateTo) return false;
      }
    }
    return true;
  });

  rows.sort((a, b) => {
    if (sortBy === 'id_asc') {
      const idA = parseStudentIdParts(a.studentId);
      const idB = parseStudentIdParts(b.studentId);
      if (idA.letter !== idB.letter) return idA.letter.localeCompare(idB.letter);
      return idA.num - idB.num;
    }
    if (sortBy === 'score_desc') return b.percentage - a.percentage;
    if (sortBy === 'score_asc') return a.percentage - b.percentage;
    if (sortBy === 'time_asc') return a.timeTakenSec - b.timeTakenSec;
    if (sortBy === 'name_asc') return a.studentName.localeCompare(b.studentName, 'ar');
    return 0;
  });

  return rows;
}

function updateDashboardStats(rows) {
  const total = rows.length;
  document.getElementById('statTotalStudents').textContent = total;
  if (!total) {
    document.getElementById('statAvgScore').textContent = '0%';
    document.getElementById('statPassRate').textContent = '0%';
    document.getElementById('statAvgTime').textContent = '0 ث';
    return;
  }
  const sumPct = rows.reduce((s, r) => s + Number(r.percentage || 0), 0);
  const passed = rows.filter((r) => Number(r.percentage || 0) >= 50).length;
  const sumTime = rows.reduce((s, r) => s + Number(r.timeTakenSec || 0), 0);

  document.getElementById('statAvgScore').textContent = `${Math.round(sumPct / total)}%`;
  document.getElementById('statPassRate').textContent = `${Math.round((passed / total) * 100)}%`;
  document.getElementById('statAvgTime').textContent = `${Math.round(sumTime / total)} ث`;
}

function formatAnswersSummary(ansObj) {
  if (!ansObj || typeof ansObj !== 'object') return '-';
  return Object.values(ansObj).map((a) => `Q${a.questionNumber}:${a.selected}`).join(', ');
}

function renderResultsTable() {
  const tbody = document.getElementById('resultsTableBody');
  const hideNames = document.getElementById('privacyModeSelect').value === 'hide_names';
  const rows = getSortedFilteredResults();

  updateDashboardStats(rows);

  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="13" style="text-align: center; padding: 24px;">لا توجد نتائج مطابقة للفلاتر الحالية.</td></tr>';
    return;
  }

  tbody.innerHTML = rows.map((r, idx) => {
    const ri = fetchedResults.indexOf(r);
    const rDate = extractResultDateStr(r) || '—';
    return `
    <tr>
      <td>${idx + 1}</td>
      <td><strong>${escapeXml(r.studentId)}</strong></td>
      <td>${hideNames ? '••• (مخفي)' : escapeXml(r.studentName)}</td>
      <td>${escapeXml(r.groupName)}</td>
      <td><strong>${r.score}</strong> / ${r.totalQuestions}</td>
      <td><span class="${r.percentage >= 50 ? 'badge-pass' : 'badge-fail'}">${r.percentage}%</span></td>
      <td>${r.timeTakenSec} ث</td>
      <td style="font-size: 0.8rem; color: var(--text-muted); direction: ltr;">${escapeXml(rDate)}</td>
      <td>${r.tabSwitches}</td>
      <td>${escapeXml(r.status)}</td>
      <td>${cheatBadgeHtml(r)}</td>
      <td style="font-size: 0.78rem; color: var(--text-muted);">${escapeXml(formatAnswersSummary(r.answers))}</td>
      <td>
        <button class="btn btn-outline btn-sm" onclick="openStudentAnswers(${ri})" title="عرض الإجابات">عرض</button>
        <button class="btn btn-wa btn-sm" onclick="sendWhatsApp(${ri})" title="إرسال عبر واتساب">WA</button>
        <button class="btn btn-danger btn-sm" onclick="deleteResultsFromSheet(${ri})" title="مسح نتيجة هذا الطالب">حذف</button>
      </td>
    </tr>`;
  }).join('');
}

function exportResultsToExcel() {
  const rows = getSortedFilteredResults();
  if (!rows.length) {
    showToast('لا توجد بيانات لتصديرها إلى Excel');
    return;
  }
  const hideNames = document.getElementById('privacyModeSelect').value === 'hide_names';
  const exportData = rows.map((r, i) => ({
    '#': i + 1,
    'Exam Code': r.examCode || config.examCode || '',
    'Student ID': r.studentId,
    'Student Name': hideNames ? 'Hidden' : r.studentName,
    'Group': r.groupName,
    'Phone': hideNames ? '' : r.phone,
    'Score': r.score,
    'Total': r.totalQuestions,
    'Percentage (%)': r.percentage,
    'Time Taken (sec)': r.timeTakenSec,
    'Date': extractResultDateStr(r) || '',
    'Tab Switches': r.tabSwitches,
    'Status': r.status,
    'Answers': formatAnswersSummary(r.answers)
  }));

  const ws = XLSX.utils.json_to_sheet(exportData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Results');

  const detail = [];
  rows.forEach((r) => {
    normalizeStudentAnswers(r).forEach((it) => {
      detail.push({
        'Student ID': r.studentId,
        'Student Name': hideNames ? 'Hidden' : r.studentName,
        'Group': r.groupName,
        'Q #': it.number,
        'Lesson': it.label,
        'Question ID': it.id,
        'Student Answer': it.answered ? it.selected : 'No answer',
        'Correct Answer': it.correct,
        'Result': it.isCorrect ? 'Correct' : (it.answered ? 'Wrong' : 'Unanswered'),
        'Points': it.points,
        'Time (sec)': it.timeSpentSec === null || it.timeSpentSec === undefined ? '' : it.timeSpentSec
      });
    });
  });
  if (detail.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(detail), 'Answers_Detail');
  XLSX.writeFile(wb, `${config.examTitle.replace(/\s+/g, '_')}_Results.xlsx`);
  showToast('تم تصدير ملف Excel بنجاح ✓');
}

function exportResultsToPDF() {
  const rows = getSortedFilteredResults();
  if (!rows.length) {
    showToast('لا توجد بيانات لتصديرها إلى PDF');
    return;
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'landscape' });
  const hideNames = document.getElementById('privacyModeSelect').value === 'hide_names';

  doc.setFontSize(14);
  doc.text(`${config.brandName} - ${config.examTitle}`, 14, 15);

  const tableColumn = ['#', 'Student ID', 'Name', 'Group', 'Score', '%', 'Time (s)', 'Tab Switches', 'Status'];
  const tableRows = rows.map((r, idx) => [
    idx + 1,
    r.studentId,
    hideNames ? 'Hidden' : r.studentName,
    r.groupName,
    `${r.score}/${r.totalQuestions}`,
    `${r.percentage}%`,
    r.timeTakenSec,
    r.tabSwitches,
    r.status
  ]);

  doc.autoTable({ head: [tableColumn], body: tableRows, startY: 22, styles: { fontSize: 9 } });
  doc.save(`${config.examTitle.replace(/\s+/g, '_')}_Results.pdf`);
  showToast('تم تصدير ملف PDF بنجاح ✓');
}

let currentAnswersRi = -1;

function normalizeStudentAnswers(r) {
  const answers = r && r.answers && typeof r.answers === 'object' ? r.answers : {};
  let ids = Array.isArray(r.questionOrder) && r.questionOrder.length
    ? r.questionOrder.map(String)
    : Object.keys(answers).sort((a, b) => (answers[a].questionNumber || 0) - (answers[b].questionNumber || 0));
  Object.keys(answers).forEach((id) => { if (!ids.includes(id)) ids.push(id); });

  return ids.map((id, i) => {
    const a = answers[id] || null;
    const q = (config.questions || []).find((x) => String(x.id) === String(id)) || null;
    const answered = !!a && a.selected && a.selected !== 'NO_ANSWER';
    return {
      id,
      number: i + 1,
      q,
      answered,
      selected: a ? a.selected : null,
      correct: (a && a.correct) || (q && q.correct) || '',
      isCorrect: !!(a && a.isCorrect),
      points: a ? Number(a.points || 0) : 0,
      timeSpentSec: a && a.timeSpentSec !== undefined ? a.timeSpentSec : null,
      label: (a && a.sourceLabel) || (q && q.sourceLabel) || ''
    };
  });
}

function openStudentAnswers(ri) {
  const r = fetchedResults[ri];
  if (!r) return;
  currentAnswersRi = ri;
  const items = normalizeStudentAnswers(r);
  document.getElementById('saTitle').textContent = `${r.studentName} (${r.studentId}) — ${r.groupName}`;
  document.getElementById('saMeta').textContent = `الدرجة: ${r.score} / ${r.totalQuestions} (${r.percentage}%) • الوقت: ${r.timeTakenSec} ث • الهاتف: ${r.phone || '—'}`;

  const list = document.getElementById('saList');
  if (!items.length) {
    list.innerHTML = '<p style="color: var(--text-muted);">لا توجد إجابات مسجلة لهذا الطالب.</p>';
  } else {
    list.innerHTML = items.map((it) => {
      const img = it.q
        ? `<img src="${getSafeImageSrc(it.q, it.number - 1)}" alt="Q${it.number}" onclick="openZoomSrc(this.src)" />`
        : '<div class="warn-badge">السؤال غير موجود حالياً في البنك</div>';
      const verdict = it.isCorrect ? '<span class="badge-pass">صحيح ✓</span>'
        : (it.answered ? '<span class="badge-fail">خطأ ✕</span>' : '<span class="badge-unsent">لم يُجب</span>');
      return `
        <div class="q-bank-item sa-row">
          <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
            ${img}
            <div>
              <strong>سؤال ${it.number}</strong> <span class="badge-topic">${escapeXml(it.label)}</span>
              <div style="font-size:0.9rem; margin-top:4px;">
                إجابة الطالب: <strong>${it.answered ? escapeXml(it.selected) : '—'}</strong>
                | الصحيحة: <strong>${escapeXml(it.correct || '—')}</strong>
                ${it.timeSpentSec !== null ? `| الزمن: ${it.timeSpentSec} ث` : ''}
              </div>
            </div>
          </div>
          ${verdict}
        </div>`;
    }).join('');
  }
  document.getElementById('studentAnswersModal').classList.add('open');
}

function closeStudentAnswers() {
  document.getElementById('studentAnswersModal').classList.remove('open');
}

function buildStudentMessage(r) {
  const items = normalizeStudentAnswers(r);
  const lines = [];
  lines.push(`*${config.brandName}*`);
  lines.push(`الاختبار: ${r.examTitle || config.examTitle}`);
  lines.push(`الطالب: ${r.studentName} (${r.studentId})`);
  lines.push(`الدرجة: ${r.score} / ${r.totalQuestions} (${r.percentage}%)`);
  lines.push('');
  lines.push('*إجاباتك سؤال بسؤال:*');
  items.forEach((it) => {
    const mine = it.answered ? it.selected : 'لم تُجب';
    if (it.isCorrect) lines.push(`${it.number}) ${mine} [صحيح]`);
    else lines.push(`${it.number}) إجابتك: ${mine} [خطأ] — الصحيحة: ${it.correct || '—'}`);
  });
  return lines.join('\n');
}

function normalizePhoneForWa(raw) {
  let s = String(raw || '')
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 1776))
    .replace(/[^\d]/g, '');
  if (s.startsWith('00')) s = s.slice(2);
  else if (s.startsWith('0')) s = (config.waCountryCode || '20') + s.slice(1);
  return s.length >= 8 ? s : '';
}

function readSentMarks() {
  try { return JSON.parse(localStorage.getItem(SENT_KEY) || '{}'); } catch (e) { return {}; }
}
function sentKey(r) { return `${r.examCode || ''}|${r.examTitle || config.examTitle}|${r.studentId}`; }
function isSent(r) { return !!readSentMarks()[sentKey(r)]; }
function markSent(r) {
  const m = readSentMarks();
  m[sentKey(r)] = Date.now();
  try { localStorage.setItem(SENT_KEY, JSON.stringify(m)); } catch (e) {}
}
function resetSentMarks() {
  try { localStorage.removeItem(SENT_KEY); } catch (e) {}
  renderBulkList();
  showToast('تمت إعادة ضبط حالة الإرسال');
}

async function sendWhatsApp(ri, forceWaMe = false) {
  const r = fetchedResults[ri];
  if (!r) return;
  const who = (document.getElementById('owaWho') || {}).value || 'student';
  const phones = getRecipientPhones(r, who);
  if (!phones.length) {
    showToast(who === 'parent' ? 'رقم ولي الأمر مش موجود — استورد من Student Management الأول' : 'رقم هاتف الطالب غير صالح أو غير مسجل');
    return;
  }
  const text = buildStudentMessage(r);
  if (!forceWaMe && owaConfigured()) {
    try {
      for (const ph of phones) await owaCall('sendText', { to: `${ph}@c.us`, text });
      markSent(r);
      showToast(`تم الإرسال لـ ${r.studentName} عبر Open-WA ✓`);
    } catch (e) {
      showToast('Open-WA: ' + e.message + ' — هيتفتح واتساب العادي');
      window.open(`https://wa.me/${phones[0]}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      markSent(r);
    }
  } else {
    window.open(`https://wa.me/${phones[0]}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    markSent(r);
  }
  if (document.getElementById('bulkSendModal').classList.contains('open')) renderBulkList();
}

async function copyStudentMessage(ri) {
  const r = fetchedResults[ri];
  if (!r) return;
  try {
    await navigator.clipboard.writeText(buildStudentMessage(r));
    showToast('تم نسخ الرسالة ✓');
  } catch (e) {
    window.prompt('انسخ الرسالة:', buildStudentMessage(r));
  }
}

function openBulkSendModal() {
  if (!fetchedResults.length) {
    showToast('حدّث النتائج أولاً');
    return;
  }
  renderBulkList();
  document.getElementById('bulkSendModal').classList.add('open');
}

function closeBulkSendModal() {
  document.getElementById('bulkSendModal').classList.remove('open');
}

/* ---------------- Student Management App import (groups + phones) ---------------- */
const SMS_DIR_KEY = 'smart_exam_sms_directory_v1';
const SMS_STATE_KEYS = ['omar_physics_tracker_v2', 'omar_physics_tracker_v1'];

function readSmsDirectory() {
  try { return JSON.parse(localStorage.getItem(SMS_DIR_KEY) || 'null'); } catch (e) { return null; }
}

function updateSmsImportStatus() {
  if (typeof renderSmsBanner === 'function') renderSmsBanner();
  const el = document.getElementById('smsImportStatus');
  if (!el) return;
  const d = readSmsDirectory();
  el.textContent = d ? `آخر استيراد: ${new Date(d.importedAt).toLocaleString('ar-EG')} — ${d.groupCount} مجموعة، ${Object.keys(d.students || {}).length} طالب` : '';
}

function applySmsState(state, sourceLabel) {
  if (!state || !Array.isArray(state.groups) || !Array.isArray(state.students)) {
    showToast('الملف ده مش نسخة احتياطية من Student Management');
    return false;
  }
  const order = { '3rd': 0, '2nd': 1, '1st': 2 };
  const groups = state.groups
    .filter((g) => g && String(g.name || '').trim())
    .sort((a, b) => (order[a.grade] ?? 9) - (order[b.grade] ?? 9));
  if (!groups.length) { showToast('مفيش مجموعات في Student Management'); return false; }

  const names = [];
  const grades = {};
  groups.forEach((g) => {
    const n = String(g.name).trim();
    if (!names.includes(n)) names.push(n);
    if (g.grade) grades[n] = g.grade;
  });
  const groupNameById = Object.fromEntries(groups.map((g) => [g.id, String(g.name).trim()]));

  const students = {};
  state.students.forEach((st) => {
    const id = String(st.id || '').replace(/\s+/g, '').toUpperCase();
    if (!id) return;
    students[id] = {
      name: st.name || '',
      studentPhone: String(st.studentPhone || ''),
      parentPhone: String(st.parentPhone || ''),
      group: groupNameById[st.groupId] || ''
    };
  });

  config.groups = names;
  config.groupGrades = grades;
  saveConfig();
  try {
    localStorage.setItem(SMS_DIR_KEY, JSON.stringify({ importedAt: Date.now(), source: sourceLabel, groupCount: names.length, students }));
  } catch (e) {}
  const owaAdopted = adoptSmsOwaSettings(config, true);
  if (owaAdopted) saveConfig();

  if (isAdminAuthenticated) populateAdminInputs();
  populateStudentGroupDropdown();
  populateGroupFilter();
  updateSmsImportStatus();
  SoundFX.playSuccessChime();
  const n2 = names.filter((n) => grades[n] === '2nd').length;
  const n3 = names.filter((n) => grades[n] === '3rd').length;
  showToast(`تم استيراد ${names.length} مجموعة (تالتة: ${n3} • تانية: ${n2}) و ${Object.keys(students).length} طالب ✓ — احفظ الامتحان على الشيت عشان يوصل للطلاب`);
  return true;
}

function importFromStudentManagement() {
  for (const k of SMS_STATE_KEYS) {
    try {
      const raw = localStorage.getItem(k);
      if (raw) {
        const st = JSON.parse(raw);
        if (st && Array.isArray(st.groups) && st.groups.length) {
          applySmsState(st, 'browser');
          return;
        }
      }
    } catch (e) {}
  }
  showToast('اختار ملف الباك اب من Student Management (Omar_Physics_Backup_….json)');
  document.getElementById('smsBackupFile').click();
}

function importSmsBackupFile(event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try { applySmsState(JSON.parse(reader.result), file.name); }
    catch (e) { showToast('الملف مش JSON صالح'); }
  };
  reader.readAsText(file);
}

function smsLookup(studentId) {
  const d = readSmsDirectory();
  if (!d || !d.students) return null;
  return d.students[String(studentId || '').replace(/\s+/g, '').toUpperCase()] || null;
}

function getRecipientPhones(r, who) {
  const sms = smsLookup(r.studentId);
  const stu = normalizePhoneForWa(r.phone) || (sms ? normalizePhoneForWa(sms.studentPhone) : '');
  const par = sms ? normalizePhoneForWa(sms.parentPhone) : '';
  const list = who === 'parent' ? [par] : (who === 'both' ? [stu, par] : [stu]);
  return [...new Set(list.filter(Boolean))];
}

/* ---------------- Open-WA gateway (same REST API as Student Management) ---------------- */
const OWA = { id: null, stop: false, running: false };

function readOwaInputs() {
  const el = (id) => document.getElementById(id);
  if (!el('cfgOwaUrl')) return;
  config.owaUrl = el('cfgOwaUrl').value.trim() || DEFAULT_CONFIG.owaUrl;
  config.owaKey = el('cfgOwaKey').value.trim();
  config.owaMinDelay = Math.max(3, Number(el('cfgOwaMinDelay').value) || 8);
  config.owaMaxDelay = Math.max(config.owaMinDelay, Number(el('cfgOwaMaxDelay').value) || 18);
}

function owaBase() { return String(config.owaUrl || '').trim().replace(/\/+$/, ''); }
function owaConfigured() { return !!owaBase(); }

async function owaRequest(path, method, body) {
  const base = owaBase();
  if (!base) throw new Error('اكتب عنوان سيرفر Open-WA في الإعدادات');
  const headers = { 'Content-Type': 'application/json' };
  if (config.owaKey) headers['X-API-Key'] = config.owaKey;
  let res;
  try {
    res = await fetch(base + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch (e) {
    throw new Error('مش قادر أوصل للسيرفر (اتأكد إنه شغال وإن ملف .env فيه CORS_ORIGINS=*)');
  }
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch (_) {}
  if (res.status === 401 || res.status === 403) throw new Error('الـ API key غلط أو ناقص');
  if (!res.ok) {
    let msg = json && (json.message || json.error);
    if (Array.isArray(msg)) msg = msg.join(' - ');
    throw new Error(msg || `خطأ من السيرفر (${res.status})`);
  }
  return json;
}

async function owaReadySession(force) {
  if (OWA.id && !force) return OWA.id;
  const json = await owaRequest('/api/sessions', 'GET');
  const list = Array.isArray(json) ? json : ((json && (json.data || json.items || json.sessions)) || []);
  if (!list.length) throw new Error('السيرفر شغال بس مفيش جلسة واتساب — اعمل جلسة من الداشبورد واربطها بالموبايل');
  const ready = list.find((x) => x.status === 'ready');
  if (!ready) throw new Error(`الجلسة مش جاهزة (الحالة: ${(list[0] && list[0].status) || 'غير معروفة'})`);
  OWA.id = ready.id;
  OWA.phone = ready.phone || ready.name || '';
  return OWA.id;
}

async function owaCall(method, args) {
  if (method !== 'sendText') throw new Error('أمر غير مدعوم');
  const sid = await owaReadySession(false);
  try {
    return await owaRequest(`/api/sessions/${encodeURIComponent(sid)}/messages/send-text`, 'POST', { chatId: args.to, text: args.text });
  } catch (e) {
    OWA.id = null;
    throw e;
  }
}

async function owaTestConnection() {
  readOwaInputs();
  saveConfig();
  const el = document.getElementById('owaConnStatus');
  el.style.color = 'var(--text-muted)';
  el.textContent = 'جاري الاختبار...';
  try {
    await owaReadySession(true);
    el.style.color = '#059669';
    el.textContent = `متصل ✓ — الجلسة جاهزة${OWA.phone ? ' (' + OWA.phone + ')' : ''}`;
  } catch (e) {
    el.style.color = '#dc2626';
    el.textContent = e.message;
  }
}

function stopOwaBulk() { OWA.stop = true; }

async function owaWait(ms, logEl, prefix) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (OWA.stop) return;
    logEl.textContent = `${prefix} — الرسالة الجاية بعد ${Math.ceil((end - Date.now()) / 1000)} ث`;
    await new Promise((r) => setTimeout(r, 400));
  }
}

async function sendBulkViaOpenWA() {
  if (OWA.running) return;
  if (!owaConfigured()) {
    showToast('اضبط سيرفر Open-WA من تبويب الإعدادات الأول');
    return;
  }
  const who = document.getElementById('owaWho').value;
  const onlyUnsent = document.getElementById('bulkOnlyUnsent').checked;
  let targets = getSortedFilteredResults().filter((r) => getRecipientPhones(r, who).length);
  if (onlyUnsent) targets = targets.filter((r) => !isSent(r));
  if (!targets.length) {
    showToast('لا يوجد طلاب بأرقام صالحة للإرسال في القائمة الحالية');
    return;
  }
  if (!confirm(`هيتم إرسال النتائج عبر Open-WA لـ ${targets.length} طالب. نكمل؟`)) return;

  const btn = document.getElementById('btnSendOwaBulk');
  const stopBtn = document.getElementById('btnStopOwaBulk');
  const logEl = document.getElementById('owaProgressLog');
  OWA.running = true; OWA.stop = false;
  btn.disabled = true; stopBtn.style.display = '';
  logEl.style.display = 'block';
  logEl.textContent = 'جاري التأكد من جلسة واتساب...';

  try {
    await owaReadySession(true);
  } catch (e) {
    logEl.textContent = 'Open-WA: ' + e.message;
    OWA.running = false; btn.disabled = false; stopBtn.style.display = 'none';
    return;
  }

  let sentCount = 0, failCount = 0;
  const minD = Math.max(3, Number(config.owaMinDelay) || 8);
  const maxD = Math.max(minD, Number(config.owaMaxDelay) || 18);
  for (let i = 0; i < targets.length; i++) {
    if (OWA.stop) break;
    const r = targets[i];
    const phones = getRecipientPhones(r, who);
    const text = buildStudentMessage(r);
    logEl.textContent = `جاري الإرسال (${i + 1} / ${targets.length}) إلى ${r.studentName}...`;
    let ok = true;
    for (const ph of phones) {
      try { await owaCall('sendText', { to: `${ph}@c.us`, text }); }
      catch (e) { ok = false; logEl.textContent = `تعذر الإرسال لـ ${r.studentName}: ${e.message}`; }
    }
    if (ok) { sentCount++; markSent(r); } else failCount++;
    renderBulkList();
    if (i < targets.length - 1 && !OWA.stop) {
      const ms = (minD + Math.random() * (maxD - minD)) * 1000;
      await owaWait(ms, logEl, `تم ${sentCount} من ${targets.length}`);
    }
  }

  OWA.running = false;
  btn.disabled = false; stopBtn.style.display = 'none';
  logEl.textContent = `${OWA.stop ? 'اتوقف الإرسال' : 'اكتمل الإرسال الجماعي'}: تم إرسال ${sentCount}${failCount ? ` — تعذر ${failCount}` : ''} ✓`;
  if (sentCount) SoundFX.playSuccessChime();
  showToast(`تم إرسال ${sentCount} رسالة عبر Open-WA ✓`);
}

function renderBulkList() {
  const onlyUnsent = document.getElementById('bulkOnlyUnsent').checked;
  let rows = getSortedFilteredResults();
  if (onlyUnsent) rows = rows.filter((r) => !isSent(r));
  const box = document.getElementById('bulkList');
  if (!rows.length) {
    box.innerHTML = '<p style="color: var(--text-muted);">لا يوجد طلاب في القائمة.</p>';
    return;
  }
  box.innerHTML = rows.map((r) => {
    const ri = fetchedResults.indexOf(r);
    const who = (document.getElementById('owaWho') || {}).value || 'student';
    const phones = getRecipientPhones(r, who);
    const phoneOk = phones.length > 0;
    return `
      <div class="q-bank-item">
        <div>
          <strong>${escapeXml(r.studentName)}</strong> <span class="badge-topic">${escapeXml(r.studentId)}</span>
          <div style="font-size:0.84rem; color: var(--text-muted); margin-top:3px;">
            ${escapeXml(r.groupName)} • ${r.score}/${r.totalQuestions} (${r.percentage}%) • ${escapeXml(phones.join(' / ') || 'بدون رقم')}
          </div>
        </div>
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          ${isSent(r) ? '<span class="badge-sent">تم الإرسال ✓</span>' : '<span class="badge-unsent">لم يُرسل</span>'}
          <button class="btn btn-wa btn-sm" ${phoneOk ? '' : 'disabled'} onclick="sendWhatsApp(${ri})">إرسال</button>
          <button class="btn btn-outline btn-sm" onclick="openStudentAnswers(${ri})">عرض</button>
          <button class="btn btn-outline btn-sm" onclick="printReports([fetchedResults[${ri}]])">PDF</button>
        </div>
      </div>`;
  }).join('');
}

function openNextUnsent() {
  const who = (document.getElementById('owaWho') || {}).value || 'student';
  const next = getSortedFilteredResults().find((r) => !isSent(r) && getRecipientPhones(r, who).length);
  if (!next) {
    showToast('تم الإرسال لجميع الطلاب في القائمة ✓');
    return;
  }
  sendWhatsApp(fetchedResults.indexOf(next), true);
}

/* ---------------- Paper Exam Models (printable versions + answer keys) ---------------- */
const PAPER_KEY = 'smart_exam_paper_models_v1';

function paperStoreKey() { return `${config.examCode || 'MAIN'}|${config.examTitle || ''}`; }

function readPaperModels() {
  try {
    const all = JSON.parse(localStorage.getItem(PAPER_KEY) || '{}');
    return all[paperStoreKey()] || null;
  } catch (e) { return null; }
}

function writePaperModels(data) {
  try {
    const all = JSON.parse(localStorage.getItem(PAPER_KEY) || '{}');
    all[paperStoreKey()] = data;
    localStorage.setItem(PAPER_KEY, JSON.stringify(all));
  } catch (e) {}
}

function paperModelLabel(i) { return String(i + 1); }

function generatePaperModels() {
  const count = Math.max(1, Math.min(26, Number(document.getElementById('paperModelCount').value || 5)));
  if (!(config.questions || []).length) {
    showToast('لا توجد أسئلة في بنك الأسئلة');
    return;
  }
  const existing = readPaperModels();
  if (existing && existing.models && existing.models.length && !confirm('هيتم توليد نماذج جديدة بدل النماذج الحالية. متأكد؟')) return;

  const models = [];
  const seen = new Set();
  for (let i = 0; i < count; i++) {
    let ids = [];
    // try a few times so no two models come out in the exact same order
    for (let t = 0; t < 8; t++) {
      ids = buildDistributedExamQuestions().map((q) => String(q.id));
      if (!seen.has(ids.join(','))) break;
    }
    seen.add(ids.join(','));
    models.push({ label: paperModelLabel(i), ids });
  }
  writePaperModels({ createdAt: Date.now(), models });
  renderPaperModels();
  SoundFX.playSuccessChime();
  showToast(`تم توليد ${count} نماذج ✓`);
}

function resolvePaperModel(m) {
  const byId = new Map((config.questions || []).map((q) => [String(q.id), q]));
  return m.ids.map((id) => byId.get(id)).filter(Boolean);
}

function renderPaperModels() {
  const box = document.getElementById('paperModelsList');
  if (!box) return;
  const data = readPaperModels();
  if (!data || !data.models || !data.models.length) {
    box.innerHTML = '<p style="color: var(--text-muted); font-size: 0.85rem;">لسه مفيش نماذج. حدد العدد واضغط "توليد النماذج".</p>';
    return;
  }
  const when = new Date(data.createdAt).toLocaleString('ar-EG');
  box.innerHTML = `
    <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-bottom:8px; font-size:0.82rem; color: var(--text-muted);">
      <span>آخر توليد: ${escapeXml(when)}</span>
      <button class="btn btn-outline btn-sm" onclick="printAllPaperKeys()">كل مفاتيح الإجابة في صفحة واحدة</button>
    </div>` + data.models.map((m, i) => {
    const qs = resolvePaperModel(m);
    const missing = m.ids.length - qs.length;
    return `
      <div class="q-bank-item">
        <div>
          <strong>نموذج ${escapeXml(m.label)}</strong>
          <span class="badge-topic">${qs.length} سؤال</span>
          ${missing ? `<span style="color: var(--danger, #dc2626); font-size: 0.8rem; font-weight: 700;"> — ${missing} سؤال اتمسح من البنك</span>` : ''}
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" onclick="printPaperModel(${i}, 'questions')">PDF الأسئلة</button>
          <button class="btn btn-success btn-sm" onclick="printPaperModel(${i}, 'key')">PDF الإجابات</button>
          <button class="btn btn-outline btn-sm" onclick="printPaperModel(${i}, 'both')">الأسئلة + الإجابات</button>
        </div>
      </div>`;
  }).join('');
}

function paperDocShell(title, body, twoCols) {
  const logo = new URL('LOGO_NAME.png', location.href).href;
  return `<!DOCTYPE html>
<html lang="en" dir="ltr"><head><meta charset="UTF-8"><title>${escapeXml(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">
<style>
  @page { size: A4; margin: 8mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font-family: 'Cairo', Arial, sans-serif; color: #0f172a; font-size: 11px; line-height: 1.3; direction: ltr; font-variant-numeric: lining-nums; }
  .sheet-head { display: grid; grid-template-columns: 1fr auto; gap: 6px 14px; align-items: center; padding: 6px 10px;
    border: 2px solid transparent; border-radius: 14px;
    background: linear-gradient(#fff, #fff) padding-box, linear-gradient(90deg, #4f46e5, #ec4899) border-box; margin-bottom: 3.5mm; }
  .fields { display: grid; grid-template-columns: auto 1fr auto 1fr; gap: 5px 8px; align-items: center; }
  .lbl { background: #4f6ef7; color: #fff; font-weight: 900; border-radius: 7px; padding: 1px 9px; font-size: 11.5px; white-space: nowrap; }
  .fill { height: 22px; border: 1.5px solid #8aa2ff; border-radius: 7px; background: #eef1f6; min-width: 34mm; }
  .head-side { display: flex; align-items: center; gap: 10px; }
  .head-side img { height: 38px; }
  .title-block { text-align: right; }
  .title-block .t { font-weight: 900; font-size: 15px; color: #4338ca; }
  .title-block .s { font-size: 10.5px; color: #475569; }
  .model-pill { display: inline-block; background: #111827; color: #fff; font-weight: 900; border-radius: 8px; padding: 1px 10px; font-size: 12px; margin-top: 2px; }
  .qs { ${twoCols ? 'column-count: 2; column-gap: 4mm;' : ''} }
  .q { break-inside: avoid; page-break-inside: avoid; display: flex; gap: 6px; align-items: center; margin: 0 0 2.6mm;
    padding: 4px 8px 4px 5px; border: 1.6px solid transparent; border-radius: 12px;
    background: linear-gradient(#fff, #fff) padding-box, linear-gradient(90deg, #4f6ef7, #ec4899) border-box; }
  .q .n { flex: 0 0 auto; min-width: 22px; height: 22px; padding: 0 4px; border-radius: 6px; background: #111; color: #fff;
    font-weight: 900; font-size: 12.5px; display: flex; align-items: center; justify-content: center; }
  .q img { display: block; max-width: 100%; height: auto; flex: 1; min-width: 0; }
  .doc { page-break-after: always; }
  .doc:last-child { page-break-after: auto; }
  .key { display: grid; grid-template-columns: repeat(10, 1fr); gap: 3px; margin-top: 3px; }
  .key div { font-size: 12.5px; padding: 3px 5px; border-radius: 6px; background: #f1f5f9; }
  .key b { font-weight: 900; color: #4338ca; }
  .kt { font-size: 13px; font-weight: 900; margin: 8px 0 2px; }
</style></head><body>${body}
<script>
  window.addEventListener('load', function () {
    var imgs = Array.prototype.slice.call(document.images);
    Promise.all(imgs.map(function (im) { return im.complete ? 0 : new Promise(function (r) { im.onload = im.onerror = r; }); }))
      .then(function () { setTimeout(function () { window.print(); }, 250); });
  });
<\/script>
</body></html>`;
}

function paperHeaderHtml(m, n, isKey) {
  const logo = new URL('LOGO_NAME.png', location.href).href;
  const fields = isKey ? '' : `
      <div class="fields">
        <span class="lbl">Name:</span><span class="fill"></span>
        <span class="lbl">ID Code:</span><span class="fill"></span>
        <span class="lbl">Group:</span><span class="fill"></span>
        <span class="lbl">Score:</span><span class="fill" style="min-width: 20mm;"></span>
      </div>`;
  return `
    <div class="sheet-head">
      ${fields || `<div><span class="lbl">Answer Key</span></div>`}
      <div class="head-side">
        <div class="title-block">
          <div class="t">${escapeXml(config.examTitle)}</div>
          <div class="s">${n} Questions</div>
          <span class="model-pill">Model ${escapeXml(m.label)}</span>
        </div>
        <img src="${logo}" alt="" onerror="this.style.display='none'" />
      </div>
    </div>`;
}

function paperQuestionsHtml(m, qs) {
  const items = qs.map((q, i) => `<div class="q"><span class="n">${i + 1}</span><img src="${getSafeImageSrc(q, i)}" alt="" /></div>`).join('');
  return `
    <section class="doc">
      ${paperHeaderHtml(m, qs.length, false)}
      <div class="qs">${items}</div>
    </section>`;
}

function paperKeyGrid(qs) {
  return `<div class="key">${qs.map((q, i) => `<div>${i + 1}. <b>${escapeXml(q.correct || '-')}</b></div>`).join('')}</div>`;
}

function paperKeyHtml(m, qs) {
  return `
    <section class="doc">
      ${paperHeaderHtml(m, qs.length, true)}
      ${paperKeyGrid(qs)}
    </section>`;
}

function openPrintWindow(html) {
  const w = window.open('', '_blank');
  if (!w) {
    showToast('المتصفح منع النافذة المنبثقة — اسمح بها ثم أعد المحاولة');
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
}

function printPaperModel(i, mode) {
  const data = readPaperModels();
  const m = data && data.models && data.models[i];
  if (!m) { showToast('النموذج غير موجود — ولّد النماذج من جديد'); return; }
  const qs = resolvePaperModel(m);
  if (!qs.length) { showToast('أسئلة النموذج مش موجودة في البنك'); return; }
  const twoCols = document.getElementById('paperTwoCols').checked;
  let body = '';
  if (mode === 'questions' || mode === 'both') body += paperQuestionsHtml(m, qs);
  if (mode === 'key' || mode === 'both') body += paperKeyHtml(m, qs);
  const suffix = mode === 'key' ? 'Answer Key' : (mode === 'both' ? 'Questions + Key' : 'Questions');
  openPrintWindow(paperDocShell(`${config.examTitle} - Model ${m.label} - ${suffix}`, body, twoCols));
}

function printAllPaperKeys() {
  const data = readPaperModels();
  if (!data || !data.models || !data.models.length) { showToast('ولّد النماذج الأول'); return; }
  const body = `<section class="doc">
    ${paperHeaderHtml({ label: 'All' }, Math.max(...data.models.map((m) => m.ids.length)), true)}
    ${data.models.map((m) => `<div class="kt">Model ${escapeXml(m.label)}</div>${paperKeyGrid(resolvePaperModel(m))}`).join('')}
  </section>`;
  openPrintWindow(paperDocShell(`${config.examTitle} - Answer Keys`, body, false));
}

function printReports(list) {
  const results = (list || []).filter(Boolean);
  if (!results.length) {
    showToast('لا توجد نتائج لطباعتها');
    return;
  }
  const w = window.open('', '_blank');
  if (!w) {
    showToast('المتصفح منع النافذة المنبثقة — اسمح بها ثم أعد المحاولة');
    return;
  }

  const sections = results.map((r) => {
    const items = normalizeStudentAnswers(r);
    const qs = items.map((it) => {
      const cls = it.isCorrect ? 'ok' : (it.answered ? 'bad' : 'na');
      const verdict = it.isCorrect ? 'صحيح ✓' : (it.answered ? 'خطأ ✕' : 'لم يُجب');
      const img = it.q ? `<img src="${getSafeImageSrc(it.q, it.number - 1)}" />` : '<div class="miss">صورة السؤال غير متاحة</div>';
      return `
        <div class="q ${cls}">
          <div class="qh"><span>سؤال ${it.number}${it.label ? ' — ' + escapeXml(it.label) : ''}</span><span class="st">${verdict}</span></div>
          ${img}
          <div class="ans">إجابتك: <b>${it.answered ? escapeXml(it.selected) : '—'}</b> &nbsp;|&nbsp; الإجابة الصحيحة: <b>${escapeXml(it.correct || '—')}</b></div>
        </div>`;
    }).join('');
    return `
      <section class="stu">
        <header>
          <h1>${escapeXml(config.brandName)}</h1>
          <h2>${escapeXml(r.examTitle || config.examTitle)}</h2>
          <div class="meta">الطالب: <b>${escapeXml(r.studentName)}</b> &nbsp;|&nbsp; الكود: <b>${escapeXml(r.studentId)}</b> &nbsp;|&nbsp; المجموعة: <b>${escapeXml(r.groupName)}</b> &nbsp;|&nbsp; الدرجة: <b>${r.score} / ${r.totalQuestions} (${r.percentage}%)</b></div>
        </header>
        ${qs || '<p>لا توجد إجابات مسجلة.</p>'}
      </section>`;
  }).join('');

  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>تقرير الطلاب</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">
<style>
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Cairo', Tahoma, Arial, sans-serif; color: #0f172a; margin: 0; }
  .stu { page-break-after: always; }
  .stu:last-child { page-break-after: auto; }
  header { border-bottom: 3px solid #2563eb; margin-bottom: 12px; padding-bottom: 8px; }
  h1 { font-size: 20px; margin: 0; } h2 { font-size: 15px; margin: 2px 0 6px; color: #475569; }
  .meta { font-size: 13px; }
  .q { border: 1px solid #cbd5e1; border-radius: 10px; padding: 8px 10px; margin-bottom: 10px; break-inside: avoid; }
  .q.ok { border-color: #059669; } .q.bad { border-color: #dc2626; } .q.na { border-color: #94a3b8; }
  .qh { display: flex; justify-content: space-between; font-weight: 700; font-size: 13px; margin-bottom: 6px; }
  .q.ok .st { color: #059669; } .q.bad .st { color: #dc2626; } .q.na .st { color: #64748b; }
  img { display: block; max-width: 100%; max-height: 240px; object-fit: contain; margin: 0 auto 6px; }
  .ans { font-size: 13px; } .miss { color: #b45309; font-size: 12px; margin-bottom: 6px; }
</style></head><body>${sections}
<script>window.addEventListener('load', function () { setTimeout(function () { window.print(); }, 300); });<\/script>
</body></html>`;

  w.document.open();
  w.document.write(html);
  w.document.close();
}

// Start after every script (extras, omr, pwa) has loaded.
window.addEventListener('DOMContentLoaded', initApp);
