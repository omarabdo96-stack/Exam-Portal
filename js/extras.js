/* =========================================================================
 * Extras: student verification (4), watermark (6), cheat report (8),
 * reliable result sending (10), student review after announcement (14).
 * Loaded after app.js — uses its globals (config, session, showToast, ...).
 * ========================================================================= */

/* ---------------- (4) Student roster verification ---------------- */
function normalizeArName(s) {
  return String(s || '')
    .replace(/[ً-ْـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function firstNameToken(s) {
  return normalizeArName(s).split(' ')[0] || '';
}

// Compact roster shipped with the exam: { T173: { g: 'group name', n: 'first name (normalized)' } }
function buildRosterFromDirectory() {
  const d = typeof readSmsDirectory === 'function' ? readSmsDirectory() : null;
  if (!d || !d.students) return null;
  const roster = {};
  Object.keys(d.students).forEach((id) => {
    const st = d.students[id] || {};
    roster[id] = { g: st.group || '', n: firstNameToken(st.name) };
  });
  return roster;
}

function getActiveRoster() {
  if (config.studentRoster && Object.keys(config.studentRoster).length) return config.studentRoster;
  return buildRosterFromDirectory();
}

// Returns an error message, or '' when the student is allowed in.
function verifyStudentAgainstRoster(name, id, group) {
  if (!config.verifyStudents) return '';
  const roster = getActiveRoster();
  if (!roster || !Object.keys(roster).length) return '';
  const entry = roster[String(id || '').toUpperCase()];
  if (!entry) return 'الكود ده مش مسجل عند المستر. اتأكد من الكود أو كلم المستر.';
  if (entry.g && Array.isArray(config.groups) && config.groups.includes(entry.g) && entry.g !== group) {
    return `الكود ده مسجل في مجموعة تانية (${entry.g}). اختار مجموعتك الصح.`;
  }
  if (entry.n) {
    const typed = normalizeArName(name);
    const typedFirst = typed.split(' ')[0] || '';
    if (typedFirst !== entry.n && !typed.split(' ').includes(entry.n)) {
      return 'الاسم مش مطابق للكود ده. اكتب اسمك زي ما هو مسجل عند المستر.';
    }
  }
  return '';
}

/* ---------------- (6) Watermark on the question image ---------------- */
function buildWatermarkDataUrl(text) {
  const t = escapeXml(text);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="140" viewBox="0 0 260 140">
    <text x="130" y="75" text-anchor="middle" font-family="Cairo, Tahoma, Arial, sans-serif" font-size="15" font-weight="700"
      fill="#0f172a" fill-opacity="0.13" transform="rotate(-24 130 70)">${t}</text></svg>`;
  return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;
}

function applyQuestionWatermark() {
  if (!session || !session.student) return;
  const text = `${session.student.name} • ${session.student.id}`;
  const bg = buildWatermarkDataUrl(text);
  [
    document.querySelector('#questionCard .q-image-frame'),
    document.getElementById('zoomViewport')
  ].forEach((host) => {
    if (!host) return;
    let wm = host.querySelector(':scope > .wm-overlay');
    if (!wm) {
      wm = document.createElement('div');
      wm.className = 'wm-overlay';
      host.appendChild(wm);
    }
    wm.style.backgroundImage = bg;
  });
}

function clearQuestionWatermark() {
  document.querySelectorAll('.wm-overlay').forEach((el) => el.remove());
}

/* ---------------- (8) Cheat report ---------------- */
function median(arr) {
  const a = arr.filter((x) => Number.isFinite(x)).sort((x, y) => x - y);
  if (!a.length) return 0;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

let cheatCache = { key: '', map: new Map() };

function computeCheatFlags(results) {
  const key = results.map((r) => `${r.studentId}|${r.score}|${r.timeTakenSec}`).join(',');
  if (cheatCache.key === key) return cheatCache.map;

  const map = new Map();
  const allPerQ = [];
  results.forEach((r) => normalizeStudentAnswers(r).forEach((it) => {
    if (it.answered && it.timeSpentSec !== null) allPerQ.push(Number(it.timeSpentSec));
  }));
  const medQ = median(allPerQ);
  const fastQ = Math.max(3, Math.round(medQ * 0.25));
  const medTotal = median(results.map((r) => Number(r.timeTakenSec || 0)).filter((x) => x > 0));

  results.forEach((r) => {
    const reasons = [];
    let points = 0;
    const tabs = Number(r.tabSwitches || 0);
    if (String(r.status || '').toLowerCase().includes('cheating')) { reasons.push('اتقفل تلقائياً بسبب الخروج من الصفحة'); points += 3; }
    else if (tabs > 0) { reasons.push(`خرج من الصفحة ${tabs} مرة`); points += tabs >= 2 ? 2 : 1; }

    const items = normalizeStudentAnswers(r);
    const answered = items.filter((it) => it.answered && it.timeSpentSec !== null);
    const fast = answered.filter((it) => Number(it.timeSpentSec) < fastQ);
    const fastCorrect = fast.filter((it) => it.isCorrect);
    if (answered.length >= 3 && fast.length / answered.length >= 0.3) {
      reasons.push(`حل ${fast.length} سؤال في أقل من ${fastQ} ث (منهم ${fastCorrect.length} صح)`);
      points += fastCorrect.length / Math.max(1, fast.length) >= 0.7 ? 2 : 1;
    }
    const total = Number(r.timeTakenSec || 0);
    if (medTotal > 0 && total > 0 && total < medTotal * 0.35 && Number(r.percentage || 0) >= 80) {
      reasons.push(`خلّص في ${total} ث بس (متوسط الفصل ${Math.round(medTotal)} ث) بدرجة ${r.percentage}%`);
      points += 2;
    }
    map.set(r, { reasons, points, wrongMap: new Map(items.filter((it) => it.answered && !it.isCorrect).map((it) => [String(it.id), it.selected])) });
  });

  // Identical wrong answers between two students of the same exam
  const arr = results.slice();
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      const a = map.get(arr[i]);
      const b = map.get(arr[j]);
      if (a.wrongMap.size < 3 || b.wrongMap.size < 3) continue;
      let same = 0;
      a.wrongMap.forEach((sel, qid) => { if (b.wrongMap.get(qid) === sel) same++; });
      const ratio = same / Math.min(a.wrongMap.size, b.wrongMap.size);
      if (same >= 3 && ratio >= 0.6) {
        a.reasons.push(`${same} إجابات غلط متطابقة مع ${arr[j].studentName} (${arr[j].studentId})`);
        b.reasons.push(`${same} إجابات غلط متطابقة مع ${arr[i].studentName} (${arr[i].studentId})`);
        a.points += 2; b.points += 2;
      }
    }
  }
  map.forEach((v) => { v.level = v.points >= 3 ? 'high' : (v.points >= 1 ? 'mid' : 'none'); });
  cheatCache = { key, map };
  return map;
}

function cheatBadgeHtml(r) {
  const f = computeCheatFlags(fetchedResults).get(r);
  if (!f || f.level === 'none') return '<span style="color: var(--text-muted); font-size: 0.78rem;">—</span>';
  const cls = f.level === 'high' ? 'cheat-badge high' : 'cheat-badge mid';
  const label = f.level === 'high' ? 'مشتبه قوي' : 'ملاحظة';
  return `<span class="${cls}" title="${escapeXml(f.reasons.join(' • '))}">${label}</span>`;
}

function printCheatReport() {
  if (!fetchedResults.length) { showToast('حدّث النتائج أولاً'); return; }
  const flags = computeCheatFlags(fetchedResults);
  const rows = getSortedFilteredResults()
    .map((r) => ({ r, f: flags.get(r) }))
    .filter((x) => x.f && x.f.level !== 'none')
    .sort((a, b) => b.f.points - a.f.points);
  const body = rows.length ? rows.map(({ r, f }) => `
      <tr class="${f.level}">
        <td>${escapeXml(r.studentId)}</td><td>${escapeXml(r.studentName)}</td><td>${escapeXml(r.groupName || '')}</td>
        <td>${r.score}/${r.totalQuestions} (${r.percentage}%)</td><td>${r.timeTakenSec} ث</td><td>${Number(r.tabSwitches || 0)}</td>
        <td>${f.level === 'high' ? 'مشتبه قوي' : 'ملاحظة'}</td><td>${f.reasons.map(escapeXml).join('<br>')}</td>
      </tr>`).join('') : '<tr><td colspan="8">مفيش مؤشرات غش في النتائج الحالية ✓</td></tr>';
  const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>تقرير الغش - ${escapeXml(config.examTitle)}</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">
<style>@page{size:A4 landscape;margin:8mm}body{font-family:Cairo,Tahoma,Arial,sans-serif;font-size:12px;margin:0}
h1{font-size:16px;margin:0 0 6px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:4px 6px;text-align:right;vertical-align:top}
th{background:#f1f5f9}tr.high td{background:#fee2e2}tr.mid td{background:#fef9c3}</style></head><body>
<h1>تقرير مؤشرات الغش — ${escapeXml(config.examTitle)}</h1>
<table><thead><tr><th>الكود</th><th>الاسم</th><th>المجموعة</th><th>الدرجة</th><th>الوقت</th><th>خروج الصفحة</th><th>المستوى</th><th>الأسباب</th></tr></thead><tbody>${body}</tbody></table>
<script>window.addEventListener('load',function(){setTimeout(function(){window.print()},300)});<\/script></body></html>`;
  const w = window.open('', '_blank');
  if (!w) { showToast('المتصفح منع النافذة المنبثقة — اسمح بها ثم أعد المحاولة'); return; }
  w.document.open(); w.document.write(html); w.document.close();
}

/* ---------------- (10) Reliable sending to the sheet (outbox + retry) ---------------- */
const OUTBOX_KEY = 'smart_exam_outbox_v1';
let outboxFlushing = false;
let outboxTimer = null;

function readOutbox() {
  try { return JSON.parse(localStorage.getItem(OUTBOX_KEY) || '[]'); } catch (e) { return []; }
}
function writeOutbox(list) {
  try { localStorage.setItem(OUTBOX_KEY, JSON.stringify(list)); } catch (e) {}
}

function queueSheetPost(body) {
  const url = config.scriptUrl;
  if (!url) return Promise.resolve(false);
  const list = readOutbox();
  list.push({ id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, url, body, tries: 0, final: body.action === 'submitExam' });
  writeOutbox(list);
  updateSyncStatusUI();
  return flushOutbox();
}

async function flushOutbox() {
  if (outboxFlushing) return readOutbox().length === 0;
  outboxFlushing = true;
  clearTimeout(outboxTimer);
  try {
    while (true) {
      const list = readOutbox();
      if (!list.length) break;
      const item = list[0];
      try {
        const useCors = (item.tries || 0) < 2;
        const res = await fetch(item.url, {
          method: 'POST',
          mode: useCors ? 'cors' : 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(item.body)
        });
        let data = null;
        if (useCors) { try { data = await res.json(); } catch (_) { data = null; } }
        writeOutbox(readOutbox().filter((x) => x.id !== item.id));
        if (item.final) onFinalSubmitResponse(item, data);
      } catch (e) {
        const now = readOutbox();
        const it = now.find((x) => x.id === item.id);
        if (it) { it.tries = (it.tries || 0) + 1; writeOutbox(now); }
        break;
      }
    }
  } finally {
    outboxFlushing = false;
  }
  const pending = readOutbox();
  updateSyncStatusUI();
  if (pending.length) {
    const tries = pending[0].tries || 1;
    outboxTimer = setTimeout(flushOutbox, Math.min(30000, 4000 * tries));
  }
  return pending.length === 0;
}

function updateSyncStatusUI() {
  const pending = readOutbox();
  const hasFinal = pending.some((x) => x.final);
  let bar = document.getElementById('syncStatusBar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'syncStatusBar';
    bar.className = 'sync-status-bar';
    document.body.appendChild(bar);
  }
  if (hasFinal) {
    bar.textContent = 'إجاباتك لسه ما اتبعتتش للمستر (النت ضعيف أو مقطوع). بنحاول تاني تلقائياً — ما تقفلش الصفحة.';
    bar.style.display = 'block';
  } else {
    bar.style.display = 'none';
  }
  const msg = document.getElementById('resultStatusMsg');
  if (msg && session && session.isFinished && msg.dataset.cheat !== '1') {
    msg.textContent = hasFinal
      ? 'جاري إرسال إجاباتك... لو النت مقطوع هتتبعت أول ما يرجع، سيب الصفحة مفتوحة.'
      : 'تم إرسال وتسجيل إجاباتك ودرجتك بنجاح ✓';
    msg.style.color = hasFinal ? '#b45309' : '';
  }
}

window.addEventListener('online', () => { flushOutbox(); });
window.addEventListener('beforeunload', (e) => {
  if (readOutbox().some((x) => x.final)) { e.preventDefault(); e.returnValue = ''; }
});

/* ---------------- (14) Student review after the teacher announces results ---------------- */
async function publishExamQuiet() {
  if (!config.scriptUrl || !config.examCode) return false;
  try {
    await fetch(config.scriptUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'saveExam', token: getAdminToken(), examCode: config.examCode, exam: buildFullExamPayload(config.examCode) })
    });
    return true;
  } catch (e) { return false; }
}

function renderAnnounceToggle() {
  const btn = document.getElementById('btnAnnounceResults');
  if (!btn) return;
  btn.textContent = config.resultsAnnounced ? 'إلغاء إعلان النتائج للطلاب' : 'إعلان النتائج للطلاب (مراجعة الإجابات)';
  btn.className = config.resultsAnnounced ? 'btn btn-outline btn-sm' : 'btn btn-primary btn-sm';
}

async function toggleAnnounceResults() {
  if (!config.examCode) { showToast('احفظ الامتحان بكود الأول من تبويب الامتحانات'); return; }
  const next = !config.resultsAnnounced;
  if (next && !confirm('الطلاب هيقدروا يدخلوا بكودهم ويشوفوا كل سؤال وإجابتهم والإجابة الصحيحة. نكمل؟')) return;
  config.resultsAnnounced = next;
  saveConfig();
  renderAnnounceToggle();
  const ok = await publishExamQuiet();
  showToast(ok ? (next ? 'تم إعلان النتائج ✓ الطلاب يقدروا يراجعوا دلوقتي' : 'تم إلغاء الإعلان ✓') : 'اتحفظ على الجهاز بس — تعذر النشر على الشيت');
}

function openStudentReviewModal() {
  const codeInput = document.getElementById('studentExamCodeInput');
  document.getElementById('srCode').value = (codeInput && codeInput.value) || '';
  document.getElementById('srResult').innerHTML = '';
  document.getElementById('studentReviewModal').classList.add('open');
}
function closeStudentReviewModal() {
  document.getElementById('studentReviewModal').classList.remove('open');
}

function last4(p) {
  return String(p || '').replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632)).replace(/\D/g, '').slice(-4);
}

async function loadStudentReview() {
  const code = document.getElementById('srCode').value.trim().toUpperCase();
  const sid = document.getElementById('srId').value.trim().toUpperCase().replace(/\s+/g, '');
  const check = document.getElementById('srCheck').value.trim();
  const box = document.getElementById('srResult');
  if (!code || !sid || !check) { showToast('اكتب كود الامتحان وكودك وآخر 4 أرقام من موبايلك (أو اسمك الأول)'); return; }
  if (!config.scriptUrl) { showToast('المنصة مش متوصلة بقاعدة البيانات'); return; }
  box.innerHTML = '<p style="color: var(--text-muted);">جاري التحميل...</p>';
  try {
    const exRes = await fetch(`${config.scriptUrl}?action=getExam&code=${encodeURIComponent(code)}`);
    const exData = await exRes.json();
    if (!exData.success || !exData.exam) { box.innerHTML = '<p>كود الامتحان غير صحيح.</p>'; return; }
    const exam = exData.exam;
    if (!exam.resultsAnnounced) { box.innerHTML = '<p style="font-weight:700;">المستر لسه ما أعلنش النتيجة. جرّب تاني بعدين.</p>'; return; }
    const myRes = await fetch(`${config.scriptUrl}?action=getMyResult&code=${encodeURIComponent(code)}&studentId=${encodeURIComponent(sid)}&check=${encodeURIComponent(check)}`);
    const myData = await myRes.json();
    if (!myData.success || !myData.result) { box.innerHTML = `<p style="font-weight:700;">${escapeXml(myData.error || 'مفيش نتيجة.')}</p>`; return; }
    const r = myData.result;

    const qById = new Map((exam.questions || []).map((q) => [String(q.id), q]));
    const answers = r.answers && typeof r.answers === 'object' ? r.answers : {};
    let ids = Array.isArray(r.questionOrder) && r.questionOrder.length ? r.questionOrder.map(String)
      : Object.keys(answers).sort((a, b) => (answers[a].questionNumber || 0) - (answers[b].questionNumber || 0));
    const items = ids.map((id, i) => {
      const a = answers[id] || {};
      const q = qById.get(id);
      const sel = a.selected && a.selected !== 'NO_ANSWER' ? a.selected : '—';
      const correct = a.correct || (q && q.correct) || '—';
      const ok = !!a.isCorrect;
      const img = q ? `<img src="${getSafeImageSrc(q, i)}" alt="" style="width:100%; max-height:none; height:auto; cursor:zoom-in;" onclick="openZoomSrc(this.src)" />` : '';
      return `<div class="sr-item ${ok ? 'ok' : 'bad'}">
        <div class="sr-head"><strong>سؤال ${i + 1}</strong><span>${ok ? 'صح ✓' : 'غلط ✕'}</span></div>
        ${img}
        <div class="sr-ans">إجابتك: <b>${escapeXml(sel)}</b> &nbsp;|&nbsp; الإجابة الصحيحة: <b>${escapeXml(correct)}</b></div>
      </div>`;
    }).join('');
    box.innerHTML = `
      <div class="meta-strip" style="margin-bottom: 12px;">
        <div class="meta-box"><div class="label">الطالب</div><div class="val">${escapeXml(r.studentName)} (${escapeXml(r.studentId)})</div></div>
        <div class="meta-box"><div class="label">الدرجة</div><div class="val">${r.score} / ${r.totalQuestions}</div></div>
        <div class="meta-box"><div class="label">النسبة</div><div class="val">${r.percentage}%</div></div>
      </div>${items || '<p>مفيش إجابات مسجلة.</p>'}`;
  } catch (e) {
    box.innerHTML = '<p>تعذر الاتصال. اتأكد من النت وجرّب تاني.</p>';
  }
}


/* ---------------- (2) Teacher login token ---------------- */
const ADMIN_TOKEN_KEY = 'smart_exam_admin_token_v1';
function getAdminToken() {
  try { return localStorage.getItem(ADMIN_TOKEN_KEY) || ''; } catch (e) { return ''; }
}
function setAdminToken(t) {
  try { localStorage.setItem(ADMIN_TOKEN_KEY, t); } catch (e) {}
}
function clearAdminToken() {
  try { localStorage.removeItem(ADMIN_TOKEN_KEY); } catch (e) {}
}
function hasValidAdminToken() {
  const t = getAdminToken();
  const exp = Number(String(t).split('.')[0]);
  return !!t && exp > Date.now() + 60000;
}
function adminTokenParam() {
  const t = getAdminToken();
  return t ? `&token=${encodeURIComponent(t)}` : '';
}
function handleAuthError(data) {
  if (!data || !data.authError) return false;
  clearAdminToken();
  isAdminAuthenticated = false;
  showToast(data.error || 'ادخل لوحة المعلم تاني');
  switchScreen('welcomeScreen');
  openAdminGate();
  return true;
}

/* ---------------- (3) One attempt per student ---------------- */
async function checkPreviousAttempt(studentId) {
  if (!config.scriptUrl || !config.examCode) return '';
  try {
    const url = `${config.scriptUrl}?action=checkAttempt&code=${encodeURIComponent(config.examCode)}&studentId=${encodeURIComponent(studentId)}&examTitle=${encodeURIComponent(config.examTitle || '')}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data && data.success && data.taken) {
      return 'إنت امتحنت الامتحان ده قبل كده. لو حصلت مشكلة كلّم المستر يسمحلك تعيد.';
    }
  } catch (e) {
    // offline or old backend: the server still blocks a second submission
  }
  return '';
}

/* ---------------- (1) Result graded on the server ---------------- */
function onFinalSubmitResponse(item, data) {
  if (!session || !item.body || item.body.attemptId !== session.attemptId) return;
  const resultActive = document.getElementById('resultScreen').classList.contains('active');
  if (data && data.blocked) {
    const msg = document.getElementById('resultStatusMsg');
    if (msg) {
      msg.dataset.cheat = '1';
      msg.textContent = 'الإجابات دي ما اتسجلتش: إنت امتحنت الامتحان ده قبل كده. كلّم المستر.';
      msg.style.color = '#dc2626';
    }
    document.getElementById('scoreDisplayArea').innerHTML = '';
    return;
  }
  if (data && data.answers && typeof data.score !== 'undefined') {
    session.serverResult = data;
    if (resultActive && config.showResult && session.questions.some((q) => !q.correct)) renderServerGradedResult(data);
  } else if (resultActive && config.showResult && session.questions.some((q) => !q.correct) && !session.serverResult) {
    document.getElementById('scoreDisplayArea').innerHTML =
      '<p style="font-weight: 700; color: var(--text-muted);">إجاباتك اتسجلت ✓ والمستر هيعلن النتيجة.</p>';
  }
}

function renderServerGradedResult(data) {
  const score = Number(data.score || 0);
  const max = Number(data.totalQuestions || 0);
  const pct = max > 0 ? Math.round((score / max) * 100) : 0;
  const t = session.timeTakenSec || 0;
  const gamiBox = document.getElementById('gamificationArea');
  if (gamiBox) gamiBox.style.display = '';
  renderGamificationRewards(score, max, pct, t, session.questions.length);
  if (pct >= 50) { try { launchConfetti(); } catch (e) {} }
  document.getElementById('scoreDisplayArea').innerHTML = `
    <div class="meta-strip">
      <div class="meta-box"><div class="label">الدرجة</div><div class="val" style="color: var(--primary); font-size: 1.4rem;">${score} / ${max}</div></div>
      <div class="meta-box"><div class="label">النسبة المئوية</div><div class="val" style="font-size: 1.4rem;">${pct}%</div></div>
      <div class="meta-box"><div class="label">الزمن المستغرق</div><div class="val">${t} ثانية</div></div>
    </div>`;
  const container = document.getElementById('reviewItemsContainer');
  container.innerHTML = '';
  session.questions.forEach((q, i) => {
    const a = (data.answers || {})[q.id] || {};
    const sel = a.selected && a.selected !== 'NO_ANSWER' ? a.selected : 'لم يُجب';
    const div = document.createElement('div');
    div.className = 'q-bank-item';
    div.innerHTML = `
      <div style="display:flex; align-items:center; gap:12px;">
        <img src="${getSafeImageSrc(q, i)}" alt="Q${i + 1}" />
        <div>
          <strong>Question ${i + 1}</strong> <span class="badge-topic">${escapeXml(q.sourceLabel || '')}</span>
          <div style="font-size:0.88rem; margin-top:3px;">
            Your Answer: <strong>${escapeXml(sel)}</strong> | Correct Answer: <strong>${escapeXml(a.correct || '—')}</strong>
          </div>
        </div>
      </div>
      <span class="${a.isCorrect ? 'badge-pass' : 'badge-fail'}">${a.isCorrect ? 'Correct ✓' : 'Wrong ✕'}</span>`;
    container.appendChild(div);
  });
  document.getElementById('detailedReviewCard').style.display = 'block';
}
