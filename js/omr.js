/* =========================================================================
 * (24) Bubble answer sheet + grading from a phone photo (OMR), fully in the browser.
 * One sheet works for every paper model: the student shades the model number and
 * their code. Four black corner squares let the photo be read at any angle.
 * ========================================================================= */

const OMR = {
  PAGE_W: 210, PAGE_H: 297,
  FID: [[12, 12], [198, 12], [12, 285], [198, 285]],   // corner square centres (mm)
  FID_SIZE: 8,
  R: 2.6,                                               // bubble radius (mm)
  LETTERS: ['A', 'B', 'C', 'D'],
  CODE_LETTERS: ['B', 'C', 'T'],
  CODE_DIGITS: 5,
  ROWS_PER_COL: 20,
  MAX_Q: 80,
  MAX_MODELS: 10
};

/* ---------- geometry of the sheet (all in mm, left to right) ---------- */
OMR.n = 40;                                   // questions on the current sheet (set before build / read)
OMR.GRID_TOP = 134;
OMR.GRID_BOTTOM = 276;
function omrRows(n) { return Math.max(10, Math.min(OMR.ROWS_PER_COL, Math.ceil((n || OMR.n) / 4))); }
function omrRowH(n) { return Math.min(9, (OMR.GRID_BOTTOM - OMR.GRID_TOP) / omrRows(n)); }
function omrModelBubble(i) { return [27 + i * 8, 64]; }                // model 1..10
function omrCodeLetterBubble(i) { return [128, 65 + i * 5.4]; }        // B C T
function omrCodeDigitBubble(col, d) { return [140 + col * 9, 65 + d * 5.4]; }
function omrColX(c) { return 19 + c * 43.5; }
function omrQuestionBubble(qIndex, k) {
  const rows = omrRows();
  const c = Math.floor(qIndex / rows);
  const r = qIndex % rows;
  return [omrColX(c) + 14 + k * 7.8, OMR.GRID_TOP + omrRowH() * (r + 0.5)];
}

/* ---------- printable sheet ---------- */
function buildBubbleSheetSvg(qCount, modelCount) {
  const n = Math.max(1, Math.min(OMR.MAX_Q, qCount));
  OMR.n = n;
  const m = Math.max(1, Math.min(OMR.MAX_MODELS, modelCount || 1));
  const R = OMR.R;
  const rows = omrRows(n), rowH = omrRowH(n);
  const P = [];
  const F = 'font-family="Arial, Helvetica, sans-serif"';
  const bubble = (x, y, label, labelInside) => `<circle cx="${x}" cy="${y}" r="${R}" fill="#fff" stroke="#1f2937" stroke-width="0.3"/>` +
    (labelInside ? `<text x="${x}" y="${y + 0.95}" font-size="2.5" text-anchor="middle" fill="#6b7280" ${F}>${label}</text>` : '');
  const pill = (x, y, w, h, text, fill = '#4f6ef7', size = 3.8) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.8" fill="${fill}"/><text x="${x + w / 2}" y="${y + h / 2 + size * 0.36}" font-size="${size}" font-weight="700" fill="#fff" text-anchor="middle" ${F}>${text}</text>`;
  const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.8" fill="#eef1f6" stroke="#8aa2ff" stroke-width="0.4"/>`;

  P.push(`<defs><linearGradient id="gb" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#4f6ef7"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs>`);
  OMR.FID.forEach(([cx, cy]) => {
    const h = OMR.FID_SIZE / 2;
    P.push(`<rect x="${cx - h}" y="${cy - h}" width="${OMR.FID_SIZE}" height="${OMR.FID_SIZE}" fill="#000"/>`);
  });

  // header
  P.push(`<rect x="19" y="17" width="172" height="31" rx="4" fill="none" stroke="url(#gb)" stroke-width="0.7"/>`);
  P.push(pill(23, 20, 18, 7, 'Name :')); P.push(box(43, 20, 68, 7));
  P.push(pill(23, 29.5, 18, 7, 'ID :')); P.push(box(43, 29.5, 30, 7));
  P.push(pill(76, 29.5, 18, 7, 'Group :')); P.push(box(96, 29.5, 15, 7));
  P.push(pill(23, 39, 18, 6.5, 'Score :', '#111827', 3.6)); P.push(box(43, 39, 20, 6.5));
  P.push(`<text x="187" y="25" font-size="4.4" font-weight="700" text-anchor="end" fill="#4338ca" ${F}>${escapeXml(config.examTitle || 'Exam')}</text>`);
  P.push(`<text x="187" y="31" font-size="3" text-anchor="end" fill="#475569" ${F}>${escapeXml(config.brandName || '')}</text>`);
  P.push(`<text x="187" y="38" font-size="3.2" font-weight="700" text-anchor="end" fill="#111827" ${F}>Answer Sheet  •  ${n} Questions</text>`);

  P.push(`<line x1="19" y1="52" x2="191" y2="52" stroke="#111" stroke-width="0.5" stroke-dasharray="3 2"/>`);

  // model block (left)
  P.push(`<text x="23" y="58.5" font-size="3.6" font-weight="700" fill="#111827" ${F}>Model No. (shade one)</text>`);
  for (let i = 0; i < m; i++) { const [x, y] = omrModelBubble(i); P.push(bubble(x, y, String(i + 1), true)); }
  P.push(`<text x="23" y="77" font-size="2.9" fill="#334155" ${F}>• Shade each circle completely with a blue or black pen.</text>`);
  P.push(`<text x="23" y="82" font-size="2.9" fill="#334155" ${F}>• One answer only per question. Do not write on the black squares.</text>`);
  P.push(`<text x="23" y="87" font-size="2.9" fill="#334155" ${F}>• Student code: the letter, then the digits from the left</text>`);
  P.push(`<text x="26" y="91.5" font-size="2.9" fill="#334155" ${F}>(T173 = T 0 0 1 7 3).</text>`);
  P.push(`<text x="23" y="99" font-size="2.9" fill="#334155" ${F}>Example:</text>`);
  P.push(`<circle cx="40" cy="98" r="${R}" fill="#111"/><text x="45" y="99" font-size="2.9" fill="#059669" ${F}>correct</text>`);
  P.push(`<circle cx="62" cy="98" r="${R}" fill="#fff" stroke="#1f2937" stroke-width="0.3"/><path d="M60.4 96.4 L63.6 99.6 M63.6 96.4 L60.4 99.6" stroke="#111" stroke-width="0.5"/><text x="67" y="99" font-size="2.9" fill="#dc2626" ${F}>wrong</text>`);

  // code block (right)
  P.push(`<rect x="121" y="56" width="66" height="64" rx="2.5" fill="none" stroke="url(#gb)" stroke-width="0.5"/>`);
  P.push(`<text x="154" y="60.5" font-size="3.4" font-weight="700" text-anchor="middle" fill="#111827" ${F}>Student Code</text>`);
  OMR.CODE_LETTERS.forEach((L, i) => { const [x, y] = omrCodeLetterBubble(i); P.push(bubble(x, y, L, true)); });
  for (let c = 0; c < OMR.CODE_DIGITS; c++) {
    for (let d = 0; d < 10; d++) { const [x, y] = omrCodeDigitBubble(c, d); P.push(bubble(x, y, String(d), true)); }
  }

  P.push(`<line x1="19" y1="123" x2="191" y2="123" stroke="#111" stroke-width="0.5" stroke-dasharray="3 2"/>`);
  P.push(`<rect x="68" y="125" width="74" height="7" rx="3.5" fill="#4f46e5"/><text x="105" y="129.9" font-size="4" font-weight="700" fill="#fff" text-anchor="middle" ${F}>Multiple Choice Questions</text>`);

  // answer grid: 4 columns, numbering top to bottom, left to right
  const cols = Math.ceil(n / rows);
  for (let c = 0; c < cols; c++) {
    const x0 = omrColX(c);
    const inCol = Math.min(rows, n - c * rows);
    P.push(`<rect x="${x0 - 1}" y="${OMR.GRID_TOP - 0.8}" width="42" height="${inCol * rowH + 1.6}" rx="2" fill="none" stroke="url(#gb)" stroke-width="0.5"/>`);
    for (let r = 0; r < inCol; r++) {
      const q = c * rows + r;
      const yTop = OMR.GRID_TOP + r * rowH;
      const yMid = yTop + rowH / 2;
      if (r % 2 === 1) P.push(`<rect x="${x0}" y="${yTop}" width="40" height="${rowH}" fill="#f5f3ff"/>`);
      P.push(`<rect x="${x0 + 0.6}" y="${yMid - 2.4}" width="7.2" height="4.8" rx="1" fill="#8b5cf6"/>`);
      P.push(`<text x="${x0 + 4.2}" y="${yMid + 1.1}" font-size="3" font-weight="700" fill="#fff" text-anchor="middle" ${F}>${q + 1}</text>`);
      ['a', 'b', 'c', 'd'].forEach((L, k) => {
        const [x, y] = omrQuestionBubble(q, k);
        P.push(bubble(x, y, L, true));
      });
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297">${P.join('')}</svg>`;
}

function getPaperSheetSize() {
  const data = typeof readPaperModels === 'function' ? readPaperModels() : null;
  const models = (data && data.models) || [];
  const qCount = models.length ? Math.max(...models.map((m) => m.ids.length)) : getEffectiveExamQuestionCount();
  return { qCount, modelCount: Math.max(1, models.length) };
}

function printBubbleSheet() {
  const { qCount, modelCount } = getPaperSheetSize();
  if (qCount > OMR.MAX_Q) showToast(`ورقة الإجابة بتشيل ${OMR.MAX_Q} سؤال بس — الامتحان فيه ${qCount}`);
  if (modelCount > OMR.MAX_MODELS) showToast(`ورقة الإجابة بتشيل ${OMR.MAX_MODELS} نماذج بس`);
  const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>ورقة الإجابة - ${escapeXml(config.examTitle)}</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700&display=swap" rel="stylesheet">
<style>@page{size:A4;margin:0}html,body{margin:0;padding:0}svg{display:block}</style></head>
<body>${buildBubbleSheetSvg(qCount, modelCount)}
<script>window.addEventListener('load',function(){setTimeout(function(){window.print()},400)});<\/script></body></html>`;
  const w = window.open('', '_blank');
  if (!w) { showToast('المتصفح منع النافذة المنبثقة — اسمح بها ثم أعد المحاولة'); return; }
  w.document.open(); w.document.write(html); w.document.close();
}

/* ---------- image processing ---------- */
function omrLoadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('الصورة مش واضحة أو مش مدعومة')); };
    img.src = url;
  });
}

function omrOtsu(gray) {
  const hist = new Array(256).fill(0);
  for (let i = 0; i < gray.length; i++) hist[gray[i]]++;
  const total = gray.length;
  let sum = 0;
  for (let t = 0; t < 256; t++) sum += t * hist[t];
  let sumB = 0, wB = 0, best = 0, thr = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t]; if (!wB) continue;
    const wF = total - wB; if (!wF) break;
    sumB += t * hist[t];
    const mB = sumB / wB, mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) * (mB - mF);
    if (between > best) { best = between; thr = t; }
  }
  return thr;
}

function omrPercentile(gray, p) {
  const hist = new Array(256).fill(0);
  for (let i = 0; i < gray.length; i += 7) hist[gray[i]]++;
  const total = hist.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (let t = 0; t < 256; t++) { acc += hist[t]; if (acc >= total * p) return t; }
  return 255;
}

function omrFindFiducials(gray, w, h) {
  // Local threshold: a pixel is "ink" when clearly darker than the paper.
  const thr = Math.min(omrOtsu(gray), 110);
  const seen = new Uint8Array(w * h);
  const comps = [];
  const minSide = Math.min(w, h);
  const stack = new Int32Array(w * h);
  for (let start = 0; start < w * h; start++) {
    if (seen[start] || gray[start] > thr) continue;
    let sp = 0; stack[sp++] = start; seen[start] = 1;
    let gsum = 0;
    let area = 0, sx = 0, sy = 0, minX = w, maxX = 0, minY = h, maxY = 0, touches = false;
    while (sp) {
      const p = stack[--sp];
      const x = p % w, y = (p / w) | 0;
      area++; sx += x; sy += y; gsum += gray[p];
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) touches = true;
      if (x > 0) { const q = p - 1; if (!seen[q] && gray[q] <= thr) { seen[q] = 1; stack[sp++] = q; } }
      if (x < w - 1) { const q = p + 1; if (!seen[q] && gray[q] <= thr) { seen[q] = 1; stack[sp++] = q; } }
      if (y > 0) { const q = p - w; if (!seen[q] && gray[q] <= thr) { seen[q] = 1; stack[sp++] = q; } }
      if (y < h - 1) { const q = p + w; if (!seen[q] && gray[q] <= thr) { seen[q] = 1; stack[sp++] = q; } }
    }
    if (touches) continue;
    const bw = maxX - minX + 1, bh = maxY - minY + 1;
    if (bw < minSide * 0.012 || bh < minSide * 0.012 || bw > minSide * 0.2 || bh > minSide * 0.2) continue;
    const aspect = bw / bh;
    const fill = area / (bw * bh);
    if (aspect < 0.6 || aspect > 1.65 || fill < 0.8) continue;
    comps.push({ cx: sx / area, cy: sy / area, area, size: Math.sqrt(area), fill, mean: gsum / area });
  }
  if (comps.length < 4) return null;
  const darkest = Math.min(...comps.map((c) => c.mean));
  const dark = comps.filter((c) => c.mean <= darkest + 40);
  if (dark.length < 4) return null;
  const maxSize = Math.max(...dark.map((c) => c.size));
  const big = dark.filter((c) => c.size >= maxSize * 0.6);
  if (big.length < 4) return null;
  const corners = [[0, 0], [w, 0], [0, h], [w, h]];
  const picked = corners.map(([X, Y]) => {
    let best = null, bd = Infinity;
    big.forEach((c) => { const d = (c.cx - X) ** 2 + (c.cy - Y) ** 2; if (d < bd) { bd = d; best = c; } });
    return best;
  });
  if (new Set(picked).size < 4) return null;
  // sanity: the four must span most of the photo of the sheet
  const spanX = Math.abs(picked[1].cx - picked[0].cx), spanY = Math.abs(picked[2].cy - picked[0].cy);
  if (spanX < w * 0.3 || spanY < h * 0.3) return null;
  return picked;
}

function omrHomography(src, dst) {
  // Solve for H (8 unknowns) mapping src[i] -> dst[i]
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i], [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  const n = 8;
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    [A[c], A[piv]] = [A[piv], A[c]]; [b[c], b[piv]] = [b[piv], b[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k < n; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  const h = b.map((v, i) => v / A[i][i]);
  return (x, y) => {
    const d = h[6] * x + h[7] * y + 1;
    return [(h[0] * x + h[1] * y + h[2]) / d, (h[3] * x + h[4] * y + h[5]) / d];
  };
}

async function omrProcessFile(file) {
  const img = await omrLoadImage(file);
  const maxDim = 1700;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const rgba = ctx.getImageData(0, 0, w, h).data;
  const gray = new Uint8Array(w * h);
  for (let i = 0, j = 0; i < rgba.length; i += 4, j++) gray[j] = (rgba[i] * 299 + rgba[i + 1] * 587 + rgba[i + 2] * 114) / 1000;

  const fids = omrFindFiducials(gray, w, h);
  if (!fids) throw new Error('مش لاقي المربعات السودا الأربعة في أركان الورقة. صوّر الورقة كلها من فوق وفي إضاءة كويسة.');
  const map = omrHomography(OMR.FID, fids.map((f) => [f.cx, f.cy]));

  const white = omrPercentile(gray, 0.9);
  const black = Math.min(...fids.map((f) => {
    const [x, y] = [Math.round(f.cx), Math.round(f.cy)];
    return gray[y * w + x];
  }));
  const span = Math.max(40, white - black);

  const sample = (mx, my) => {
    const rr = OMR.R * 0.55;
    let sum = 0, cnt = 0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 4) continue;
        const [px, py] = map(mx + (dx / 2) * rr, my + (dy / 2) * rr);
        const ix = Math.round(px), iy = Math.round(py);
        if (ix < 0 || iy < 0 || ix >= w || iy >= h) continue;
        sum += gray[iy * w + ix]; cnt++;
      }
    }
    const mean = cnt ? sum / cnt : 255;
    return Math.max(0, Math.min(1, (white - mean) / span));
  };

  const pick = (fills) => {
    const idx = fills.map((f, i) => [f, i]).sort((a, b) => b[0] - a[0]);
    const [top, second] = [idx[0], idx[1] || [0, -1]];
    if (top[0] < 0.35) return { choice: -1, state: 'blank' };
    if (second[0] >= 0.35 && second[0] > top[0] * 0.7) return { choice: -1, state: 'multi' };
    return { choice: top[1], state: 'ok' };
  };

  const { qCount, modelCount } = getPaperSheetSize();
  const n = Math.min(OMR.MAX_Q, qCount);
  OMR.n = n;
  const m = Math.min(OMR.MAX_MODELS, modelCount);

  const modelFills = Array.from({ length: m }, (_, i) => sample(...omrModelBubble(i)));
  const modelPick = m === 1 ? { choice: 0, state: 'ok' } : pick(modelFills);

  const letterPick = pick(OMR.CODE_LETTERS.map((_, i) => sample(...omrCodeLetterBubble(i))));
  const digits = [];
  let codeOk = letterPick.state === 'ok';
  for (let c = 0; c < OMR.CODE_DIGITS; c++) {
    const p = pick(Array.from({ length: 10 }, (_, d) => sample(...omrCodeDigitBubble(c, d))));
    if (p.state === 'ok') digits.push(String(p.choice));
    else if (p.state === 'blank') digits.push('');
    else { digits.push('?'); codeOk = false; }
  }
  const digitStr = digits.join('').replace(/^0+(?=\d)/, '');
  const code = codeOk && digitStr && !digitStr.includes('?') ? OMR.CODE_LETTERS[letterPick.choice] + digitStr : '';

  const answers = [];
  for (let q = 0; q < n; q++) {
    const fills = OMR.LETTERS.map((_, k) => sample(...omrQuestionBubble(q, k)));
    const p = pick(fills);
    answers.push(p.state === 'ok' ? OMR.LETTERS[p.choice] : (p.state === 'multi' ? '*' : ''));
  }

  return { canvas, map, answers, model: modelPick.state === 'ok' ? modelPick.choice + 1 : 0, code, fileName: file.name };
}

/* ---------- grading + overlay ---------- */
function omrGrade(sheet) {
  const data = typeof readPaperModels === 'function' ? readPaperModels() : null;
  const models = (data && data.models) || [];
  const m = models[sheet.model - 1];
  if (!m) return { score: 0, max: 0, items: [], ok: false };
  const qs = resolvePaperModel(m);
  let score = 0, max = 0;
  const items = qs.map((q, i) => {
    const pts = Number(q.points || 1);
    const sel = sheet.answers[i] || '';
    const isCorrect = sel && sel === q.correct;
    max += pts; if (isCorrect) score += pts;
    return { number: i + 1, selected: sel, correct: q.correct, isCorrect, questionId: q.id };
  });
  return { score, max, items, ok: true };
}

function omrDrawOverlay(sheet, grade) {
  OMR.n = Math.min(OMR.MAX_Q, getPaperSheetSize().qCount);
  const src = sheet.canvas;
  const c = document.createElement('canvas');
  c.width = src.width; c.height = src.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(src, 0, 0);
  const pxPerMm = Math.hypot(...[0, 1].map((k) => sheet.map(10, 10)[k] - sheet.map(11, 10)[k]));
  const ring = (mx, my, color) => {
    const [x, y] = sheet.map(mx, my);
    ctx.beginPath(); ctx.arc(x, y, OMR.R * pxPerMm * 1.25, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(2, pxPerMm * 0.6); ctx.strokeStyle = color; ctx.stroke();
  };
  if (grade.ok) {
    grade.items.forEach((it, i) => {
      const k = OMR.LETTERS.indexOf(it.correct);
      const s = OMR.LETTERS.indexOf(it.selected);
      if (it.isCorrect) ring(...omrQuestionBubble(i, s), '#16a34a');
      else {
        if (s >= 0) ring(...omrQuestionBubble(i, s), '#dc2626');
        if (k >= 0) ring(...omrQuestionBubble(i, k), '#2563eb');
      }
    });
  }
  if (sheet.model) ring(...omrModelBubble(sheet.model - 1), '#7c3aed');
  return c;
}

/* ---------- storage of paper results ---------- */
const OMR_RESULTS_KEY = 'smart_exam_paper_results_v1';
function readPaperResults() {
  try { return (JSON.parse(localStorage.getItem(OMR_RESULTS_KEY) || '{}'))[paperStoreKey()] || []; } catch (e) { return []; }
}
function writePaperResults(list) {
  try {
    const all = JSON.parse(localStorage.getItem(OMR_RESULTS_KEY) || '{}');
    all[paperStoreKey()] = list;
    localStorage.setItem(OMR_RESULTS_KEY, JSON.stringify(all));
  } catch (e) {}
}

/* ---------- UI ---------- */
let omrSheets = [];

function openOmrModal() {
  const data = typeof readPaperModels === 'function' ? readPaperModels() : null;
  if (!data || !data.models || !data.models.length) { showToast('ولّد النماذج الورقية الأول'); return; }
  omrSheets = [];
  document.getElementById('omrSheetsBox').innerHTML = '';
  renderPaperResults();
  document.getElementById('omrModal').classList.add('open');
}
function closeOmrModal() { document.getElementById('omrModal').classList.remove('open'); }

async function handleOmrFiles(event) {
  const files = Array.from(event.target.files || []);
  event.target.value = '';
  if (!files.length) return;
  const status = document.getElementById('omrBatchStatus');
  const autoSave = document.getElementById('omrAutoSave').checked;
  const box = document.getElementById('omrSheetsBox');
  const ready = [];
  let review = 0, failed = 0;
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    status.textContent = `جاري تصحيح ${i + 1} من ${files.length}...`;
    const id = `omr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const holder = document.createElement('div');
    holder.className = 'omr-sheet';
    holder.id = id;
    holder.innerHTML = `<p style="color: var(--text-muted);">جاري قراءة ${escapeXml(f.name)}...</p>`;
    box.prepend(holder);
    try {
      const sheet = await omrProcessFile(f);
      sheet.id = id;
      omrFillFromDirectory(sheet);
      omrSheets.push(sheet);
      const problem = omrSheetProblem(sheet);
      sheet.problem = problem;
      if (!problem && autoSave) { omrSaveLocal(sheet); ready.push(sheet); }
      else if (problem) review++;
      renderOmrSheet(sheet);
    } catch (e) {
      failed++;
      holder.innerHTML = `<p style="color: #dc2626; font-weight: 700;">${escapeXml(f.name)}: ${escapeXml(e.message)}</p>`;
    }
    await new Promise((r) => setTimeout(r, 0));
  }
  let msg = `خلص: ${files.length} ورقة`;
  if (autoSave) msg += ` • اتحفظ ${ready.length}`;
  if (review) msg += ` • ${review} محتاجين مراجعة منك (تحت باللون الأصفر)`;
  if (failed) msg += ` • ${failed} صورة مش واضحة`;
  status.textContent = msg + (ready.length ? ' • جاري الرفع على شيت النتائج...' : '');
  if (ready.length) {
    const ok = await omrUploadToSheet(ready);
    status.textContent = msg + (ok ? ' • اترفعوا على شيت النتائج ✓' : ' • اتحفظوا على الجهاز بس (تعذر الرفع على الشيت)');
  }
}

function omrFillFromDirectory(sheet) {
  const sms = sheet.code && typeof smsLookup === 'function' ? smsLookup(sheet.code) : null;
  if (sms) {
    sheet.name = sheet.name || sms.name;
    sheet.group = sheet.group || sms.group;
    sheet.phone = sms.studentPhone || '';
  }
}

// '' when the sheet can be saved without a human look
function omrSheetProblem(sheet) {
  if (!sheet.code) return 'الكود مش واضح';
  if (!sheet.model) return 'رقم النموذج مش واضح';
  const dir = typeof readSmsDirectory === 'function' ? readSmsDirectory() : null;
  if (dir && dir.students && !dir.students[sheet.code]) return 'الكود مش موجود في Student Management';
  if (readPaperResults().some((r) => r.studentId === sheet.code) || omrSheets.some((x) => x !== sheet && x.code === sheet.code && x.saved)) return 'الكود ده اتصحح قبل كده';
  return '';
}

function omrBuildServerRecord(sheet) {
  const grade = omrGrade(sheet);
  const data = readPaperModels();
  const answers = {};
  grade.items.forEach((it) => { answers[it.questionId] = { selected: it.selected && it.selected !== '*' ? it.selected : 'NO_ANSWER', questionNumber: it.number }; });
  return {
    studentId: sheet.code,
    studentName: sheet.name || '',
    groupName: sheet.group || '',
    phone: sheet.phone || '',
    model: data.models[sheet.model - 1].label,
    score: grade.score,
    totalQuestions: grade.max,
    answers,
    questionOrder: grade.items.map((it) => it.questionId)
  };
}

async function omrUploadToSheet(sheets) {
  if (!config.scriptUrl || !config.examCode) return false;
  try {
    for (let i = 0; i < sheets.length; i += 25) {
      const part = sheets.slice(i, i + 25);
      const res = await fetch(config.scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'savePaperResults', token: getAdminToken(), examCode: config.examCode, examTitle: config.examTitle, results: part.map(omrBuildServerRecord) })
      });
      const data = await res.json();
      if (handleAuthError(data)) return false;
      if (!data.success) return false;
      part.forEach((s) => { s.uploaded = true; renderOmrSheet(s); });
    }
    if (typeof fetchResultsFromSheet === 'function') fetchResultsFromSheet();
    return true;
  } catch (e) {
    return false;
  }
}

function renderOmrSheet(sheet) {
  const holder = document.getElementById(sheet.id);
  if (!holder) return;
  const data = readPaperModels();
  const grade = omrGrade(sheet);
  const sms = sheet.code && typeof smsLookup === 'function' ? smsLookup(sheet.code) : null;
  if (sms && !sheet.name) { sheet.name = sms.name; sheet.group = sms.group; sheet.phone = sms.studentPhone || ''; }
  const overlay = omrDrawOverlay(sheet, grade);
  const thumb = overlay.toDataURL('image/jpeg', 0.8);
  const modelOptions = data.models.map((m, i) => `<option value="${i + 1}" ${sheet.model === i + 1 ? 'selected' : ''}>نموذج ${escapeXml(m.label)}</option>`).join('');
  const blanks = sheet.answers.slice(0, grade.items.length).filter((a) => !a).length;
  const multi = sheet.answers.slice(0, grade.items.length).filter((a) => a === '*').length;
  holder.classList.toggle('needs-review', !!sheet.problem);
  holder.innerHTML = `
    <img src="${thumb}" alt="" onclick="openZoomSrc(this.src)" />
    <div class="omr-info">
      <div class="grid-3" style="margin-bottom: 6px;">
        <div class="form-group" style="margin-bottom: 0;"><label class="field-label">كود الطالب</label>
          <input type="text" value="${escapeXml(sheet.code || '')}" style="direction: ltr;" placeholder="T173" oninput="omrSetField('${sheet.id}', 'code', this.value)" /></div>
        <div class="form-group" style="margin-bottom: 0;"><label class="field-label">الاسم</label>
          <input type="text" value="${escapeXml(sheet.name || '')}" oninput="omrSetField('${sheet.id}', 'name', this.value)" /></div>
        <div class="form-group" style="margin-bottom: 0;"><label class="field-label">النموذج</label>
          <select onchange="omrSetField('${sheet.id}', 'model', Number(this.value))"><option value="0" ${!sheet.model ? 'selected' : ''}>غير محدد</option>${modelOptions}</select></div>
      </div>
      <div style="font-weight: 800; font-size: 1.05rem;">${grade.ok ? `الدرجة: ${grade.score} / ${grade.max}` : 'اختار النموذج عشان يتصحح'}</div>
      <div style="font-size: 0.82rem; color: var(--text-muted);">${blanks ? `${blanks} سؤال فاضي • ` : ''}${multi ? `${multi} سؤال متظلل فيه أكتر من إجابة • ` : ''}أخضر = صح، أحمر = إجابة الطالب الغلط، أزرق = الإجابة الصح</div>
      ${sheet.problem ? `<div style="font-size: 0.85rem; color: #b45309; font-weight: 800;">محتاج مراجعة: ${escapeXml(sheet.problem)} — صحّحه واضغط حفظ.</div>` : ''}
      ${sheet.uploaded ? '<div style="font-size: 0.85rem; color: #059669; font-weight: 800;">اترفع على شيت النتائج ✓</div>' : ''}
      <div style="display: flex; gap: 8px; margin-top: 8px; flex-wrap: wrap;">
        <button class="btn btn-success btn-sm" ${grade.ok ? '' : 'disabled'} onclick="omrSaveSheet('${sheet.id}')">${sheet.saved ? 'تم الحفظ ✓ (حفظ تاني)' : 'حفظ النتيجة'}</button>
        <button class="btn btn-outline btn-sm" onclick="omrDiscardSheet('${sheet.id}')">شيل</button>
      </div>
    </div>`;
}

function omrSetField(id, field, value) {
  const s = omrSheets.find((x) => x.id === id);
  if (!s) return;
  if (field === 'code') {
    s.code = String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const sms = typeof smsLookup === 'function' ? smsLookup(s.code) : null;
    if (sms) { s.name = sms.name; s.group = sms.group; s.phone = sms.studentPhone || ''; renderOmrSheet(s); }
    return;
  }
  s[field] = value;
  if (field === 'model') renderOmrSheet(s);
}

function omrSaveLocal(s) {
  const grade = omrGrade(s);
  const list = readPaperResults().filter((r) => r.studentId !== s.code);
  const data = readPaperModels();
  list.push({
    studentId: s.code,
    studentName: s.name || '',
    groupName: s.group || '',
    model: data.models[s.model - 1].label,
    score: grade.score,
    max: grade.max,
    percentage: grade.max ? Math.round((grade.score / grade.max) * 100) : 0,
    answers: grade.items.map((it) => it.selected || '-').join(''),
    savedAt: Date.now()
  });
  writePaperResults(list);
  s.saved = true;
  renderPaperResults();
}

async function omrSaveSheet(id) {
  const s = omrSheets.find((x) => x.id === id);
  if (!s) return;
  const grade = omrGrade(s);
  if (!grade.ok) { showToast('اختار النموذج الأول'); return; }
  if (!s.code) { showToast('اكتب كود الطالب الأول'); return; }
  s.problem = '';
  omrSaveLocal(s);
  renderOmrSheet(s);
  const ok = await omrUploadToSheet([s]);
  showToast(ok ? `اتحفظت نتيجة ${s.code} على شيت النتائج ✓` : `اتحفظت نتيجة ${s.code} على الجهاز بس — تعذر الرفع على الشيت`);
}

function omrDiscardSheet(id) {
  omrSheets = omrSheets.filter((x) => x.id !== id);
  const el = document.getElementById(id);
  if (el) el.remove();
}

function renderPaperResults() {
  const box = document.getElementById('omrResultsBox');
  if (!box) return;
  const list = readPaperResults().sort((a, b) => String(a.studentId).localeCompare(String(b.studentId), 'en', { numeric: true }));
  if (!list.length) { box.innerHTML = '<p style="color: var(--text-muted); font-size: 0.85rem;">لسه مفيش نتايج ورقية محفوظة.</p>'; return; }
  box.innerHTML = `<div class="table-wrap"><table><thead><tr><th>الكود</th><th>الاسم</th><th>المجموعة</th><th>النموذج</th><th>الدرجة</th><th>النسبة</th><th></th></tr></thead><tbody>
    ${list.map((r) => `<tr><td><strong>${escapeXml(r.studentId)}</strong></td><td>${escapeXml(r.studentName)}</td><td>${escapeXml(r.groupName)}</td><td>${escapeXml(r.model)}</td>
      <td>${r.score} / ${r.max}</td><td><span class="${r.percentage >= 50 ? 'badge-pass' : 'badge-fail'}">${r.percentage}%</span></td>
      <td><button class="btn btn-danger btn-sm" onclick="deletePaperResult('${escapeXml(r.studentId)}')">حذف</button></td></tr>`).join('')}
  </tbody></table></div>`;
}

function deletePaperResult(code) {
  writePaperResults(readPaperResults().filter((r) => r.studentId !== code));
  renderPaperResults();
}

function exportPaperResultsExcel() {
  const list = readPaperResults();
  if (!list.length) { showToast('مفيش نتايج ورقية'); return; }
  if (typeof XLSX === 'undefined') { showToast('مكتبة Excel ما اتحملتش — اتأكد من النت'); return; }
  const rows = list.map((r) => ({
    'كود الطالب': r.studentId, 'الاسم': r.studentName, 'المجموعة': r.groupName, 'النموذج': r.model,
    'الدرجة': r.score, 'من': r.max, 'النسبة %': r.percentage, 'الإجابات': r.answers
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'نتائج الورق');
  XLSX.writeFile(wb, `${(config.examTitle || 'exam').replace(/[\\/:*?"<>|]/g, '_')} - نتائج الورق.xlsx`);
}
