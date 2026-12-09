const PL_TOON = 'data:image/png;base64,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';
const PL_GAUGE = '<svg class="gauge" viewBox="0 0 24 15" aria-hidden="true"><path d="M2.5 13.5a9.5 9.5 0 0 1 19 0" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M17.6 6.3a9.5 9.5 0 0 1 3.9 7.2" fill="none" stroke="#ff7a1a" stroke-width="3.4"/><path d="M12 13.5 19 7.6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="13.5" r="2.1" fill="currentColor"/></svg>';
const PL_GRAD = { blue: ['#3b5bdb', '#e64aa8'], red: ['#c8102e', '#ff8a00'], green: ['#0a8a55', '#1fa2c9'], purple: ['#6a2fd0', '#e64aa8'], orange: ['#d9540a', '#e6a800'], teal: ['#0b7a84', '#3b5bdb'], pink: ['#c2186b', '#7b3fe4'], black: ['#000000', '#555555'] };
const PL_COLORS = [['blue', 'Blue', '#1f4fd8', '#eef2ff'], ['red', 'Red', '#c8102e', '#fdecee'], ['green', 'Green', '#0a8a55', '#e7f6ee'], ['purple', 'Purple', '#6a2fd0', '#f1ebfd'], ['orange', 'Orange', '#d9540a', '#fff0e6'], ['teal', 'Teal', '#0b7a84', '#e4f4f5'], ['pink', 'Pink', '#c2186b', '#fcebf3'], ['black', 'Black', '#000000', '#ffffff']];
function plCoverCss(A, TINT, isBlack) {
  return `.cover .cv{position:absolute;left:13mm;right:15mm;top:13mm;bottom:15mm;border:3pt solid #000;box-shadow:7pt 7pt 0 ${A};display:flex;flex-direction:column;align-items:center;text-align:center;padding:10mm 12mm 0;background:#fff;overflow:hidden}
.cv-top{align-self:stretch;display:flex;justify-content:space-between;align-items:center;min-height:16mm}
.cv-tag{background:${A};color:#fff;font:400 16pt/1.35 Lalezar,Cairo;padding:2pt 14pt 0;border:2pt solid #000;transform:skewX(-6deg);letter-spacing:.6pt}
.cv-logo svg{width:34mm;display:block}
.cv-t{font:400 42pt/1.12 Lalezar,Cairo,sans-serif;margin:9mm 0 4mm;max-width:100%;word-wrap:break-word}
.cv-s{font:800 14pt/1.5 Cairo,sans-serif;border:2pt solid #000;box-shadow:3.5pt 3.5pt 0 ${A};padding:2pt 16pt;background:${isBlack ? '#fff' : TINT}}
.cv-img{flex:1;min-height:0;align-self:stretch;display:flex;align-items:center;justify-content:center;margin:8mm 0}
.cv-img img{display:block;max-width:100%;max-height:var(--ih);object-fit:contain;border:2.6pt solid #000;box-shadow:6pt 6pt 0 ${A};padding:4pt;background:#fff}
.cv-ph{width:70%;height:var(--ih);max-height:100%;border:2.5pt dashed #999;display:grid;place-items:center;color:#999;font:800 16pt Cairo}
.cv-x{font:800 13pt Cairo,sans-serif;margin:0 0 7mm}
.cv-who{align-self:stretch;display:grid;grid-template-columns:2.2fr 1fr 1fr;gap:12pt;font:800 11.5pt Cairo,sans-serif;margin:0 0 8mm;text-align:left}
.cv-who div{border-bottom:1.6pt solid #000;padding-bottom:3pt}
.cv-tch{align-self:stretch;margin:0 -12mm;border-top:3pt solid #000;display:flex;align-items:center;justify-content:center;gap:12pt;background:${isBlack ? '#f2f2f2' : TINT};padding:3mm 0}
.cv-tch img{height:30mm;display:block}
.cv-tch b{display:block;font:400 24pt/1.05 Lalezar,Cairo;color:${A}}
.cv-tch small{display:inline-block;font:900 9pt Cairo;letter-spacing:2.4pt;background:${A};color:#fff;padding:0 10pt;margin-top:3pt}`;
}
/* =========================================================================
 * Paper exam models in the Assignments Portal exam look (v6):
 * cover page, black rounded page frame, gradient question boxes with the
 * Physics logo, coloured choices, watermark, answer key rows.
 * Questions imported from Assignments Portal v1_12+ carry their text/choices
 * (kept only on this device, IndexedDB); older ones are printed as their picture.
 * ========================================================================= */
const PL_DB = 'ep_paper_v1';
let plCache = null; // id -> paper data
function plOpen() {
  return new Promise((res) => {
    try {
      const r = indexedDB.open(PL_DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore('q');
      r.onsuccess = () => res(r.result); r.onerror = () => res(null);
    } catch (e) { res(null); }
  });
}
async function plLoadAll() {
  if (plCache) return plCache;
  const db = await plOpen(); plCache = {};
  if (!db) return plCache;
  await new Promise((res) => {
    const tx = db.transaction('q', 'readonly'), st = tx.objectStore('q'), c = st.openCursor();
    c.onsuccess = () => { const cur = c.result; if (cur) { plCache[cur.key] = cur.value; cur.continue(); } else res(); };
    c.onerror = () => res();
  });
  return plCache;
}
async function plSaveMany(entries) {
  const db = await plOpen(); if (!db) return;
  await plLoadAll();
  await new Promise((res) => {
    const tx = db.transaction('q', 'readwrite'), st = tx.objectStore('q');
    entries.forEach(([k, v]) => { st.put(v, k); plCache[k] = v; });
    tx.oncomplete = res; tx.onerror = res;
  });
}

/* ---------- options (saved on this device) ---------- */
const PL_OPT_KEY = 'ep_paper_look_v1';
function plOpts() {
  let o = {}; try { o = JSON.parse(localStorage.getItem(PL_OPT_KEY) || '{}'); } catch (e) {}
  return Object.assign({ color: 'blue', cover: true, wm: true, shch: false }, o);
}
function plSetOpt(k, v) { const o = plOpts(); o[k] = v; localStorage.setItem(PL_OPT_KEY, JSON.stringify(o)); plRenderOpts(); }
function plRenderOpts() {
  const box = document.getElementById('plOpts'); if (!box) return;
  const o = plOpts();
  box.innerHTML = `<label><input type="checkbox" ${o.cover ? 'checked' : ''} onchange="plSetOpt('cover',this.checked)"> 📘 Cover</label>
    <label><input type="checkbox" ${o.wm ? 'checked' : ''} onchange="plSetOpt('wm',this.checked)"> 💧 Watermark</label>
    <label title="Takes effect on ⚙ Generate"><input type="checkbox" ${o.shch ? 'checked' : ''} onchange="plSetOpt('shch',this.checked)"> 🔀 Choices</label>`;
}

/* ---------- models: optional shuffled choices per model ---------- */
const PL_L = (k) => String.fromCharCode(65 + k);
function plShuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
(function () {
  window.generatePaperModels = generatePaperModels = async function () {
    const count = Math.max(1, Math.min(OMR.MAX_MODELS, Number(document.getElementById('paperModelCount').value || 4)));
    if (!(config.questions || []).length) { showToast('لا توجد أسئلة في بنك الأسئلة'); return; }
    const existing = readPaperModels();
    if (existing && existing.models && existing.models.length &&
      !(await epAsk({ title: 'Replace the models?', name: `${existing.models.length} models`, sub: 'Sheets printed for the old models will not match.', ok: '⚙ Generate', icon: '⚙' }))) return;
    const o = plOpts(), P = await plLoadAll();
    const models = [], seen = new Set();
    for (let i = 0; i < count; i++) {
      let ids = [];
      for (let t = 0; t < 8; t++) { ids = buildDistributedExamQuestions().map((q) => String(q.id)); if (!seen.has(ids.join(','))) break; }
      seen.add(ids.join(','));
      const ch = {};
      if (o.shch && i > 0) ids.forEach((id) => { const p = P[id]; if (p && !p.tf && p.ch && p.ch.length > 1) ch[id] = plShuffle(p.ch.map((_, k) => k)); });
      models.push({ label: String(i + 1), ids, ch });
    }
    writePaperModels({ createdAt: Date.now(), models });
    renderPaperModels();
    try { SoundFX.playSuccessChime(); } catch (e) {}
    showToast(`✓ ${count} models`);
  };
  // every user of a model (print, key, OMR grading) sees the model's own choice order
  window.resolvePaperModel = resolvePaperModel = function (m) {
    const byId = new Map((config.questions || []).map((q) => [String(q.id), q]));
    return m.ids.map((id) => byId.get(id)).filter(Boolean).map((q) => {
      const perm = m.ch && m.ch[String(q.id)];
      if (!perm) return q;
      const orig = (q.correct || 'A').charCodeAt(0) - 65;
      return Object.assign({}, q, { correct: PL_L(perm.indexOf(orig)), _perm: perm });
    });
  };
})();

/* ---------- printing ---------- */
const plEsc = (s) => escapeXml(String(s == null ? '' : s));
/* v6.1: every model gets its own colour automatically (Omar 2026-12-09): 1 blue, 2 red, 3 green, 4 purple, 5 orange, 6 teal, 7 pink, then again */
const PL_MODEL_COLORS = PL_COLORS.filter((c) => c[0] !== 'black');
function plModelColor(m) { const n = Math.max(1, parseInt(m && m.label, 10) || 1); return PL_MODEL_COLORS[(n - 1) % PL_MODEL_COLORS.length]; }
function plAccStyle(m) { const c = plModelColor(m); return `--acc:${c[2]};--tint:${c[3]}`; }
function plColors() {
  const o = plOpts();
  const c = PL_COLORS.find((p) => p[0] === o.color) || PL_COLORS[0];
  const [G1, G2] = PL_GRAD[o.color] || PL_GRAD.blue;
  return { o, A: c[2], TINT: c[3], G1, G2, isBlack: c[2] === '#000000' };
}
function plQuestionHtml(q, i, P, K, acc) {
  const p = P[String(q.id)];
  const logo = '', num = `<div class="qn">${i + 1}</div>`;
  if (!p) return `<section class="q qimg blk" style="${acc}">${num}${logo}<img class="whole" src="${getSafeImageSrc(q, i)}" alt=""></section>`;
  const order = q._perm || p.ch.map((_, k) => k);
  const chs = order.map((k) => p.ch[k]);
  const plain = (h) => h.replace(/<[^>]*>/g, '');
  const len = Math.max(...chs.map((c) => plain(c.h).length));
  const cols = p.tf ? 2 : chs.some((c) => c.img) ? Math.min(2, chs.length) : len <= 14 ? chs.length : len <= 38 ? 2 : 1;
  const ans = `<div class="chs" style="--cols:${cols}">${chs.map((c, k) => `<div class="c"><span class="o">${PL_L(k)}</span><span class="gt">${c.h}</span>${c.img ? `<img src="${c.img}">` : ''}</div>`).join('')}</div>`;
  return `<section class="q blk" style="${acc}">${num}${logo}${p.hard ? `<span class="hlb">${PL_GAUGE}High Level</span>` : ''}
    ${p.t ? `<div class="qt">${p.t}</div>` : ''}${p.imgs && p.imgs.length ? `<div class="qi">${p.imgs.map((s) => `<img src="${s}">`).join('')}</div>` : ''}${ans}</section>`;
}
function plCover(m, qs, K) {
  const marks = qs.reduce((s, q) => s + Number(q.points || 1), 0);
  const mins = Number(config.examDuration || config.duration || 0);
  return `<div class="page cover" style="${plAccStyle(m)}"><div class="cv" style="--ih:115mm">
<div class="cv-top"><span class="cv-tag">EXAM${m ? ' · MODEL ' + plEsc(m.label) : ''}</span></div>
<h1 class="cv-t">${plEsc(config.examTitle || 'Exam')}</h1><div class="cv-s">${qs.length} questions · ${marks} marks${mins ? ` · ${mins} min` : ''}</div>
<div style="flex:1"></div>
<div class="cv-who"><div>Name:</div><div>ID:</div><div>Group:</div></div>
<div class="cv-tch"><img src="${PL_TOON}" alt=""><div><b>Mr Omar Abd Alhady</b><small>PHYSICS</small></div></div>
</div></div>`;
}
function plKeyRows(list) {
  return `<h2 class="keyh blk keep pb">Answer key</h2>` + list.map(([m, qs]) => `<div class="kr blk"><b>Model ${plEsc(m.label)}</b><span>${qs.map((q, i) => `<i>${i + 1}. ${plEsc(q.correct || '-')}</i>`).join('')}</span></div>`).join('');
}
async function plPrint(title, docs, keyList) {
  const w = window.open('', '_blank');
  if (!w) { showToast('المتصفح منع النافذة المنبثقة — اسمح بها ثم أعد المحاولة'); return; }
  w.document.write('<p style="font:700 16px Cairo,Arial;padding:30px">⏳</p>');
  const P = await plLoadAll(), K = plColors();
  let mathCss = ''; try { mathCss = (P.__css && P.__css.css) || ''; } catch (e) {}
  // docs: [{ m, qs }] each starts on a new page (with its own cover when Cover is on)
  let pages = '', flow = '';
  docs.forEach((d, di) => {
    const body = (docs.length > 1 && !K.o.cover ? `<div class="mdlb blk keep" style="background:${plModelColor(d.m)[2]}">Model ${plEsc(d.m.label)}</div>` : '') + d.qs.map((q, i) => plQuestionHtml(q, i, P, K, plAccStyle(d.m))).join('');
    flow += `<div class="doc" data-cover="${K.o.cover ? 1 : 0}" data-i="${di}">${body}</div>`;
  });
  const covers = docs.map((d) => K.o.cover ? plCover(d.m, d.qs, K) : '');
  const keyHtml = keyList && keyList.length ? plKeyRows(keyList) : '';
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${plEsc(title)} — Mr Omar Abd Alhady</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800;900&family=Lalezar&family=Gochi+Hand&display=swap" rel="stylesheet">
<style>
@page{size:A4;margin:0}*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font:700 12pt/1.5 Cairo,Arial,sans-serif;color:#000;--a:${K.A};--a2:${K.isBlack ? '#9a9a9a' : `color-mix(in srgb,${K.A} 55%,#fff)`};--a3:${K.isBlack ? '#e6e6e6' : K.TINT}}
.page{position:relative;width:210mm;height:297mm;overflow:hidden;background:#fff;break-after:page;page-break-after:always}.page:last-child{break-after:auto;page-break-after:auto}
.frame{position:absolute;inset:6mm;border:2.6pt solid #000;border-radius:6mm;z-index:3;pointer-events:none}
.body{position:absolute;left:11mm;right:11mm;top:11mm;bottom:11mm;z-index:1}
#flow{position:absolute;left:-9999px;top:0;width:188mm}
.wm{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-evenly;align-items:center;pointer-events:none;z-index:2;overflow:hidden}
.wm span{display:block;transform:rotate(-38deg);font:400 54pt/1 "Gochi Hand","Comic Sans MS",cursive;color:rgba(0,0,0,.09);white-space:nowrap}
${mathCss}
.gt{font-weight:800}
.q{position:relative;border:2pt solid #000;background:#fff;box-shadow:4pt 4pt 0 var(--acc,#1f4fd8);padding:9pt 14mm;margin:0 4pt 12pt 0;text-align:center;break-inside:avoid}
.q.qimg{padding:6pt 13mm}.q img.whole{display:block;max-width:100%;max-height:120mm;margin:0 auto}
.qn{position:absolute;left:3mm;top:3mm;min-width:17pt;height:19pt;padding:0 4pt;background:#000;color:#fff;display:grid;place-items:center;font:400 14pt/1 Lalezar,Cairo}
.lg{position:absolute;right:3mm;top:3mm;width:15mm}.lg svg{display:block;width:100%}
.qt{font-weight:800;font-size:12pt}
.qi{display:flex;flex-wrap:wrap;justify-content:center;gap:8pt;margin:6pt 0 2pt}.qi img{max-width:100%;max-height:62mm}
.chs{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:7pt 10pt;margin:8pt auto 2pt;max-width:165mm}
.chs .c{display:flex;align-items:center;justify-content:center;gap:6pt;border:1.6pt solid #000;background:#fff;box-shadow:2.6pt 2.6pt 0 var(--acc,#1f4fd8);padding:3pt 9pt;min-height:21pt;min-width:0}.chs .c .gt{min-width:0}
.chs .c img{max-height:30mm;max-width:100%;display:block;margin:0 auto}
.o{flex:none;width:15pt;height:15pt;border-radius:50%;background:#000;color:#fff;display:grid;place-items:center;font:800 8.5pt/1 Cairo,Arial}
.hlb{position:absolute;top:-1pt;left:50%;transform:translateX(-50%);display:inline-flex;align-items:center;gap:4pt;background:#000;color:#fff;font:400 9.5pt/1.5 Lalezar,Cairo;padding:0 8pt;border-radius:0 0 3pt 3pt}.gauge{width:13pt;height:8.5pt}
.q:has(.hlb) .qt{margin-top:9pt}
.mdlb{font:400 13pt/1.4 Lalezar,Cairo;color:#fff;background:#000;padding:0 9pt;border-radius:4pt;letter-spacing:.5pt;display:table;margin:0 auto 8pt}
.keyh{font:400 22pt Lalezar;margin:0 0 8pt;text-align:center}.kr{border:1.6pt solid #000;border-radius:3mm;padding:5pt 8pt;margin-bottom:6pt}.kr b{font:400 14pt Lalezar;display:block}.kr span{display:flex;flex-wrap:wrap;gap:2pt 12pt}.kr i{font-style:normal}
${plCoverCss('var(--acc)', 'var(--tint)', false)}
@media screen{body{background:#e9e9ee;padding:20px}.page{margin:0 auto 18px;box-shadow:0 4px 30px rgba(0,0,0,.2)}}
</style></head><body><div id="pages"></div><div id="flow">${flow}<div class="doc" data-cover="0">${keyHtml}</div></div>
<template id="covers">${covers.map((c) => `<div>${c}</div>`).join('')}</template>
<template id="frame">${K.o.wm ? '<div class="wm"><span>Mr Omar Abd Alhady</span><span>Mr Omar Abd Alhady</span></div>' : ''}<div class="frame"></div><main class="body"></main></template>
<script>
function paginate(){
  var flow=document.getElementById('flow'),out=document.getElementById('pages'),tpl=document.getElementById('frame'),cv=document.getElementById('covers').content.children;
  var cur=null,used=0,avail=0;
  function hOf(e){var cs=getComputedStyle(e);return e.getBoundingClientRect().height+parseFloat(cs.marginTop)+parseFloat(cs.marginBottom)}
  function newPage(){var f=tpl.content.cloneNode(true),pg=document.createElement('div');pg.className='page';pg.appendChild(f);out.appendChild(pg);cur=pg.querySelector('.body');used=0;if(!avail)avail=cur.getBoundingClientRect().height;}
  [].slice.call(flow.querySelectorAll('.doc')).forEach(function(doc){
    var blks=[].slice.call(doc.querySelectorAll('.blk'));if(!blks.length)return;
    if(doc.dataset.i!==undefined&&cv[doc.dataset.i]&&cv[doc.dataset.i].firstElementChild)out.appendChild(cv[doc.dataset.i].firstElementChild.cloneNode(true));
    var hs=blks.map(hOf);newPage();
    for(var i=0;i<blks.length;i++){var h=hs[i],need=h;if(blks[i].classList.contains('keep')&&i+1<blks.length)need+=hs[i+1];
      if(used>0&&used+need>avail+1)newPage();cur.appendChild(blks[i]);used+=h;}
  });
  flow.remove();
}
document.fonts.ready.then(function(){var imgs=[].slice.call(document.images);Promise.all(imgs.map(function(i){return i.complete?1:new Promise(function(r){i.onload=i.onerror=r})})).then(function(){paginate();setTimeout(function(){print()},300)})});
<\/script></body></html>`;
  w.document.open(); w.document.write(html); w.document.close();
}
window.printPaperModel = printPaperModel = function (i, mode) {
  const data = readPaperModels();
  const m = data && data.models && data.models[i];
  if (!m) { showToast('النموذج غير موجود — ولّد النماذج من جديد'); return; }
  const qs = resolvePaperModel(m);
  if (!qs.length) { showToast('أسئلة النموذج مش موجودة في البنك'); return; }
  const docs = mode === 'key' ? [] : [{ m, qs }];
  const keys = mode === 'questions' ? [] : [[m, qs]];
  plPrint(`${config.examTitle} - Model ${m.label}`, docs, keys);
};
window.printAllPaperModels = function () {
  const data = readPaperModels();
  if (!data || !data.models || !data.models.length) { showToast('ولّد النماذج الأول'); return; }
  plPrint(`${config.examTitle} - All models`, data.models.map((m) => ({ m, qs: resolvePaperModel(m) })), []);
};
window.printAllPaperKeys = printAllPaperKeys = function () {
  const data = readPaperModels();
  if (!data || !data.models || !data.models.length) { showToast('ولّد النماذج الأول'); return; }
  plPrint(`${config.examTitle} - Answer Keys`, [], data.models.map((m) => [m, resolvePaperModel(m)]));
};

/* model list: icon + short English labels */
window.renderPaperModels = renderPaperModels = function () {
  const box = document.getElementById('paperModelsList');
  if (!box) return;
  plRenderOpts();
  const data = readPaperModels();
  if (!data || !data.models || !data.models.length) { box.innerHTML = '<p class="pl-empty">—</p>'; return; }
  box.innerHTML = `<div class="pl-all"><button class="btn btn-primary btn-sm" onclick="printAllPaperModels()">🖨 All models</button><button class="btn btn-outline btn-sm" onclick="printAllPaperKeys()">🔑 All keys</button></div>` + data.models.map((m, i) => {
    const qs = resolvePaperModel(m), missing = m.ids.length - qs.length, mixed = m.ch && Object.keys(m.ch).length;
    return `<div class="q-bank-item"><div><span class="pl-mc" style="background:${plModelColor(m)[2]}"></span><strong>Model ${escapeXml(m.label)}</strong> <span class="badge-topic">${qs.length} Q</span>${mixed ? ' <span class="badge-topic">🔀</span>' : ''}${missing ? ` <span style="color:var(--danger,#dc2626);font-weight:700">⚠ ${missing}</span>` : ''}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" onclick="printPaperModel(${i},'questions')">📄 Paper</button><button class="btn btn-success btn-sm" onclick="printPaperModel(${i},'key')">🔑 Key</button><button class="btn btn-outline btn-sm" onclick="printPaperModel(${i},'both')">📄 Both</button></div></div>`;
  }).join('');
};
document.addEventListener('DOMContentLoaded', () => { try { renderPaperModels(); } catch (e) {} });
