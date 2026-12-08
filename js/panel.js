/* Teacher panel v2 (2026-12-08): calm Ink & Cobalt panel.
 * Exams tab = New / Open only. The open exam's code is fixed (no free-typed code box), so a save
 * always goes to the exam you opened. Saves and deletes wait for the sheet's answer and update the
 * list in place, so the list never shows an older copy. The list is cached on the device and
 * refreshes by itself in the background (no refresh button). Every delete asks first (epAsk). */

const EP_LIST_KEY = 'ep_exams_list_v1';
let examDirty = false;      // open exam changed since it was opened or saved
let curIsNew = false;       // open exam was never saved under its code
let quiet = 0;              // >0 while loading an exam: its saveConfig() is not an edit
let listReqSeq = 0;
let lastMutationAt = 0;

/* ---------- small helpers ---------- */
function epEsc(v) { return escapeXml(v == null ? '' : String(v)); }
function examLink(code) { return `${location.origin}${location.pathname}?code=${encodeURIComponent(code)}`; }
function cleanCode(v) { return String(v || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, ''); }

async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
  try {
    const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok;
  } catch (e) { return false; }
}

async function epPost(body) {
  const res = await fetch(config.scriptUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
  try { return await res.json(); } catch (e) { return null; }
}

/* ---------- in-app dialog: confirm (danger) or a small form ---------- */
function epAsk(o) {
  o = o || {};
  let m = document.getElementById('epAsk');
  if (!m) {
    m = document.createElement('div'); m.id = 'epAsk'; m.className = 'ep-ask';
    document.body.appendChild(m);
  }
  const fields = o.fields || [];
  const danger = o.danger !== false && !fields.length;
  m.innerHTML = `<div class="ep-ask-box ${danger ? 'danger' : ''}" role="dialog" aria-modal="true">
    <div class="ep-ask-ico">${o.icon || (danger ? '🗑' : '✏️')}</div>
    <h3>${epEsc(o.title || 'Delete?')}</h3>
    ${o.name ? `<div class="ep-ask-name">${epEsc(o.name)}</div>` : ''}
    ${o.sub ? `<p class="ep-ask-sub">${epEsc(o.sub)}</p>` : ''}
    ${fields.map((f, i) => `<label class="ep-ask-f"><span>${epEsc(f.label)}</span><input data-i="${i}" type="text" value="${epEsc(f.value || '')}" placeholder="${epEsc(f.ph || '')}" ${f.code ? 'dir="ltr" class="code-input" maxlength="20"' : ''} /></label>`).join('')}
    <div class="ep-ask-err" id="epAskErr"></div>
    <div class="ep-ask-row">
      <button type="button" class="btn btn-outline" data-a="no">Cancel</button>
      <button type="button" class="btn ${danger ? 'btn-danger-solid' : 'btn-primary'}" data-a="ok">${epEsc(o.ok || (danger ? '🗑 Delete' : '✓ OK'))}</button>
    </div></div>`;
  m.classList.add('open');
  const inputs = [...m.querySelectorAll('input')];
  inputs.forEach((inp, i) => { if (fields[i].code) inp.addEventListener('input', () => { inp.value = cleanCode(inp.value); }); });
  return new Promise((resolve) => {
    const done = (v) => { m.classList.remove('open'); document.removeEventListener('keydown', onKey, true); resolve(v); };
    const ok = () => {
      if (!fields.length) return done(true);
      const vals = inputs.map((x) => x.value.trim());
      const err = o.validate ? o.validate(vals) : '';
      if (err) { m.querySelector('#epAskErr').textContent = err; return; }
      done(vals);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); done(false); }
      else if (e.key === 'Enter' && fields.length) { e.preventDefault(); ok(); }
    };
    document.addEventListener('keydown', onKey, true);
    m.onclick = (e) => {
      if (e.target === m) return done(false);
      const a = e.target.closest('[data-a]'); if (!a) return;
      a.dataset.a === 'ok' ? ok() : done(false);
    };
    setTimeout(() => (inputs[0] || m.querySelector(danger ? '[data-a=no]' : '[data-a=ok]')).focus(), 30);
  });
}

/* ---------- track edits to the open exam ---------- */
(function () {
  const origSave = saveConfig;
  window.saveConfig = saveConfig = function () {
    const r = origSave.apply(this, arguments);
    if (isAdminAuthenticated && !quiet) { examDirty = true; renderExamCur(); }
    return r;
  };
  const origPayload = buildFullExamPayload;
  window.buildFullExamPayload = buildFullExamPayload = function (code) {
    const p = origPayload(code);
    p.closed = !!config.closed;
    return p;
  };
  const origPop = populateAdminInputs;
  window.populateAdminInputs = populateAdminInputs = function () {
    origPop.apply(this, arguments);
    renderExamCur();
  };
  const origTab = switchAdminTab;
  window.switchAdminTab = switchAdminTab = function (tabId) {
    origTab(tabId);
    if (tabId === 'tabExams') { renderCloudExamsList(); }
    if (tabId === 'tabResults' && config.scriptUrl && config.examCode && !fetchedResults.length) fetchResultsFromSheet();
  };
  const origDelQ = deleteQuestion;
  window.deleteQuestion = deleteQuestion = async function (i) {
    const q = config.questions[i]; if (!q) return;
    if (!(await epAsk({ title: 'Delete question?', name: `#${i + 1} · ${q.sourceLabel || ''}` }))) return;
    origDelQ(i);
  };
  const origClear = clearAllQuestions;
  window.clearAllQuestions = clearAllQuestions = async function () {
    if (!config.questions.length) return;
    if (!(await epAsk({ title: 'Clear the bank?', name: `${config.questions.length} questions` }))) return;
    origClear();
  };
})();

/* ---------- open exam bar ---------- */
function renderExamCur() {
  const el = document.getElementById('exCur');
  if (!el) return;
  const code = config.examCode || '';
  const n = (config.questions || []).length;
  const closed = !!config.closed;
  el.innerHTML = `
    <div class="ex-cur-l">
      <span class="ex-code">${epEsc(code || '—')}</span>
      <b class="ex-title">${epEsc(config.examTitle || '')}</b>
      <span class="ex-chip">${n} Q</span>
      <span class="ex-chip ${closed ? 'shut' : 'live'}">${closed ? '🔒 Closed' : '● Open'}</span>
      ${curIsNew ? '<span class="ex-chip warn">● New</span>' : examDirty ? '<span class="ex-chip warn">● Unsaved</span>' : '<span class="ex-chip ok">✓ Saved</span>'}
    </div>
    <div class="ex-cur-r">
      <button class="btn btn-success btn-sm" id="btnSaveExamToCloud" onclick="saveCurrentExamToSheet()">💾 Save</button>
      <button class="btn btn-outline btn-sm" onclick="copyExamLink('${epEsc(code)}')" ${code && !curIsNew ? '' : 'disabled'}>📋 Link</button>
      <button class="btn btn-outline btn-sm" onclick="duplicateExam('${epEsc(code)}')" ${code ? '' : 'disabled'}>⧉ Duplicate</button>
      <button class="btn btn-outline btn-sm" onclick="toggleExamClosed()" ${code ? '' : 'disabled'}>${closed ? '🔓 Open' : '🔒 Close'}</button>
    </div>`;
  const hid = document.getElementById('adminExamCodeInput'); if (hid) hid.value = code;
}

/* ---------- exams list (cached + quiet background refresh) ---------- */
function readListCache() { try { return JSON.parse(localStorage.getItem(EP_LIST_KEY) || 'null'); } catch (e) { return null; } }
function writeListCache() { try { localStorage.setItem(EP_LIST_KEY, JSON.stringify(cloudExamsList)); } catch (e) {} }
function setSync(t) { const s = document.getElementById('exSync'); if (s) s.textContent = t; }

async function refreshExamsListFromSheet() {
  if (!config.scriptUrl) return;
  const seq = ++listReqSeq; const startedAt = Date.now();
  setSync('⏳');
  try {
    const res = await fetch(`${config.scriptUrl}?action=listExams${adminTokenParam()}`);
    const data = await res.json();
    if (seq !== listReqSeq) return;                   // a newer request is on its way
    if (handleAuthError(data)) { setSync(''); return; }
    if (startedAt < lastMutationAt) { setSync(''); return; } // asked before our last save/delete: older copy
    if (data.success && Array.isArray(data.exams)) {
      cloudExamsList = data.exams;
      writeListCache();
      renderCloudExamsList();
    }
    setSync('');
  } catch (e) { if (seq === listReqSeq) setSync('⚠ Offline'); }
}

function upsertListEntry(entry) {
  const i = cloudExamsList.findIndex((x) => x.examCode === entry.examCode);
  if (i >= 0) cloudExamsList[i] = { ...cloudExamsList[i], ...entry };
  else cloudExamsList.unshift(entry);
  writeListCache();
}

function renderCloudExamsList() {
  const box = document.getElementById('cloudExamsList');
  if (!box) return;
  if (!cloudExamsList.length) {
    const cached = readListCache();
    if (cached && cached.length) cloudExamsList = cached;
  }
  if (!cloudExamsList.length) { box.innerHTML = '<div class="ex-empty">📭 No exams</div>'; return; }
  const t = (x) => { const v = x.updatedAt; return typeof v === 'number' ? v : (Date.parse(v) || 0); };
  const list = [...cloudExamsList].sort((a, b) => t(b) - t(a));
  box.innerHTML = list.map((ex) => {
    const code = epEsc(ex.examCode);
    const isCur = ex.examCode === config.examCode && !curIsNew;
    const subs = ex.submissions !== undefined && ex.submissions !== null ? `<span class="ex-chip">👥 ${Number(ex.submissions) || 0}</span>` : '';
    return `<div class="ex-card ${isCur ? 'cur' : ''}">
      <div class="ex-card-l">
        <span class="ex-code">${code}</span>
        <b class="ex-title">${epEsc(ex.examTitle)}</b>
        <span class="ex-chip">${Number(ex.questionsCount || 0)} Q</span>
        ${subs}
        ${ex.closed ? '<span class="ex-chip shut">🔒 Closed</span>' : ''}
      </div>
      <div class="ex-card-r">
        ${isCur ? '<span class="ex-chip live">✎ Open now</span>' : `<button class="btn btn-primary btn-sm" onclick="loadCloudExamIntoAdmin('${code}')">📂 Open</button>`}
        <button class="btn btn-outline btn-sm" onclick="copyExamLink('${code}')" title="Link">📋</button>
        <button class="btn btn-outline btn-sm" onclick="duplicateExam('${code}')" title="Duplicate">⧉</button>
        <button class="btn btn-danger btn-sm" onclick="deleteCloudExam('${code}')" title="Delete">🗑</button>
      </div></div>`;
  }).join('');
}

/* ---------- actions ---------- */
async function okToLeaveCurrent() {
  if (!examDirty || !config.questions || !config.questions.length) return true;
  return epAsk({ title: 'Unsaved changes', name: config.examCode || '', sub: 'التعديلات اللي ما اتحفظتش هتضيع', ok: 'Continue', icon: '⚠' });
}

async function loadCloudExamIntoAdmin(code) {
  if (!(await okToLeaveCurrent())) return;
  if (!config.scriptUrl) return;
  showToast(`⏳ ${code}`);
  try {
    const res = await fetch(`${config.scriptUrl}?action=getExam&code=${encodeURIComponent(code)}${adminTokenParam()}`);
    const data = await res.json();
    if (handleAuthError(data)) return;
    if (!data.success || !data.exam) { showToast(data.error || 'الكود مش موجود'); return; }
    quiet++;
    try { applyFetchedExamBundle(data.exam); config.examCode = code; saveConfig(); } finally { quiet--; }
    examDirty = false; curIsNew = false;
    fetchedResults = [];
    populateAdminInputs();
    renderCloudExamsList();
    showToast(`✓ ${code}`);
  } catch (e) { showToast('تعذر فتح الامتحان، جرّب تاني'); }
}

function codeTaken(code) { return cloudExamsList.some((x) => x.examCode === code); }
function codeRule(vals) {
  const c = vals[0];
  if (c.length < 2) return 'اكتب كود (حروف إنجليزي وأرقام)';
  if (codeTaken(c)) return 'الكود ده موجود قبل كده';
  return '';
}

async function newExamFlow() {
  if (!(await okToLeaveCurrent())) return;
  const r = await epAsk({ title: '➕ New exam', icon: '📝', ok: '✓ Create', fields: [{ label: 'Code', ph: 'PHY_Q1', code: true }, { label: 'Title', ph: 'Quiz 1' }], validate: codeRule });
  if (!r) return;
  quiet++;
  try {
    createNewBlankExam();
    config.examCode = r[0];
    config.examTitle = r[1] || r[0];
    config.closed = false;
    saveConfig();
  } finally { quiet--; }
  curIsNew = true; examDirty = true; fetchedResults = [];
  populateAdminInputs();
  renderCloudExamsList();
  showToast(`✓ ${r[0]}`);
}

async function saveCurrentExamToSheet() {
  const code = cleanCode(config.examCode);
  if (!code) { newExamFlow(); return; }
  if (!config.scriptUrl) { showToast('حط رابط Apps Script في 🔗 Connect'); return; }
  if (curIsNew && codeTaken(code)) { showToast('الكود ده موجود قبل كده. اعمل ➕ New بكود تاني'); return; }
  const btn = document.getElementById('btnSaveExamToCloud');
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Saving'; }
  config.examCode = code;
  quiet++; try { saveConfig(); } finally { quiet--; }
  try {
    const exam = buildFullExamPayload(code);
    const d = await epPost({ action: 'saveExam', token: getAdminToken(), examCode: code, exam });
    if (d && handleAuthError(d)) return;
    if (d && d.success === false) { showToast(d.error || 'الحفظ ما نجحش'); return; }
    lastMutationAt = Date.now();
    examDirty = false; curIsNew = false;
    upsertListEntry({ examCode: code, examTitle: config.examTitle, examType: config.examType, questionsCount: exam.questions.length, closed: !!config.closed, updatedAt: new Date().toISOString() });
    renderCloudExamsList();
    SoundFX.playSuccessChime();
    showToast(`✓ Saved ${code}`);
    if (!d) setTimeout(refreshExamsListFromSheet, 4000); // old script without a JSON answer: check once
  } catch (e) {
    showToast('الحفظ ما نجحش، اتأكد من النت وجرّب تاني');
  } finally {
    renderExamCur();
  }
}

async function deleteCloudExam(code) {
  if (!config.scriptUrl) return;
  const ex = cloudExamsList.find((x) => x.examCode === code) || {};
  if (!(await epAsk({ title: 'Delete exam?', name: `${code} · ${ex.examTitle || ''}`, sub: 'الأسئلة هتتمسح من الشيت، والنتائج تفضل' }))) return;
  try {
    const d = await epPost({ action: 'deleteExam', token: getAdminToken(), examCode: code });
    if (d && handleAuthError(d)) return;
    if (d && d.success === false) { showToast(d.error || 'المسح ما نجحش'); return; }
    lastMutationAt = Date.now();
    cloudExamsList = cloudExamsList.filter((x) => x.examCode !== code);
    writeListCache();
    if (code === config.examCode) { curIsNew = true; examDirty = true; renderExamCur(); }
    renderCloudExamsList();
    showToast(`✓ Deleted ${code}`);
    if (!d) setTimeout(refreshExamsListFromSheet, 4000);
  } catch (e) { showToast('المسح ما نجحش، جرّب تاني'); }
}

async function copyExamLink(code) {
  if (!code) return;
  showToast((await copyText(examLink(code))) ? '✓ Link copied' : examLink(code));
}

async function duplicateExam(code) {
  if (code !== config.examCode) {
    await loadCloudExamIntoAdmin(code);
    if (config.examCode !== code) return;
  }
  const r = await epAsk({ title: '⧉ Duplicate', icon: '⧉', ok: '✓ Duplicate', name: code, fields: [{ label: 'New code', ph: code + '_B', code: true }, { label: 'Title', value: config.examTitle || '' }], validate: codeRule });
  if (!r) return;
  quiet++;
  try {
    config.examCode = r[0];
    config.examTitle = r[1] || config.examTitle;
    config.resultsAnnounced = false;
    config.closed = false;
    saveConfig();
  } finally { quiet--; }
  curIsNew = true; examDirty = true; fetchedResults = [];
  renderExamCur();
  await saveCurrentExamToSheet();
}

async function toggleExamClosed() {
  if (!config.examCode) return;
  config.closed = !config.closed;
  quiet++; try { saveConfig(); } finally { quiet--; }
  renderExamCur();
  await saveCurrentExamToSheet();
}

/* ---------- question bank (import only from Assignments Portal) ---------- */
function renderQuestionBank() {
  const listEl = document.getElementById('questionsBankList');
  document.getElementById('bankCountSpan').textContent = config.questions.length;
  const noCorrect = config.questions.filter((q) => !['A', 'B', 'C', 'D'].includes(q.correct)).length;
  document.getElementById('bankWarnBox').innerHTML = noCorrect ? `<div class="bank-warn">⚠ ${noCorrect} without answer</div>` : '';
  if (!config.questions.length) { listEl.innerHTML = '<div class="ex-empty">📭 Empty</div>'; return; }
  listEl.innerHTML = config.questions.map((q, idx) => {
    const missing = !['A', 'B', 'C', 'D'].includes(q.correct);
    const ans = missing
      ? `<select class="mini-select" onchange="setQuestionCorrect(${idx}, this.value)"><option value="">?</option>${['A', 'B', 'C', 'D'].map((l) => `<option>${l}</option>`).join('')}</select>`
      : `<span class="qb-ans">${q.correct}</span>`;
    return `<div class="qb-item">
      <span class="qb-n">${idx + 1}</span>
      <img src="${getSafeImageSrc(q, idx)}" alt="" onclick="openZoomSrc(this.src)" />
      <span class="ex-chip qb-src">${epEsc(q.sourceLabel || '—')}</span>
      ${ans}
      <button class="btn btn-danger btn-sm" onclick="deleteQuestion(${idx})" title="Delete">🗑</button>
    </div>`;
  }).join('');
}

/* ---------- results ---------- */
function updateDashboardStats(rows) {
  const total = rows.length;
  const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
  set('statTotalStudents', total);
  if (!total) { set('statAvgScore', '0%'); set('statPassRate', '0%'); set('statAvgTime', '0m'); return; }
  const sumPct = rows.reduce((s, r) => s + Number(r.percentage || 0), 0);
  const passed = rows.filter((r) => Number(r.percentage || 0) >= 50).length;
  const sumTime = rows.reduce((s, r) => s + Number(r.timeTakenSec || 0), 0);
  set('statAvgScore', `${Math.round(sumPct / total)}%`);
  set('statPassRate', `${Math.round((passed / total) * 100)}%`);
  set('statAvgTime', fmtTime(sumTime / total));
}
function fmtTime(sec) { sec = Math.round(Number(sec) || 0); const m = Math.floor(sec / 60), s = sec % 60; return m ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`; }

function renderResultsTable() {
  const tbody = document.getElementById('resultsTableBody');
  const hideNames = document.getElementById('privacyModeSelect').value === 'hide_names';
  const rows = getSortedFilteredResults();
  updateDashboardStats(rows);
  if (!rows.length) { tbody.innerHTML = `<tr><td colspan="9" class="rs-empty">${fetchedResults.length ? '🔍 No match' : '📭 No results'}</td></tr>`; return; }
  tbody.innerHTML = rows.map((r, idx) => {
    const ri = fetchedResults.indexOf(r);
    const pct = Number(r.percentage || 0);
    const st = r.status && r.status !== 'Completed' ? `<span class="rs-st" title="${epEsc(r.status)}">⏸</span>` : '';
    return `<tr>
      <td class="rs-n">${idx + 1}</td>
      <td><b dir="ltr">${epEsc(r.studentId)}</b></td>
      <td class="rs-name">${hideNames ? '•••' : epEsc(r.studentName)} ${st}</td>
      <td>${epEsc(r.groupName)}</td>
      <td><b>${r.score}</b><small>/${r.totalQuestions}</small></td>
      <td><span class="rs-pct ${pct >= 50 ? 'ok' : 'bad'}">${pct}%</span></td>
      <td dir="ltr">${fmtTime(r.timeTakenSec)}</td>
      <td>${cheatBadgeHtml(r)}</td>
      <td class="rs-act">
        <button class="btn btn-outline btn-sm" onclick="openStudentAnswers(${ri})" title="Answers">👁</button>
        <button class="btn btn-wa btn-sm" onclick="sendWhatsApp(${ri})" title="WhatsApp">💬</button>
        <button class="btn btn-danger btn-sm" onclick="deleteResultsFromSheet(${ri})" title="Delete">🗑</button>
      </td></tr>`;
  }).join('');
}

function renderAnnounceToggle() {
  const btn = document.getElementById('btnAnnounceResults');
  if (btn) btn.textContent = config.resultsAnnounced ? '🙈 Unannounce' : '📣 Announce';
}

function togglePanel(id) { const el = document.getElementById(id); if (el) el.hidden = !el.hidden; closeMore(); }
function toggleMore(e) { e.stopPropagation(); document.getElementById('rsMenu').classList.toggle('open'); }
function closeMore() { const m = document.getElementById('rsMenu'); if (m) m.classList.remove('open'); }
document.addEventListener('click', closeMore);

/* Grades file for the management app (📥 Exam upload there): best completed attempt per student. */
function exportGradesFile() {
  const code = config.examCode || '';
  const mine = fetchedResults.filter((r) => !code || !r.examCode || r.examCode === code);
  if (!mine.length) { showToast('📭 No results'); return; }
  const best = {};
  mine.forEach((r) => {
    const id = String(r.studentId || '').trim().toUpperCase(); if (!id) return;
    const pct = Number(r.percentage || 0);
    if (!best[id] || pct > best[id].pct) best[id] = { id, name: r.studentName || '', group: r.groupName || '', score: Number(r.score || 0), total: Number(r.totalQuestions || 0), pct };
  });
  const data = { format: 'exam-portal/grades', v: 1, examCode: code, examTitle: config.examTitle || '', examType: config.examType || '', exportedAt: new Date().toISOString(), list: Object.values(best) };
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `exam-grades-${code || 'exam'}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  showToast(`✓ ${data.list.length} grades`);
}

/* first paint: list from cache, then refresh quietly when the panel opens */
document.addEventListener('DOMContentLoaded', () => { renderExamCur(); renderCloudExamsList(); });
(function () {
  const origGate = openAdminGate;
  window.openAdminGate = openAdminGate = function () {
    const was = isAdminAuthenticated || hasValidAdminToken();
    origGate.apply(this, arguments);
    if (was && isAdminAuthenticated) { renderCloudExamsList(); refreshExamsListFromSheet(); }
  };
})();
