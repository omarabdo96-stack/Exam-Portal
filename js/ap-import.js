/* Import questions exported from the Assignments Portal (one picture per question, no numbers).
 * Each lesson becomes its own group in the bank, so the distribution table can take N from it. */
async function importAssignmentsBank(event) {
  const files = [...(event.target.files || [])];
  event.target.value = '';
  for (const f of files) await importAssignmentsFile(f);
}
async function importAssignmentsFile(file) {
  if (!file) return;
  const reportEl = document.getElementById('importReport');
  const setReport = (html) => { reportEl.style.display = 'block'; reportEl.innerHTML = html; };
  try {
    const data = JSON.parse(await file.text());
    if (data.format !== 'assignments-portal/exam-bank' || !Array.isArray(data.questions)) throw new Error('هذا الملف ليس من Assignments Portal');
    const sourceKey = data.sourceKey || ('ap_' + Date.now());
    const sourceLabel = data.sourceLabel || 'Assignments Portal';
    setReport('⏳');
    const questions = [], paper = [];
    for (const q of data.questions) {
      if (!/^[A-D]$/.test(q.correct || '')) continue;
      let image = isDataUrl(q.image) ? q.image : '';
      try { if (image) image = await compressImageDataUrl(image, 1000, 0.85); } catch (e) {}
      // v6: question text/choices for paper models in the Assignments Portal look (kept on this device only)
      if (q.paper && Array.isArray(q.paper.ch)) paper.push([String(q.id), q.paper]);
      questions.push({ id: String(q.id), title: q.title || 'سؤال', sourceKey, sourceLabel, image, correct: q.correct, points: Number(q.points || 1), hasImage: !!image });
    }
    if (typeof plSaveMany === 'function') { if (data.paperCss) paper.push(['__css', { css: String(data.paperCss) }]); if (paper.length) await plSaveMany(paper); }
    config.questions = (config.questions || []).filter((q) => q.sourceKey !== sourceKey);
    config.questions.push(...questions);
    if (!config.formQuotas) config.formQuotas = {};
    if (config.formQuotas[sourceKey] === undefined) config.formQuotas[sourceKey] = 0;
    saveConfig();
    renderFormQuotasUI();
    renderQuestionBank();
    setReport(`<strong>✓ ${questions.length} Q · ${escapeXml(sourceLabel)}</strong>${paper.length ? ' · 📄 Paper look ✓' : ''}`);
    showToast(`✓ ${questions.length} Q`);
  } catch (e) {
    setReport(escapeXml(e.message || String(e)));
  }
}


/* ---------- Student Management update banner (top of teacher panel) ---------- */
let smsJustImported = false;
function renderSmsBanner() {
  const el = document.getElementById('smsBanner');
  if (!el) return;
  const d = typeof readSmsDirectory === 'function' ? readSmsDirectory() : null;
  const n = d && d.students ? Object.keys(d.students).length : 0;
  const days = d ? Math.floor((Date.now() - d.importedAt) / 864e5) : null;
  const today = d && new Date(d.importedAt).toDateString() === new Date().toDateString();
  let cls, msg;
  if (!d) { cls = 'bad'; msg = 'لسه ما استوردتش الطلاب من Student Management.'; }
  else if (smsJustImported) { cls = 'ok'; msg = `✓ اتحدث دلوقتي: ${n} طالب و ${d.groupCount} مجموعة. احفظ الامتحان المنشور تاني علشان الطلاب الجداد يقدروا يدخلوه.`; }
  else if (today) { cls = 'ok'; msg = `✓ الطلاب متحدثين النهارده (${n} طالب).`; }
  else { cls = 'warn'; msg = `⚠ آخر تحديث للطلاب من ${days === 0 ? 'امبارح' : days === 1 ? 'يوم' : days + ' يوم'} (${n} طالب). لو ضفت طلاب جداد، حدّث دلوقتي.`; }
  el.className = 'sms-banner ' + cls;
  el.innerHTML = `<div class="sb-txt"><b>طلاب Student Management</b><span>${msg}</span></div>
    <div class="sb-act"><button type="button" class="btn btn-primary btn-sm" onclick="importFromStudentManagement()">🔄 تحديث الطلاب</button>${smsJustImported ? '<button type="button" class="btn btn-success btn-sm" onclick="switchAdminTab(\'tabExams\');saveCurrentExamToSheet()">💾 احفظ الامتحان الحالي</button>' : ''}</div>
    <small>اختار آخر ملف باك اب (Omar_Physics_Backup_….json) من فولدر Downloads، البرنامج بينزل واحد كل يوم.</small>`;
}
(function () {
  const orig = typeof applySmsState === 'function' ? applySmsState : null;
  if (!orig) return;
  window.applySmsState = applySmsState = function (state, label) { const ok = orig(state, label); if (ok) { smsJustImported = true; renderSmsBanner(); } return ok; };
})();

/* fullscreen toggle (header button) */
function toggleFs(){const d=document,e=d.documentElement;if(!(d.fullscreenElement||d.webkitFullscreenElement))(e.requestFullscreen||e.webkitRequestFullscreen||function(){}).call(e);else(d.exitFullscreen||d.webkitExitFullscreen||function(){}).call(d);}
