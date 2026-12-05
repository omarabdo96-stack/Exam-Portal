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
    setReport('جاري تجهيز الصور...');
    const questions = [];
    for (const q of data.questions) {
      if (!/^[A-D]$/.test(q.correct || '')) continue;
      let image = isDataUrl(q.image) ? q.image : '';
      try { if (image) image = await compressImageDataUrl(image, 1000, 0.85); } catch (e) {}
      questions.push({ id: String(q.id), title: q.title || 'سؤال', sourceKey, sourceLabel, image, correct: q.correct, points: Number(q.points || 1), hasImage: !!image });
    }
    config.questions = (config.questions || []).filter((q) => q.sourceKey !== sourceKey);
    config.questions.push(...questions);
    if (!config.formQuotas) config.formQuotas = {};
    if (config.formQuotas[sourceKey] === undefined) config.formQuotas[sourceKey] = 0;
    saveConfig();
    renderFormQuotasUI();
    renderQuestionBank();
    setReport(`<strong>تم استيراد ${questions.length} سؤال من "${escapeXml(sourceLabel)}"</strong><div style="margin-top:4px;">لو استوردت نفس الدرس تاني بيتبدّل القديم بالجديد.</div>`);
    showToast(`تم استيراد ${questions.length} سؤال من Assignments Portal`);
  } catch (e) {
    setReport(escapeXml(e.message || String(e)));
  }
}
