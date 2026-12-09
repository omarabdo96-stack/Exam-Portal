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
  /* v6: Ink & Cobalt look (black ink frames, hard cobalt shadows, Lalezar titles).
     Every bubble / corner square keeps the exact position the scanner reads. */
  const n = Math.max(1, Math.min(OMR.MAX_Q, qCount));
  OMR.n = n;
  const m = Math.max(1, Math.min(OMR.MAX_MODELS, modelCount || 1));
  const R = OMR.R, INK = '#111', BLUE = '#1f4fd8', TINT = '#eef2ff';
  const rows = omrRows(n), rowH = omrRowH(n);
  const P = [];
  const F = 'font-family="Cairo, Arial, Helvetica, sans-serif"';
  const FL = 'font-family="Lalezar, Cairo, Arial, sans-serif"';
  const bubble = (x, y, label) => `<circle cx="${x}" cy="${y}" r="${R}" fill="#fff" stroke="${INK}" stroke-width="0.32"/>` +
    `<text x="${x}" y="${y + 0.9}" font-size="2.4" text-anchor="middle" fill="#9aa0aa" ${F}>${label}</text>`;
  const frame = (x, y, w, h, sh = 1.4, sw = 0.6) => `<rect x="${x + sh}" y="${y + sh}" width="${w}" height="${h}" fill="${BLUE}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${INK}" stroke-width="${sw}"/>`;
  const tag = (x, y, w, text, fill = INK, size = 3.6) => `<g transform="translate(${x} ${y}) skewX(-6)"><rect x="0" y="0" width="${w}" height="6" fill="${fill}"/><text x="${w / 2}" y="4.35" font-size="${size}" fill="#fff" text-anchor="middle" ${FL}>${text}</text></g>`;
  const line = (x, y, w) => `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="${INK}" stroke-width="0.45"/>`;

  OMR.FID.forEach(([cx, cy]) => {
    const h = OMR.FID_SIZE / 2;
    P.push(`<rect x="${cx - h}" y="${cy - h}" width="${OMR.FID_SIZE}" height="${OMR.FID_SIZE}" fill="#000"/>`);
  });

  // header
  P.push(frame(19, 17, 172, 31));
  P.push(tag(23, 19.5, 17, 'NAME')); P.push(line(43, 25.5, 66));
  P.push(tag(23, 27.6, 17, 'GROUP')); P.push(line(43, 33.6, 24));
  P.push(tag(70, 27.6, 10, 'ID')); P.push(line(83, 33.6, 26));
  P.push(tag(23, 35.7, 17, 'SCORE', BLUE)); P.push(`<rect x="43" y="35.5" width="22" height="6.4" fill="#fff" stroke="${INK}" stroke-width="0.45"/>`);
  P.push(`<text x="70" y="41.2" font-size="3" font-weight="800" fill="#5b5f6a" ${F}>Date</text>`); P.push(`<line x1="78" y1="41.6" x2="109" y2="41.6" stroke="#5b5f6a" stroke-width="0.3"/>`);
  P.push(`<text x="186" y="26" font-size="6.2" text-anchor="end" fill="${INK}" ${FL}>${escapeXml(config.examTitle || 'Exam')}</text>`);
  P.push(`<text x="186" y="33" font-size="3.3" font-weight="800" text-anchor="end" fill="#5b5f6a" ${F}>Answer Sheet · ${n} Questions</text>`);
  P.push(`<text x="186" y="43.5" font-size="5.4" text-anchor="end" fill="${BLUE}" ${FL}>Mr Omar Abd Alhady</text>`);

  // model block (left)
  P.push(tag(23, 54.5, 34, 'MODEL NO.'));
  P.push(`<text x="60" y="59" font-size="2.9" font-weight="700" fill="#5b5f6a" ${F}>shade one</text>`);
  for (let i = 0; i < m; i++) { const [x, y] = omrModelBubble(i); P.push(bubble(x, y, String(i + 1))); }
  P.push(`<text x="23" y="77" font-size="2.9" font-weight="700" fill="${INK}" ${F}>• Shade each circle fully with a blue or black pen.</text>`);
  P.push(`<text x="23" y="82" font-size="2.9" font-weight="700" fill="${INK}" ${F}>• One answer per question. Keep the black squares clean.</text>`);
  P.push(`<text x="23" y="87" font-size="2.9" font-weight="700" fill="${INK}" ${F}>• Code: the letter, then 5 digits from the left</text>`);
  P.push(`<text x="26" y="91.5" font-size="2.9" font-weight="700" fill="${INK}" ${F}>(T173 = T 0 0 1 7 3).</text>`);
  P.push(`<text x="23" y="99" font-size="2.9" font-weight="700" fill="${INK}" ${F}>Example:</text>`);
  P.push(`<circle cx="40" cy="98" r="${R}" fill="${INK}"/><text x="45" y="99" font-size="2.9" font-weight="800" fill="#0f9d58" ${F}>right</text>`);
  P.push(`<circle cx="62" cy="98" r="${R}" fill="#fff" stroke="${INK}" stroke-width="0.32"/><path d="M60.4 96.4 L63.6 99.6 M63.6 96.4 L60.4 99.6" stroke="${INK}" stroke-width="0.5"/><text x="67" y="99" font-size="2.9" font-weight="800" fill="#d93025" ${F}>wrong</text>`);
  P.push(`<circle cx="84" cy="98" r="${R}" fill="#fff" stroke="${INK}" stroke-width="0.32"/><circle cx="84" cy="98" r="0.9" fill="${INK}"/><text x="89" y="99" font-size="2.9" font-weight="800" fill="#d93025" ${F}>wrong</text>`);

  // code block (right)
  P.push(frame(121, 54, 66, 66));
  P.push(`<rect x="121" y="54" width="66" height="7.5" fill="${INK}"/><text x="154" y="59.6" font-size="4.2" text-anchor="middle" fill="#fff" ${FL}>STUDENT CODE</text>`);
  for (let c = 0; c < OMR.CODE_DIGITS; c++) P.push(`<rect x="${140 + c * 9 - 3.6}" y="62" width="7.2" height="56.5" fill="${c % 2 ? '#fff' : TINT}"/>`);
  OMR.CODE_LETTERS.forEach((L, i) => { const [x, y] = omrCodeLetterBubble(i); P.push(bubble(x, y, L)); });
  for (let c = 0; c < OMR.CODE_DIGITS; c++) {
    for (let d = 0; d < 10; d++) { const [x, y] = omrCodeDigitBubble(c, d); P.push(bubble(x, y, String(d))); }
  }

  P.push(`<line x1="19" y1="124" x2="191" y2="124" stroke="${INK}" stroke-width="0.5" stroke-dasharray="3 2"/>`);
  P.push(`<g transform="translate(76 126) skewX(-6)"><rect x="1" y="1" width="58" height="6.2" fill="${BLUE}"/><rect x="0" y="0" width="58" height="6.2" fill="${INK}"/><text x="29" y="4.6" font-size="4" fill="#fff" text-anchor="middle" ${FL}>MULTIPLE CHOICE</text></g>`);

  // answer grid: 4 columns, numbering top to bottom, left to right
  const cols = Math.ceil(n / rows);
  for (let c = 0; c < cols; c++) {
    const x0 = omrColX(c);
    const inCol = Math.min(rows, n - c * rows);
    P.push(frame(x0 - 1, OMR.GRID_TOP - 0.8, 42, inCol * rowH + 1.6, 1.1, 0.5));
    for (let r = 0; r < inCol; r++) {
      const q = c * rows + r;
      const yTop = OMR.GRID_TOP + r * rowH;
      const yMid = yTop + rowH / 2;
      if (r % 2 === 1) P.push(`<rect x="${x0 - 0.75}" y="${yTop}" width="41.5" height="${rowH}" fill="${TINT}"/>`);
      P.push(`<rect x="${x0 + 0.6}" y="${yMid - 2.4}" width="7.2" height="4.8" fill="${INK}"/>`);
      P.push(`<text x="${x0 + 4.2}" y="${yMid + 1.1}" font-size="3.1" font-weight="800" fill="#fff" text-anchor="middle" ${F}>${q + 1}</text>`);
      ['a', 'b', 'c', 'd'].forEach((L, k) => {
        const [x, y] = omrQuestionBubble(q, k);
        P.push(bubble(x, y, L));
      });
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297">${P.join('')}</svg>`;
}

function getPaperSheetSize() {
  const data = typeof readPaperModels === 'function' ? readPaperModels() : null;
  const models = (data && data.models) || [];
  let qCount = models.length ? Math.max(...models.map((m) => m.ids.length)) : getEffectiveExamQuestionCount();
  // v6: the scanner must use the same layout the sheet was printed with
  try { const p = JSON.parse(localStorage.getItem(OMR_PRINTED_KEY) || '{}')[paperStoreKey()]; if (p && p.n) qCount = p.n; } catch (e) {}
  return { qCount, modelCount: Math.max(1, models.length) };
}
const OMR_PRINTED_KEY = 'ep_omr_printed_v1';
function omrRememberPrinted(n) {
  try { const all = JSON.parse(localStorage.getItem(OMR_PRINTED_KEY) || '{}'); all[paperStoreKey()] = { n, at: Date.now() }; localStorage.setItem(OMR_PRINTED_KEY, JSON.stringify(all)); } catch (e) {}
}

function printBubbleSheet() {
  const data = typeof readPaperModels === 'function' ? readPaperModels() : null;
  const models = (data && data.models) || [];
  if (!models.length) { showToast('⚙ Generate first'); return; }
  const qCount = Math.max(...models.map((m) => m.ids.length)), modelCount = models.length;
  if (qCount > OMR.MAX_Q) showToast(`ورقة الإجابة بتشيل ${OMR.MAX_Q} سؤال بس — الامتحان فيه ${qCount}`);
  if (modelCount > OMR.MAX_MODELS) showToast(`ورقة الإجابة بتشيل ${OMR.MAX_MODELS} نماذج بس`);
  omrRememberPrinted(Math.min(OMR.MAX_Q, qCount));
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Answer sheet - ${escapeXml(config.examTitle)}</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;800&family=Lalezar&display=swap" rel="stylesheet">
<style>@page{size:A4;margin:0}html,body{margin:0;padding:0}svg{display:block}</style></head>
<body>${buildBubbleSheetSvg(qCount, modelCount)}
<script>document.fonts.ready.then(function(){setTimeout(function(){window.print()},300)});<\/script></body></html>`;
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
  const pix = new Int32Array(w * h);
  for (let start = 0; start < w * h; start++) {
    if (seen[start] || gray[start] > thr) continue;
    let sp = 0; stack[sp++] = start; seen[start] = 1;
    let gsum = 0;
    let area = 0, sx = 0, sy = 0, minX = w, maxX = 0, minY = h, maxY = 0, touches = false;
    while (sp) {
      const p = stack[--sp];
      const x = p % w, y = (p / w) | 0;
      pix[area] = p; area++; sx += x; sy += y; gsum += gray[p];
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
    if (area / (bw * bh) < 0.45) continue;
    // v6: squareness that does not care about rotation (a tilted photo turns the corner squares):
    // best fill of the box around the shape over all turns; a square gets ~1, a shaded bubble ~0.79
    const mx0 = sx / area, my0 = sy / area;
    let fill = 0, aspect = 1;
    const step = Math.max(1, Math.floor(area / 4000));
    for (let deg = 0; deg < 90; deg += 3) {
      const t = deg * Math.PI / 180, c = Math.cos(t), sn = Math.sin(t);
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
      for (let i = 0; i < area; i += step) {
        const q = pix[i], X = (q % w) - mx0, Y = ((q / w) | 0) - my0;
        const u = X * c + Y * sn, v = -X * sn + Y * c;
        if (u < a0) a0 = u; if (u > a1) a1 = u; if (v < b0) b0 = v; if (v > b1) b1 = v;
      }
      const f = area / ((a1 - a0 + 1) * (b1 - b0 + 1));
      if (f > fill) { fill = f; aspect = (a1 - a0 + 1) / (b1 - b0 + 1); }
    }
    if (aspect < 0.6 || aspect > 1.65 || fill < 0.86) continue;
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

  const px = (mx, my) => {
    const [x, y] = map(mx, my); const ix = Math.round(x), iy = Math.round(y);
    return ix < 0 || iy < 0 || ix >= w || iy >= h ? 255 : gray[iy * w + ix];
  };
  // v6: each bubble is compared with the paper just around it, so shadows and uneven light
  // across the photo do not turn empty bubbles into answers
  const sample = (mx, my) => {
    const rr = OMR.R * 0.55;
    let sum = 0, cnt = 0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 4) continue;
        sum += px(mx + (dx / 2) * rr, my + (dy / 2) * rr); cnt++;
      }
    }
    const mean = cnt ? sum / cnt : 255;
    const ring = [];
    for (let a = 0; a < 16; a++) { const t = a * Math.PI / 8; ring.push(px(mx + Math.cos(t) * OMR.R * 1.45, my + Math.sin(t) * OMR.R * 1.45)); }
    ring.sort((p, q) => p - q);
    const local = Math.max(ring[11], 40);
    return Math.max(0, Math.min(1, (local - mean) / local));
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
    // v6: with shuffled choices, send the bank's own letter (the server grades by the bank key)
    const orig = q._perm && /^[A-D]$/.test(sel) ? String.fromCharCode(65 + q._perm[sel.charCodeAt(0) - 65]) : sel;
    return { number: i + 1, selected: sel, orig, correct: q.correct, isCorrect, questionId: q.id };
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
      if (it.isCorrect) ring(...omrQuestionBubble(i, s), '#0f9d58');
      else {
        if (s >= 0) ring(...omrQuestionBubble(i, s), '#d93025');
        if (k >= 0) ring(...omrQuestionBubble(i, k), '#1f4fd8');
      }
    });
  }
  if (sheet.model) ring(...omrModelBubble(sheet.model - 1), '#111');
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
  grade.items.forEach((it) => { answers[it.questionId] = { selected: it.orig && it.orig !== '*' ? it.orig : 'NO_ANSWER', questionNumber: it.number }; });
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
  const modelOptions = data.models.map((m, i) => `<option value="${i + 1}" ${sheet.model === i + 1 ? 'selected' : ''}>Model ${escapeXml(m.label)}</option>`).join('');
  const blanks = sheet.answers.slice(0, grade.items.length).filter((a) => !a).length;
  const multi = sheet.answers.slice(0, grade.items.length).filter((a) => a === '*').length;
  holder.classList.toggle('needs-review', !!sheet.problem);
  holder.classList.toggle('is-saved', !!sheet.saved);
  holder.innerHTML = `
    <img src="${thumb}" alt="" onclick="openZoomSrc(this.src)" />
    <div class="omr-info">
      <div class="omr-fields">
        <label><span>🆔 Code</span><input type="text" value="${escapeXml(sheet.code || '')}" dir="ltr" placeholder="T173" oninput="omrSetField('${sheet.id}', 'code', this.value)" /></label>
        <label><span>👤 Name</span><input type="text" value="${escapeXml(sheet.name || '')}" oninput="omrSetField('${sheet.id}', 'name', this.value)" /></label>
        <label><span>🗂 Model</span><select onchange="omrSetField('${sheet.id}', 'model', Number(this.value))"><option value="0" ${!sheet.model ? 'selected' : ''}>?</option>${modelOptions}</select></label>
      </div>
      <div class="omr-score">${grade.ok ? `${grade.score}<small>/ ${grade.max}</small>` : '<small>🗂 Model?</small>'}</div>
      <div class="omr-chips">${blanks ? `<span class="omr-chip">○ ${blanks} blank</span>` : ''}${multi ? `<span class="omr-chip bad">◎ ${multi} double</span>` : ''}<span class="omr-chip ok">● right</span><span class="omr-chip bad">● wrong</span><span class="omr-chip blue">● key</span></div>
      ${sheet.problem ? `<div class="omr-warn">⚠ ${escapeXml(sheet.problem)}</div>` : ''}
      ${sheet.uploaded ? '<div class="omr-done">✓ Sheet</div>' : ''}
      <div class="omr-acts">
        <button class="btn btn-success btn-sm" ${grade.ok ? '' : 'disabled'} onclick="omrSaveSheet('${sheet.id}')">${sheet.saved ? '✓ Saved' : '💾 Save'}</button>
        <button class="btn btn-outline btn-sm" onclick="omrDiscardSheet('${sheet.id}')">✕ Remove</button>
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

async function omrDiscardSheet(id) {
  const s0 = omrSheets.find((x) => x.id === id);
  if (!(await epAsk({ title: 'Remove this sheet?', name: (s0 && (s0.code || s0.fileName)) || '', ok: '✕ Remove' }))) return;
  omrSheets = omrSheets.filter((x) => x.id !== id);
  const el = document.getElementById(id);
  if (el) el.remove();
}

function renderPaperResults() {
  const box = document.getElementById('omrResultsBox');
  if (!box) return;
  const list = readPaperResults().sort((a, b) => String(a.studentId).localeCompare(String(b.studentId), 'en', { numeric: true }));
  if (!list.length) { box.innerHTML = '<p class="pl-empty">—</p>'; return; }
  box.innerHTML = `<div class="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Group</th><th>Model</th><th>Score</th><th>%</th><th></th></tr></thead><tbody>
    ${list.map((r) => `<tr><td><strong>${escapeXml(r.studentId)}</strong></td><td>${escapeXml(r.studentName)}</td><td>${escapeXml(r.groupName)}</td><td>${escapeXml(r.model)}</td>
      <td>${r.score} / ${r.max}</td><td><span class="${r.percentage >= 50 ? 'badge-pass' : 'badge-fail'}">${r.percentage}%</span></td>
      <td><button class="btn btn-danger btn-sm" onclick="deletePaperResult('${escapeXml(r.studentId)}')" title="Delete">🗑</button></td></tr>`).join('')}
  </tbody></table></div>`;
}

async function deletePaperResult(code) {
  const r = readPaperResults().find((x) => x.studentId === code);
  if (!(await epAsk({ title: 'Delete paper result?', name: `${code}${r && r.studentName ? ' · ' + r.studentName : ''}`, sub: 'From this device only. The Results sheet keeps it.' }))) return;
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
