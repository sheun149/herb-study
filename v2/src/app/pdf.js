/* ===== 한약 공부방 v2 · 교재 PDF 뷰어 (B안 · 2026-12-29) =====
   · PDF 원본은 기기 IndexedDB(herb-study-pdf-db/files)에만 저장한다 — 서버(Supabase)에 올리지 않는다.
   · 형광펜·펜·핀 메모·책갈피·마지막 쪽·PDF N독은 S.pdf(추가 키)에 담겨 기존 기록 동기화(herb_study_rooms)로 기기 간에 오간다.
   · 필기는 PDF 지문(fp)별로 보관한다 — 판본이 다른 PDF를 올려도 예전 필기를 지우지 않고, 판본 차이 배너로 선택지를 준다.
   · PDF.js 렌더 · pdf-lib 내보내기(형광펜·펜 선은 벡터, 핀 메모는 캔버스 이미지라 한글이 깨지지 않음). */

const PDF_DB_NAME = 'herb-study-pdf-db';
const PDF_DB_STORE = 'files';
const PV_INK_DEFAULT = { hl: '#FACC15', pen: '#0F766E' };
const PV_HL_COLORS = ['#FACC15', '#2DD4BF', '#FB7185'];
const PV_PEN_COLORS = ['#1E293B', '#0F766E', '#DC2626'];
const PV_PEN_WIDTHS = [0.0035, 0.005, 0.0075];

let PV = { slot: null, fp: null, doc: null, numPages: 0, page: 1, stepId: null, tool: 'read',
  col: { hl: PV_INK_DEFAULT.hl, pen: PV_INK_DEFAULT.pen }, penW: PV_PEN_WIDTHS[0],
  dtab: 'toc', hist: [], fut: [], seq: 0, renderTask: null, dim: null, drag: null, draft: null,
  popId: null, mismatchDismissed: false, buf: null, busy: false, drawerOpen: false };
let PV_READY = false;

/* ---------- 상태 기본값 ---------- */
function pdfDefault() { return { v: 1, docs: {}, anno: {}, last: null }; }
function pdfEnsure() {
  if (!S.pdf || typeof S.pdf !== 'object' || Array.isArray(S.pdf)) S.pdf = pdfDefault();
  if (!S.pdf.docs || typeof S.pdf.docs !== 'object') S.pdf.docs = {};
  if (!S.pdf.anno || typeof S.pdf.anno !== 'object') S.pdf.anno = {};
  return S.pdf;
}
function pdfAnnoRoot(fp, create) {
  const P = pdfEnsure();
  if (!P.anno[fp] && create) P.anno[fp] = { pages: {}, marks: [], last: null };
  const a = P.anno[fp];
  if (a) { if (!a.pages || typeof a.pages !== 'object') a.pages = {}; if (!Array.isArray(a.marks)) a.marks = []; }
  return a || null;
}
function pdfPageAnno(fp, page) {
  const a = pdfAnnoRoot(fp); if (!a) return null;
  const p = a.pages[page];
  if (!p) return null;
  return { hl: p.hl || [], pen: p.pen || [], pin: p.pin || [] };
}
function pdfEnsurePageAnno(fp, page) {
  const a = pdfAnnoRoot(fp, true);
  if (!a.pages[page]) a.pages[page] = { hl: [], pen: [], pin: [] };
  const p = a.pages[page];
  if (!Array.isArray(p.hl)) p.hl = []; if (!Array.isArray(p.pen)) p.pen = []; if (!Array.isArray(p.pin)) p.pin = [];
  return p;
}
function pdfAnnoCount(fp) {
  const a = pdfAnnoRoot(fp); if (!a) return 0;
  let n = 0;
  Object.keys(a.pages).forEach(k => { const p = a.pages[k] || {}; n += (p.hl || []).length + (p.pen || []).length + (p.pin || []).length; });
  return n;
}
function pdfAnnoTotal(fp) {
  const a = pdfAnnoRoot(fp); if (!a) return 0;
  return pdfAnnoCount(fp) + ((a.marks || []).length);
}
function pdfStepAnnoCount(fp, stepId) {
  const rg = pvMapFor(PV.slot, stepId);
  if (!rg) return 0;
  const a = pdfAnnoRoot(fp); if (!a) return 0;
  let n = 0;
  for (let p = rg[0]; p <= rg[1]; p++) { const x = a.pages[p]; if (x) n += (x.hl || []).length + (x.pen || []).length + (x.pin || []).length; }
  return n;
}

/* ---------- IndexedDB (PDF 원본 바이너리, 기기 전용) ---------- */
let pdfDbPromise = null;
function pdfIdb() {
  if (!pdfDbPromise) {
    pdfDbPromise = new Promise((res, rej) => {
      if (!window.indexedDB) { rej(new Error('no_idb')); return; }
      const rq = indexedDB.open(PDF_DB_NAME, 1);
      rq.onupgradeneeded = () => { const db = rq.result; if (!db.objectStoreNames.contains(PDF_DB_STORE)) db.createObjectStore(PDF_DB_STORE, { keyPath: 'slot' }); };
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => rej(rq.error || new Error('idb_open'));
    });
  }
  return pdfDbPromise;
}
function pdfIdbGet(slot) {
  return pdfIdb().then(db => new Promise((res, rej) => {
    const rq = db.transaction(PDF_DB_STORE, 'readonly').objectStore(PDF_DB_STORE).get(slot);
    rq.onsuccess = () => res(rq.result || null); rq.onerror = () => rej(rq.error);
  }));
}
function pdfIdbPut(rec) {
  return pdfIdb().then(db => new Promise((res, rej) => {
    const tx = db.transaction(PDF_DB_STORE, 'readwrite'); tx.objectStore(PDF_DB_STORE).put(rec);
    tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error);
  }));
}
function pdfIdbDel(slot) {
  return pdfIdb().then(db => new Promise((res, rej) => {
    const tx = db.transaction(PDF_DB_STORE, 'readwrite'); tx.objectStore(PDF_DB_STORE).delete(slot);
    tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error);
  }));
}

/* ---------- 지문(fingerprint) ---------- */
async function pdfFp(buf) {
  try {
    if (window.crypto && crypto.subtle && buf.byteLength !== undefined) {
      const h = await crypto.subtle.digest('SHA-256', buf);
      const u = new Uint8Array(h); let s = '';
      for (let i = 0; i < 8; i++) s += u[i].toString(16).padStart(2, '0');
      return s;
    }
  } catch (e) {}
  const u = new Uint8Array(buf); let h1 = 2166136261 >>> 0, h2 = 5381 >>> 0;
  const step = Math.max(1, Math.floor(u.length / 65536));
  for (let i = 0; i < u.length; i += step) { h1 ^= u[i]; h1 = Math.imul(h1, 16777619) >>> 0; h2 = (Math.imul(h2, 33) + u[i]) >>> 0; }
  return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).slice(0, 16);
}

/* ---------- 슬롯 · 쪽 지도 ---------- */
const PV_SLOT_ORDER = ['full', 'vol1', 'vol2', 'vol3'];
function pvSlotLabel(slot) { const m = (typeof PDF_SLOT_META !== 'undefined') && PDF_SLOT_META[slot]; return m ? m.label : slot; }
function pvSlotName(slot) { const m = (typeof PDF_SLOT_META !== 'undefined') && PDF_SLOT_META[slot]; return m ? m.name : slot; }
function pvSlotForStep(step) { return step ? ('vol' + step.vol) : 'full'; }
function pvDocMeta(slot) { const P = pdfEnsure(); return P.docs && P.docs[slot] ? P.docs[slot] : null; }
function pvStandard(slot) { return (typeof PDF_SLOT_META !== 'undefined') && PDF_SLOT_META[slot] ? PDF_SLOT_META[slot] : null; }
function pvIsStandard(slot) { const m = pvDocMeta(slot), s = pvStandard(slot); return !!(m && s && m.fp === s.fp); }
function pvMapFor(slot, stepId) {
  const m = pvDocMeta(slot); if (!m) return null;
  const s = pvStandard(slot);
  if (s && s.fp === m.fp && s.map && s.map[stepId]) return s.map[stepId];
  if (m.found && m.found[stepId]) return [m.found[stepId], m.found[stepId]];
  return null;
}
function pvVolRange(slot, vol) {
  const s = pvStandard(slot), m = pvDocMeta(slot);
  if (s && m && s.fp === m.fp && s.vols && s.vols[vol]) return s.vols[vol];
  return null;
}
function pvStepNo(step) {
  const same = BOOK_STEPS.filter(s => s.vol === step.vol);
  const i = same.findIndex(s => s.id === step.id);
  return pad((i < 0 ? 0 : i) + 1);
}
function pvWhereShort(step) {
  if (!step) return '';
  if (step.vol === 1) return step.chapNo + ' ' + step.chap + ' · ' + step.sec + ' · p.' + step.p.body;
  if (step.vol === 2) return '2권 · ' + step.chap + ' · p.' + step.p.body;
  return '3권 · p.' + (step.p.parts ? step.p.parts.join('·') : step.p.body);
}
function pvOrigLabel(step, page, slot) {
  if (!step) return '';
  const rg = pvMapFor(slot, step.id);
  if (step.vol === 1) {
    if (rg && page >= rg[0] && page <= rg[1]) return '원서 p.' + (step.p.body + (page - rg[0]));
    return '원서 p.' + step.p.body + '~' + (step.p.use || (step.p.body + 12));
  }
  if (step.vol === 2) return '원서 p.' + step.p.body;
  if (step.p.parts) return '원서 p.' + step.p.parts.join('·');
  return '원서 p.' + step.p.body;
}
function pvFmtSize(n) { if (!n) return ''; const mb = n / 1048576; return mb >= 1 ? mb.toFixed(1) + 'MB' : Math.round(n / 1024) + 'KB'; }

/* ---------- 파일 저장 · 판별 ---------- */
function pdfGuessSlot(name, pages) {
  const nm = String(name || '');
  /* ‘전권(1-3권)’ 처럼 합본 이름은 권별 정규식보다 먼저 잡는다 */
  if (/전권|통합|1\s*[-~]\s*3\s*권/.test(nm)) return 'full';
  if (/3권|처방해설|제3권/.test(nm)) return 'vol3';
  if (/2권|기초한방병리|제2권/.test(nm)) return 'vol2';
  if (/1권|한약의\s*경험|제1권/.test(nm)) return 'vol1';
  if (pages === 773) return 'full'; if (pages === 356) return 'vol1'; if (pages === 134) return 'vol2'; if (pages === 306) return 'vol3';
  return 'full';
}
async function pdfSaveFile(slot, file) {
  if (!window.pdfjsLib) throw new Error('PDF 엔진(PDF.js)을 불러오지 못했어요 — 연결을 확인하고 새로고침해 주세요');
  const buf = await file.arrayBuffer();
  const fp = await pdfFp(buf);
  let pages = 0;
  let doc = null;
  try { doc = await pdfjsLib.getDocument({ data: buf.slice(0) }).promise; pages = doc.numPages; } catch (e) { throw new Error('PDF를 읽지 못했어요 — 손상됐거나 암호가 걸린 파일일 수 있어요'); }
  try { if (doc && doc.destroy) doc.destroy(); } catch (e) {}
  const P = pdfEnsure();
  const old = P.docs[slot];
  const meta = { name: file.name || (pvSlotLabel(slot) + '.pdf'), size: file.size, fp: fp, pages: pages, at: new Date().toISOString() };
  if (old && old.fp && old.fp !== fp) {
    const prev = Array.isArray(old.prev) ? old.prev.slice() : [];
    if (!prev.includes(old.fp)) prev.push(old.fp);
    meta.prev = prev; meta.found = {};   /* 판본이 바뀌면 쪽 찾기 캐시도 새로 */
  } else if (old && old.found) meta.found = old.found;
  if (old && old.prev && !meta.prev) meta.prev = old.prev;
  await pdfIdbPut({ slot: slot, name: meta.name, size: meta.size, fp: fp, pages: pages, at: meta.at, buf: buf });
  P.docs[slot] = meta;
  save();
  return meta;
}
let pdfPickSlotWanted = null;
function pdfPickFile(slot) {
  pdfPickSlotWanted = slot || 'full';
  let inp = document.getElementById('pdfFileInput');
  if (!inp) {
    inp = document.createElement('input'); inp.type = 'file'; inp.id = 'pdfFileInput'; inp.accept = 'application/pdf,.pdf';
    inp.style.cssText = 'position:fixed;left:-9999px;width:1px;height:1px;opacity:0';
    inp.addEventListener('change', pdfOnFilePicked);
    document.body.appendChild(inp);
  }
  inp.value = '';
  inp.click();
}
async function pdfOnFilePicked(e) {
  const f = e.target.files && e.target.files[0]; e.target.value = '';
  if (!f) return;
  const slot = pdfPickSlotWanted || 'full';
  toast('PDF를 읽는 중…');
  try {
    if (slot === 'auto') {
      /* 먼저 쪽수를 읽어 슬롯을 정한다 */
      const b = await f.arrayBuffer();
      let n = 0; try { const d = await pdfjsLib.getDocument({ data: b.slice(0) }).promise; n = d.numPages; if (d.destroy) d.destroy(); } catch (er) {}
      const g = pdfGuessSlot(f.name, n);
      const meta = await pdfSaveFile(g, f);
      toast(pvSlotLabel(g) + ' PDF로 저장했어요 · ' + meta.pages + '쪽');
    } else {
      const meta = await pdfSaveFile(slot, f);
      toast(pvSlotLabel(slot) + ' PDF를 이 기기에 저장했어요 · ' + meta.pages + '쪽 · ' + pvFmtSize(meta.size));
    }
    const p = parseHash();
    if (p[0] === 'pdf') { if (PV_READY) route(); else route(); }
    else { route(); }
  } catch (err) {
    toast(String((err && err.message) || 'PDF를 저장하지 못했어요'));
  }
}

/* ---------- 화면: 라이브러리(#/pdf) ---------- */
function pvLibraryHtml() {
  const P = pdfEnsure();
  const docs = P.docs || {};
  const cards = PV_SLOT_ORDER.map(slot => {
    const d = docs[slot]; const st = pvStandard(slot);
    const prevN = (d && d.prev) ? d.prev.reduce((a, fp) => a + pdfAnnoTotal(fp), 0) : 0;
    const oldFp = d && d.prev && d.prev.length ? d.prev[d.prev.length - 1] : null;
    return '<section class="pv-lcard' + (d ? ' has' : '') + '" data-slot="' + slot + '">' +
      '<div class="pv-lc-h"><span class="pv-lc-ic">' + pvIcon('pdf', 16) + '</span>' +
        '<div class="pv-lc-t"><b>' + esc(pvSlotName(slot)) + '</b><span>' + (d ? esc(d.name) : (st ? '최종 출판본 ' + st.pages + '쪽' : '')) + '</span></div>' +
        '<span class="pv-lc-pg">' + (d ? d.pages + '쪽' : '—') + '</span></div>' +
      (d ? '<div class="pv-lc-m"><span>지문 ' + esc(d.fp) + '</span><span>' + pvFmtSize(d.size) + '</span><span>' + esc((d.at || '').slice(0, 10)) + '</span></div>' +
           (prevN ? '<div class="pv-lc-warn">' + pvIcon('alert', 12) + '이전 판본 필기 ' + prevN + '개 보관 중 (판본 ' + esc(oldFp || '') + ')' + '</div>' : '') +
           '<div class="pv-lc-b"><button class="pv-btn pri" data-act="pvopen" data-slot="' + slot + '">열기</button>' +
             '<button class="pv-btn" data-act="pvpick" data-slot="' + slot + '">다른 파일로 교체</button>' +
             '<button class="pv-btn ghost" data-act="pvdelask" data-slot="' + slot + '">이 기기에서 삭제</button></div>'
         : '<div class="pv-lc-b"><button class="pv-btn pri" data-act="pvpick" data-slot="' + slot + '">PDF 고르기</button></div>' +
           '<p class="pv-lc-io" data-io="' + slot + '"></p>') +
    '</section>';
  }).join('');
  return '<div class="pv-lib">' +
    '<div class="pv-lib-head"><p class="eyebrow">교재 PDF 뷰어</p><h1 class="h1" style="font-size:22px;margin-top:3px">내 필기와 함께 읽는 PDF</h1>' +
      '<p class="hint" style="margin-top:6px">PDF 파일은 <b>이 기기(IndexedDB)에만</b> 저장되고 서버에 올라가지 않아요. 형광펜·펜·핀 메모·책갈피만 동기화돼 아이패드와 폰에서 함께 보입니다.</p></div>' +
    '<button class="pv-auto" data-act="pvpick" data-slot="auto">' + pvIcon('plus', 15) + 'PDF 한 번에 고르기 · 자동으로 전권/1권/2권/3권 판별</button>' +
    cards +
    '<div class="pv-tip-box"><b>최종 출판본으로 바꿀 때</b><p>같은 슬롯에서 <b>다른 파일로 교체</b>를 누르면 돼요. 새 PDF의 지문이 이전과 다르면 “판본이 달라 형광펜 위치가 어긋날 수 있어요” 안내가 뜨고, <b>예전 필기는 지우지 않고</b> 불러오기·내보내기·새로 시작 중에서 고를 수 있어요.</p></div>' +
    '<div class="pv-tip">' + pvIcon('alert', 13) + '<span>아이패드·폰 브라우저마다 저장 공간이 따로예요. 한 기기에서 올린 PDF는 다른 기기에서 한 번 더 골라 주면 됩니다(필기는 그대로).</span></div>' +
  '</div>';
}
function viewPdfHome() {
  return topbar('교재 PDF', true) + '<div class="main">' + pvLibraryHtml() + '<div style="height:8px"></div></div>';
}
async function mountPdfLibrary() {
  for (const slot of PV_SLOT_ORDER) {
    const n = document.querySelector('[data-io="' + slot + '"]'); if (!n) continue;
    try { const rec = await pdfIdbGet(slot); n.textContent = rec ? ('이 기기에 저장됨 · ' + rec.pages + '쪽') : ''; } catch (e) { n.textContent = ''; }
  }
}

/* ---------- 업로드 안내 카드 (파일이 없을 때) ---------- */
function pvUploadCard(step, wantSlot) {
  const P = pdfEnsure(); const docs = P.docs || {};
  const slot = wantSlot || (step ? pvSlotForStep(step) : 'full');
  const others = PV_SLOT_ORDER.filter(s => s !== slot && docs[s]);
  return '<div class="pv-up">' +
    '<div class="pv-up-ic">' + pvIcon('pdf', 24) + '</div>' +
    '<h2>교재 PDF를 이 기기에 한 번만 골라 주세요</h2>' +
    (step ? '<p class="pv-up-step">' + esc(pvSlotLabel(slot)) + ' ' + esc(pvStepNo(step)) + ' · <b>' + esc(step.title) + '</b> <span>' + esc(step.hanja || '') + '</span></p>' +
            '<p class="pv-up-where">' + esc(pvWhereShort(step)) + '</p>' : '') +
    '<p class="hint">PDF 원본은 이 기기(IndexedDB)에만 저장되고 서버에 올라가지 않아요. 형광펜·펜·메모만 다른 기기와 동기화됩니다.</p>' +
    '<div class="pv-up-btns">' +
      '<button class="btn btn-pri" data-act="pvpick" data-slot="' + esc(slot) + '">' + pvIcon('pdf', 14) + esc(pvSlotLabel(slot)) + ' PDF 고르기</button>' +
      '<button class="btn btn-soft" data-act="pvpick" data-slot="auto">자동 판별로 고르기</button>' +
    '</div>' +
    (others.length ? '<div class="pv-up-others"><span>이 기기에 저장된 PDF</span>' + others.map(s => '<button data-act="pvopen" data-slot="' + s + '">' + esc(pvSlotLabel(s)) + ' · ' + docs[s].pages + '쪽</button>').join('') + '</div>' : '') +
    '<p class="pv-up-tip">전권(773쪽) 하나만 올려도 1·2·3권 어디든 열 수 있어요. 권별 PDF(356·134·306쪽)를 올리는 편이 가볍고 빨라요.</p>' +
  '</div>';
}

/* ---------- 뷰어 껍데기 ---------- */
function pvIcon(name, size) {
  const P = {
    hand: '<path d="M8 13V5.5a1.5 1.5 0 013 0V11"/><path d="M11 11V4.5a1.5 1.5 0 013 0V11"/><path d="M14 11V6a1.5 1.5 0 013 0v7"/><path d="M17 10.5a1.5 1.5 0 013 0V14a7 7 0 01-7 7h-1.5a7 7 0 01-5.8-3.1L3.6 14.6a1.5 1.5 0 012.4-1.8L8 15"/>',
    hl: '<path d="M8.6 13.6l7-7a1.5 1.5 0 012.1 0l1.7 1.7a1.5 1.5 0 010 2.1l-7 7z"/><path d="M8.6 13.6l2.7 2.7-4.1 1.5-1.6-1.6z"/><path d="M4 21h16"/>',
    pen: '<path d="M4 20h4L20 8l-4-4L4 16v4z"/><path d="M14 6l4 4"/>',
    memo: '<path d="M5 4h14a1.5 1.5 0 011.5 1.5V15L15 20.5H5A1.5 1.5 0 013.5 19V5.5A1.5 1.5 0 015 4z"/><path d="M15 20.5V15h5.5"/><path d="M7.5 9h9M7.5 12.5h5"/>',
    eraser: '<path d="M8 20h11"/><path d="M4.6 14.4l8.5-8.5a2 2 0 012.8 0l3.2 3.2a2 2 0 010 2.8L11 20H8l-3.4-3.4a1.6 1.6 0 010-2.2z"/><path d="M10 10l6 6"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/>',
    redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 000 11H13"/>',
    mark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    markf: '<path d="M6 3h12v18l-6-4-6 4z" fill="currentColor"/>',
    download: '<path d="M12 3v12M7 11l5 5 5-5M5 21h14"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    chevL: '<path d="M15 18l-6-6 6-6"/>', chevR: '<path d="M9 6l6 6-6 6"/>',
    pdf: '<path d="M6 2.5h8l4.5 4.5v14.5H6z"/><path d="M14 2.5V7h4.5"/><path d="M9 12.5h6M9 16.5h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M4 12.5l5 5L20 6.5"/>',
    back: '<path d="M15 18l-6-6 6-6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    alert: '<path d="M12 8v5M12 17h.01"/><path d="M10.3 3.5L2.5 17a1.7 1.7 0 001.5 2.5h16a1.7 1.7 0 001.5-2.5L13.7 3.5a2 2 0 00-3.4 0z"/>',
    search: '<path d="M21 21l-4.3-4.3"/><circle cx="11" cy="11" r="8"/>'
  };
  return '<svg viewBox="0 0 24 24" width="' + (size || 18) + '" height="' + (size || 18) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.check) + '</svg>';
}

function viewPdfViewerShell() {
  return '<div class="pv-root" id="pvRoot">' +
    '<header class="pv-top">' +
      '<div class="pv-tl">' +
        '<button class="pv-tbtn back" data-act="back">' + pvIcon('back', 20) + '<span>뒤로</span></button>' +
        '<span class="pv-tdiv"></span>' +
        '<div class="pv-ttl"><b id="pvTitle">교재 PDF</b><span id="pvHanja"></span></div>' +
      '</div>' +
      '<div class="pv-tr">' +
        '<button class="pv-tbtn toc" data-act="pvtoc">' + pvIcon('menu', 15) + '<span>목차(93단원)</span></button>' +
        '<button class="pv-tbtn exp" data-act="pvexp">' + pvIcon('download', 15) + '<span>내보내기</span></button>' +
        '<span class="pv-orig" id="pvOrig"></span>' +
        '<span class="pv-pagechip"><b id="pvPdfNo">1</b><span id="pvPdfTot">/ 1</span></span>' +
        '<span class="pv-saved" id="pvSaved">' + pvIcon('check', 13) + '<span>자동저장됨</span></span>' +
      '</div>' +
    '</header>' +
    '<aside class="pv-drawer" id="pvDrawer">' +
      '<div class="pv-dtabs">' +
        '<button data-act="pvdt" data-t="toc" class="on">교재 목차</button>' +
        '<button data-act="pvdt" data-t="marks">책갈피</button>' +
        '<button data-act="pvdt" data-t="memos">내 메모</button>' +
      '</div>' +
      '<div class="pv-dlist" id="pvDList"></div>' +
    '</aside>' +
    '<div class="pv-scrim" id="pvScrim" data-act="pvscrim"></div>' +
    '<main class="pv-stage" id="pvStage">' +
      '<div class="pv-banner" id="pvBanner" style="display:none"></div>' +
      '<div class="pv-pagebox">' +
        '<div class="pv-pagewrap" id="pvPageWrap">' +
          '<canvas id="pvCanvas"></canvas>' +
          '<svg id="pvInk" class="pv-ink" xmlns="http://www.w3.org/2000/svg"></svg>' +
          '<div id="pvPins" class="pv-pins"></div>' +
          '<div id="pvMemoPop" class="pv-memo-pop" style="display:none"></div>' +
        '</div>' +
      '</div>' +
      '<div class="pv-pagenav">' +
        '<button class="pv-navb" data-act="pvprev">' + pvIcon('chevL', 15) + '이전</button>' +
        '<span class="pv-navc"><input id="pvGoto" class="pv-goto" type="number" inputmode="numeric" min="1" aria-label="PDF 쪽 번호"><i id="pvGotoTot">/ 1</i></span>' +
        '<button class="pv-navb" data-act="pvnext">다음' + pvIcon('chevR', 15) + '</button>' +
      '</div>' +
      '<div class="pv-loading" id="pvLoading">PDF 불러오는 중…</div>' +
    '</main>' +
    '<div class="pv-toolbar" id="pvToolbar"></div>' +
  '</div>';
}

/* ---------- mount (route 후) ---------- */
function pvRouteOpts(p) {
  if (!p || p[0] !== 'pdf') return null;
  if (p[1] === 'view') return { slot: p[2] || 'full', stepId: null };
  if (p[1] && bookStepById(p[1])) return { stepId: p[1], slot: null };
  return null;
}

async function mountPdf(opts) {
  PV_READY = false;
  const step = opts.stepId ? bookStepById(opts.stepId) : null;
  let slot = opts.slot || null;
  if (!slot && step) {
    /* 이 단원 권의 PDF → 없으면 전권 PDF → 없으면 안내 */
    const want = pvSlotForStep(step);
    if (pvDocMeta(want)) slot = want;
    else if (pvDocMeta('full')) slot = 'full';
    else slot = want;
  }
  let rec = null;
  try { rec = await pdfIdbGet(slot); } catch (e) { rec = null; }
  if (!rec) {
    /* 파일이 없다 — 업로드 안내 (pdf-mode 해제) */
    document.body.classList.remove('pdf-mode');
    const meta = pvDocMeta(slot);
    const extra = meta ? '<p class="pv-up-sync">' + pvIcon('alert', 13) + ' 다른 기기에서 올린 기록은 있지만(' + esc(meta.name) + ' · ' + meta.pages + '쪽) 이 기기에는 파일이 없어요. 한 번만 다시 골라 주세요.</p>' : '';
    mainEl().innerHTML = topbar('교재 PDF', true) + '<div class="main">' + (extra || '') + pvUploadCard(step, slot) + '<div style="height:8px"></div></div>';
    return;
  }
  /* doc 메타 동기화(다른 기기에서 올린 메타가 없어도 로컬 파일 기준으로 채운다) */
  const P = pdfEnsure();
  const localMeta = { name: rec.name, size: rec.size, fp: rec.fp, pages: rec.pages, at: rec.at };
  if (!P.docs[slot] || P.docs[slot].fp !== rec.fp) {
    const old = P.docs[slot];
    if (old && old.fp && old.fp !== rec.fp) { const prev = Array.isArray(old.prev) ? old.prev.slice() : []; if (!prev.includes(old.fp)) prev.push(old.fp); localMeta.prev = prev; }
    P.docs[slot] = localMeta; save();
  }
  PV = Object.assign(PV, { slot: slot, fp: rec.fp, numPages: rec.pages, page: 1, stepId: step ? step.id : null,
    tool: 'read', dtab: PV.dtab || 'toc', hist: [], fut: [], seq: 0, dim: null, draft: null, popId: null,
    mismatchDismissed: false, buf: rec.buf, busy: false, ready: false, error: null });
  PV.col = { hl: PV.col.hl || PV_INK_DEFAULT.hl, pen: PV.col.pen || PV_INK_DEFAULT.pen };
  PV.penW = PV.penW || PV_PEN_WIDTHS[0];

  document.getElementById('pvTitle').textContent = step ? (step.vol + '권 ' + pvStepNo(step) + ' · ' + step.title) : pvSlotName(slot);
  document.getElementById('pvHanja').textContent = step ? (step.hanja || '') : (rec.name || '');
  document.getElementById('pvPdfTot').textContent = '/ ' + rec.pages;
  document.getElementById('pvGotoTot').textContent = '/ ' + rec.pages;
  document.getElementById('pvGoto').max = rec.pages;
  document.getElementById('pvToolbar').innerHTML = pvToolbarHtml();
  pvRenderDrawer();

  if (!window.pdfjsLib) {
    document.getElementById('pvLoading').innerHTML = '<div class="pv-err"><b>PDF 엔진을 불러오지 못했어요</b><p>인터넷 연결을 확인한 뒤 새로고침해 주세요. (vendor/pdf.min.js)</p><button class="btn btn-pri" onclick="location.reload()">새로고침</button></div>';
    return;
  }
  try { pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js'; } catch (e) {}

  try {
    const doc = await pdfjsLib.getDocument({ data: rec.buf.slice(0) }).promise;
    PV.doc = doc; PV.numPages = doc.numPages;
    document.getElementById('pvPdfTot').textContent = '/ ' + doc.numPages;
    document.getElementById('pvGotoTot').textContent = '/ ' + doc.numPages;
    document.getElementById('pvGoto').max = doc.numPages;
  } catch (e) {
    document.getElementById('pvLoading').innerHTML = '<div class="pv-err"><b>PDF를 열지 못했어요</b><p>' + esc(String((e && e.message) || e)) + '</p><button class="btn btn-pri" data-act="pvlib">다른 PDF 고르기</button></div>';
    return;
  }
  document.getElementById('pvLoading').style.display = 'none';
  PV_READY = true;
  pvBind();

  /* 첫 쪽 정하기: 이 단원 이어보기 → 단원 시작 쪽 → 마지막 보던 쪽 → 1쪽 */
  let target = 1;
  const A = pdfAnnoRoot(rec.fp);
  const lastAnno = (A && A.last && A.last.page) ? A.last.page : 0;
  if (step) {
    const wantStep = step.id;
    const lastGlobal = pdfEnsure().last;
    const sameStepLast = lastGlobal && lastGlobal.fp === rec.fp && lastGlobal.stepId === wantStep && lastGlobal.page;
    let start = pvMapFor(slot, step.id);
    if (!start) start = await pvResolveStepPage(slot, step, PV.doc);
    if (sameStepLast) target = lastGlobal.page;
    else if (start) target = start[0];
    else target = lastAnno || 1;
    sessStart('rx|pdf|' + wantStep);
  } else {
    const lastGlobal = pdfEnsure().last;
    if (lastGlobal && lastGlobal.fp === rec.fp && lastGlobal.page) target = lastGlobal.page;
    else if (lastAnno) target = lastAnno;
  }
  document.body.classList.add('pdf-mode');
  pvRenderBanner();
  await pvGo(target, { silent: true });
  pvUpdateChrome();
}

/* ---------- 판본 지문이 다른 PDF: 단원 쪽 찾기 (북마크 → 본문 검색) ---------- */
function pvOutlineFind(items, title, hanja) {
  const norm = s => String(s || '').toLowerCase().replace(/\s+/g, '');
  let found = null;
  const walk = arr => {
    (arr || []).forEach(it => {
      const t = norm(it.title);
      if (!found && t.indexOf(norm(title)) >= 0) found = it;
      if (it.items) walk(it.items);
    });
  };
  walk(items);
  return found;
}
async function pvOutlineDestPage(doc, dest) {
  try {
    const d = (typeof dest === 'string') ? await doc.getDestination(dest) : dest;
    if (!Array.isArray(d) || !d[0]) return null;
    const idx = await doc.getPageIndex(d[0]);
    return idx + 1;
  } catch (e) { return null; }
}
async function pvResolveStepPage(slot, step, doc) {
  /* 1) PDF 북마크(outline)에 단원 제목이 있으면 그 쪽 */
  try {
    const outline = await doc.getOutline();
    if (outline && outline.length) {
      const hit = pvOutlineFind(outline, step.title, step.hanja);
      if (hit && hit.dest) {
        const pg = await pvOutlineDestPage(doc, hit.dest);
        if (pg) { pvSaveFound(slot, step.id, pg); return [pg, pg]; }
      }
    }
  } catch (e) {}
  /* 2) 본문 글에서 단원 제목을 찾는다 — 추정 쪽(선형) 주변부터 앞뒤로 60쪽까지 */
  const meta = pvDocMeta(slot); if (!meta) return null;
  if (meta.found && meta.found[step.id]) return [meta.found[step.id], meta.found[step.id]];
  const std = pvStandard(slot);
  const approx = std && std.pages ? Math.max(1, Math.min(doc.numPages, Math.round(doc.numPages * (step.vol === 1 ? 0.08 : step.vol === 2 ? 0.55 : 0.7)))) : 1;
  const q = String(step.title || '').replace(/\s+/g, '');
  if (q.length < 2) return null;
  const order = [];
  for (let d = 0; d < 60; d++) { if (approx - d >= 1) order.push(approx - d); if (approx + d <= doc.numPages && d) order.push(approx + d); }
  for (const p of order) {
    try {
      const pg = await doc.getPage(p); const tc = await pg.getTextContent();
      const txt = (tc.items || []).map(x => x.str || '').join('').replace(/\s+/g, '');
      if (txt.indexOf(q) >= 0) { pvSaveFound(slot, step.id, p); return [p, p]; }
    } catch (e) {}
  }
  return null;
}
function pvSaveFound(slot, stepId, page) {
  const P = pdfEnsure(); const m = P.docs[slot]; if (!m) return;
  if (!m.found) m.found = {};
  m.found = Object.assign({}, m.found, { [stepId]: page });
  save();
}

/* ---------- 판본 다름 배너 ---------- */
function pvPrevAnnoFp(slot) {
  const m = pvDocMeta(slot); if (!m) return null;
  const prev = Array.isArray(m.prev) ? m.prev : [];
  for (let i = prev.length - 1; i >= 0; i--) { if (prev[i] !== m.fp && pdfAnnoTotal(prev[i]) > 0) return prev[i]; }
  /* prev 목록에 없어도, 다른 지문에 필기가 남아 있으면 후보 */
  const P = pdfEnsure();
  const cands = Object.keys(P.anno).filter(fp => fp !== m.fp && pdfAnnoTotal(fp) > 0);
  return cands.length ? cands[cands.length - 1] : null;
}
function pvMismatch() {
  if (!PV.slot || !PV.fp) return null;
  if (pdfAnnoTotal(PV.fp) > 0) return null;            /* 이 판본에 이미 필기가 있으면 안내하지 않는다 */
  const old = pvPrevAnnoFp(PV.slot); if (!old) return null;
  return { old: old, n: pdfAnnoTotal(old), newFp: PV.fp };
}
function pvRenderBanner() {
  const b = document.getElementById('pvBanner'); if (!b) return;
  const mm = pvMismatch();
  if (!mm || PV.mismatchDismissed) { b.style.display = 'none'; b.innerHTML = ''; return; }
  b.style.display = '';
  b.className = 'pv-banner warn';
  b.innerHTML = '<div class="pv-bn-t">' + pvIcon('alert', 15) + '<b>판본이 달라 형광펜 위치가 어긋날 수 있어요</b></div>' +
    '<p>이 PDF의 지문(' + esc(mm.newFp) + ')이 필기를 저장한 판본(' + esc(mm.old) + ')과 달라요. 예전 필기 ' + mm.n + '개는 지우지 않고 보관 중입니다.</p>' +
    '<div class="pv-bn-b"><button class="pv-btn pri" data-act="pvbanner-load">이전 판본 필기 불러오기</button>' +
      '<button class="pv-btn" data-act="pvbanner-exp">이전 필기 PDF로 내보내기</button>' +
      '<button class="pv-btn ghost" data-act="pvbanner-hide">새 판본에서 새로 시작</button></div>';
}

/* ---------- 렌더 ---------- */
async function pvGo(page, opt) {
  if (!PV.doc) return;
  page = Math.max(1, Math.min(PV.numPages || 1, page | 0 || 1));
  PV.page = page;
  PV.popId = null;
  const pop = document.getElementById('pvMemoPop'); if (pop) pop.style.display = 'none';
  const seq = ++PV.seq;
  pvUpdateChrome();
  let pageObj;
  try { pageObj = await PV.doc.getPage(page); } catch (e) { toast('쪽을 불러오지 못했어요'); return; }
  if (seq !== PV.seq) return;
  const base = pageObj.getViewport({ scale: 1 });
  const stage = document.getElementById('pvStage');
  const wide = window.innerWidth >= 900 && !document.body.classList.contains('pv-narrow');
  let availW = Math.max(220, (stage.clientWidth || 800) - (wide ? 48 : 16));
  let cssScale = availW / base.width;
  if (wide) { const maxH = Math.max(260, window.innerHeight - 56 - 86 - 52); if (base.height * cssScale > maxH) cssScale = maxH / base.height; }
  const cssW = Math.max(120, Math.floor(base.width * cssScale)), cssH = Math.max(160, Math.floor(base.height * cssScale));
  const dpr = Math.min(2.5, window.devicePixelRatio || 1);
  const vp = pageObj.getViewport({ scale: cssScale * dpr });
  const cv = document.getElementById('pvCanvas');
  cv.width = Math.max(1, Math.floor(vp.width)); cv.height = Math.max(1, Math.floor(vp.height));
  cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px';
  const wrap = document.getElementById('pvPageWrap');
  wrap.style.width = cssW + 'px'; wrap.style.height = cssH + 'px';
  const ctx = cv.getContext('2d');
  try { if (PV.renderTask) PV.renderTask.cancel(); } catch (e) {}
  const task = pageObj.render({ canvasContext: ctx, viewport: vp });
  PV.renderTask = task;
  try { await task.promise; } catch (e) { if (e && (e.name === 'RenderingCancelledException' || String(e).indexOf('cancel') >= 0)) return; toast('쪽을 그리지 못했어요'); return; }
  if (seq !== PV.seq) return;
  PV.renderTask = null;
  PV.dim = { w: cssW, h: cssH };
  pvDrawOverlay();
  pvSavePos();
}
function pvSavePos() {
  if (!PV.fp) return;
  const A = pdfAnnoRoot(PV.fp, true);
  A.last = { page: PV.page, at: new Date().toISOString() };
  const P = pdfEnsure();
  P.last = { slot: PV.slot, fp: PV.fp, stepId: PV.stepId, page: PV.page, at: A.last.at };
  if (!pvSaveT) pvSaveT = setTimeout(() => { pvSaveT = null; save(); }, 350);
}
let pvSaveT = null;

function pvUpdateChrome() {
  const no = document.getElementById('pvPdfNo'), tot = document.getElementById('pvPdfTot'), go = document.getElementById('pvGoto');
  if (no) no.textContent = PV.page; if (tot) tot.textContent = '/ ' + (PV.numPages || 1);
  if (go && document.activeElement !== go) go.value = PV.page;
  const st = PV.stepId ? bookStepById(PV.stepId) : null;
  const orig = document.getElementById('pvOrig');
  if (orig) orig.textContent = st ? pvOrigLabel(st, PV.page, PV.slot) : '';
  const tb = document.getElementById('pvToolbar');
  if (tb && tb.children.length) { const d = tb.querySelector('.pv-done'); if (d) d.outerHTML = pvDoneBtnHtml(); }
  const mk = document.getElementById('pvMarkState'); if (mk) {}
}

/* ---------- 겹침 레이어 (형광펜·펜·핀) ---------- */
function pvDrawOverlay() {
  const dim = PV.dim; if (!dim) return;
  const svg = document.getElementById('pvInk'); if (!svg) return;
  svg.setAttribute('viewBox', '0 0 ' + dim.w + ' ' + dim.h);
  svg.style.width = dim.w + 'px'; svg.style.height = dim.h + 'px';
  const A = pdfPageAnno(PV.fp, PV.page) || { hl: [], pen: [], pin: [] };
  let s = '';
  (A.hl || []).forEach(h => {
    s += '<rect x="' + (h.x * dim.w).toFixed(2) + '" y="' + (h.y * dim.h).toFixed(2) + '" width="' + Math.max(1, h.w * dim.w).toFixed(2) + '" height="' + Math.max(1, h.h * dim.h).toFixed(2) + '" rx="3" fill="' + esc(h.c) + '" fill-opacity="0.45"/>';
  });
  (A.pen || []).forEach(p => {
    const pts = pvSnapPts(p.pts, dim);
    s += '<polyline points="' + pts + '" fill="none" stroke="' + esc(p.c) + '" stroke-width="' + Math.max(1.2, p.w * dim.w).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>';
  });
  const d = PV.drag;
  if (d) {
    if (d.mode === 'hl' && d.temp) {
      const h = d.temp;
      s += '<rect x="' + (h.x * dim.w).toFixed(2) + '" y="' + (h.y * dim.h).toFixed(2) + '" width="' + Math.max(1, h.w * dim.w).toFixed(2) + '" height="' + Math.max(1, h.h * dim.h).toFixed(2) + '" rx="3" fill="' + esc(PV.col.hl) + '" fill-opacity="0.35"/>';
    }
    if (d.mode === 'pen' && d.pts && d.pts.length > 1) {
      s += '<polyline points="' + pvSnapPts(d.pts, dim) + '" fill="none" stroke="' + esc(PV.col.pen) + '" stroke-width="' + Math.max(1.2, PV.penW * dim.w).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>';
    }
  }
  svg.innerHTML = s;
  svg.classList.toggle('active', PV.tool !== 'read');
  const pinsEl = document.getElementById('pvPins');
  if (pinsEl) {
    pinsEl.innerHTML = (A.pin || []).map(p => '<button class="pv-pin' + (PV.popId === p.id ? ' on' : '') + '" data-act="pvpin" data-id="' + esc(p.id) + '" style="left:' + (p.x * dim.w).toFixed(1) + 'px;top:' + (p.y * dim.h).toFixed(1) + 'px">' + p.n + '</button>').join('');
  }
}
function pvSnapPts(pts, dim) {
  return (pts || []).map(q => (q[0] * dim.w).toFixed(1) + ',' + (q[1] * dim.h).toFixed(1)).join(' ');
}

/* ---------- 포인터(그리기) ---------- */
function pvBind() {
  const svg = document.getElementById('pvInk'); if (!svg || svg._pvBound) return;
  svg._pvBound = true;
  const ptOf = e => { const r = svg.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))]; };
  svg.addEventListener('pointerdown', e => {
    if (PV.tool === 'read') return;
    e.preventDefault();
    try { svg.setPointerCapture(e.pointerId); } catch (er) {}
    const pt = ptOf(e);
    if (PV.tool === 'hl') { PV.drag = { mode: 'hl', x0: pt[0], y0: pt[1], temp: null }; }
    else if (PV.tool === 'pen') { PV.drag = { mode: 'pen', pts: [pt] }; }
    else if (PV.tool === 'eraser') { pvEraseAt(pt[0], pt[1]); }
    else if (PV.tool === 'memo') { pvOpenMemoEditor(null, pt[0], pt[1]); }
  });
  svg.addEventListener('pointermove', e => {
    const d = PV.drag; if (!d) return;
    e.preventDefault();
    const pt = ptOf(e);
    if (d.mode === 'hl') {
      d.temp = { x: Math.min(d.x0, pt[0]), y: Math.min(d.y0, pt[1]), w: Math.abs(pt[0] - d.x0), h: Math.abs(pt[1] - d.y0), c: PV.col.hl };
      pvDrawOverlay();
    } else if (d.mode === 'pen') {
      const last = d.pts[d.pts.length - 1];
      if (Math.hypot(pt[0] - last[0], pt[1] - last[1]) > 0.003) { d.pts.push(pt); pvDrawOverlay(); }
    }
  });
  const end = e => {
    const d = PV.drag; if (!d) return; PV.drag = null;
    if (d.mode === 'hl' && d.temp) {
      const t = d.temp;
      if (t.w > 0.006 && t.h > 0.004) {
        const A = pdfEnsurePageAnno(PV.fp, PV.page); pvPushUndo();
        A.hl.push({ id: pvId(), x: +t.x.toFixed(4), y: +t.y.toFixed(4), w: +t.w.toFixed(4), h: +t.h.toFixed(4), c: PV.col.hl });
        pvAfterEdit();
      } else { pvDrawOverlay(); toast('형광펜은 끌어서 칠해 주세요'); }
    } else if (d.mode === 'pen' && d.pts && d.pts.length > 1) {
      const pts = pvSimplify(d.pts, 0.0012);
      if (pts.length > 1) {
        const A = pdfEnsurePageAnno(PV.fp, PV.page); pvPushUndo();
        A.pen.push({ id: pvId(), c: PV.col.pen, w: PV.penW, pts: pts.map(p => [+p[0].toFixed(4), +p[1].toFixed(4)]) });
        pvAfterEdit();
      } else pvDrawOverlay();
    } else pvDrawOverlay();
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  /* 스와이프로 쪽 넘기기 (읽기 도구일 때, 손가락 한 번) */
  const stage = document.getElementById('pvStage');
  if (stage && !stage._pvSw) {
    stage._pvSw = true; let sx = 0, sy = 0, st0 = 0;
    stage.addEventListener('touchstart', e => { if (e.touches.length !== 1 || PV.tool !== 'read') return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; st0 = Date.now(); }, { passive: true });
    stage.addEventListener('touchend', e => {
      if (PV.tool !== 'read' || !e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Date.now() - st0 < 600 && Math.abs(dx) > 60 && Math.abs(dy) < 50) { if (dx < 0 && PV.page < PV.numPages) pvGo(PV.page + 1); else if (dx > 0 && PV.page > 1) pvGo(PV.page - 1); }
    }, { passive: true });
  }
}
function pvId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function pvSimplify(pts, eps) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) { const l = out[out.length - 1]; if (Math.hypot(pts[i][0] - l[0], pts[i][1] - l[1]) >= Math.max(eps, 0.0025)) out.push(pts[i]); }
  const last = pts[pts.length - 1]; if (out[out.length - 1] !== last) out.push(last);
  return out;
}
function pvPushUndo() {
  const A = pdfPageAnno(PV.fp, PV.page);
  PV.hist.push({ page: PV.page, state: JSON.stringify(A || { hl: [], pen: [], pin: [] }) });
  if (PV.hist.length > 60) PV.hist.shift();
  PV.fut = [];
}
function pvAfterEdit() { PV.popId = null; pvDrawOverlay(); pvRenderDrawer(); save(); pvFlashSaved(); }
function pvFlashSaved() {
  const s = document.getElementById('pvSaved'); if (!s) return;
  s.classList.add('on'); clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove('on'), 900);
}
function pvEraseAt(x, y) {
  const A = pdfPageAnno(PV.fp, PV.page); if (!A) return;
  let best = null;
  (A.hl || []).forEach(h => { if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { const d = Math.abs(x - (h.x + h.w / 2)); if (!best || d < best.d) best = { kind: 'hl', id: h.id, d: d }; } });
  (A.pen || []).forEach(p => { (p.pts || []).forEach(pt => { const d = Math.hypot(pt[0] - x, pt[1] - y); if (d < 0.015 && (!best || d < best.d)) best = { kind: 'pen', id: p.id, d: d }; }); });
  (A.pin || []).forEach(p => { const d = Math.hypot(p.x - x, p.y - y); if (d < 0.022 && (!best || d < best.d)) best = { kind: 'pin', id: p.id, d: d }; });
  if (!best) return;
  pvPushUndo();
  const P = pdfEnsurePageAnno(PV.fp, PV.page);
  if (best.kind === 'hl') P.hl = P.hl.filter(z => z.id !== best.id);
  if (best.kind === 'pen') P.pen = P.pen.filter(z => z.id !== best.id);
  if (best.kind === 'pin') P.pin = P.pin.filter(z => z.id !== best.id);
  pvAfterEdit();
  toast('지웠어요 — 실행취소로 되돌릴 수 있어요');
}
function pvUndo() {
  const h = PV.hist.pop(); if (!h) { toast('되돌릴 것이 없어요'); return; }
  const root = pdfAnnoRoot(PV.fp, true);
  PV.fut.push({ page: h.page, state: JSON.stringify(root.pages[h.page] || { hl: [], pen: [], pin: [] }) });
  root.pages[h.page] = JSON.parse(h.state);
  if (h.page !== PV.page) { PV.seq++; pvRenderPageQuick(h.page); } else { pvDrawOverlay(); }
  pvRenderDrawer(); save(); pvFlashSaved();
}
function pvRedo() {
  const h = PV.fut.pop(); if (!h) { toast('다시 실행할 것이 없어요'); return; }
  const root = pdfAnnoRoot(PV.fp, true);
  PV.hist.push({ page: h.page, state: JSON.stringify(root.pages[h.page] || { hl: [], pen: [], pin: [] }) });
  root.pages[h.page] = JSON.parse(h.state);
  if (h.page !== PV.page) { PV.seq++; pvRenderPageQuick(h.page); } else { pvDrawOverlay(); }
  pvRenderDrawer(); save(); pvFlashSaved();
}
async function pvRenderPageQuick(page) { const keep = PV.page; await pvGo(page, { silent: true }); }

/* ---------- 핀 메모 ---------- */
function pvOpenMemoEditor(id, x, y) {
  PV.popId = null;
  PV.draft = { x: x, y: y };
  const pop = document.getElementById('pvMemoPop'); if (!pop) return;
  const dim = PV.dim;
  const left = Math.min(dim.w - 216, Math.max(6, x * dim.w + 12));
  const top = Math.min(dim.h - 150, Math.max(6, y * dim.h - 20));
  pop.style.left = left + 'px'; pop.style.top = top + 'px'; pop.style.display = '';
  pop.innerHTML = '<div class="pv-mp-h"><b>p.' + pvEstOrig(PV.page) + ' 메모</b><button data-act="pvpin-cancel" aria-label="닫기">' + pvIcon('x', 13) + '</button></div>' +
    '<textarea id="pvMemoText" class="pv-mp-ta" rows="3" placeholder="이 쪽에 남길 메모 (예: 기핍(氣乏)=기허(氣虛) — 같은 말)"></textarea>' +
    '<div class="pv-mp-b"><button class="pv-btn ghost" data-act="pvpin-cancel">취소</button><button class="pv-btn pri" data-act="pvpin-save" data-mode="new">저장</button></div>';
  setTimeout(() => { const ta = document.getElementById('pvMemoText'); if (ta) ta.focus(); }, 30);
}
function pvOpenPin(id) {
  const A = pdfPageAnno(PV.fp, PV.page); if (!A) return;
  const p = (A.pin || []).find(z => z.id === id); if (!p) return;
  if (PV.popId === id) { PV.popId = null; document.getElementById('pvMemoPop').style.display = 'none'; pvDrawOverlay(); return; }
  PV.popId = id;
  const pop = document.getElementById('pvMemoPop'); const dim = PV.dim;
  const left = Math.min(dim.w - 216, Math.max(6, p.x * dim.w + 12));
  const top = Math.min(dim.h - 130, Math.max(6, p.y * dim.h - 24));
  pop.style.left = left + 'px'; pop.style.top = top + 'px'; pop.style.display = '';
  pop.innerHTML = '<div class="pv-mp-h"><i>' + p.n + '</i><b>p.' + pvEstOrig(PV.page) + ' 메모</b><button data-act="pvpin-cancel" aria-label="닫기">' + pvIcon('x', 13) + '</button></div>' +
    '<p class="pv-mp-tx">' + esc(p.text || '') + '</p>' +
    '<div class="pv-mp-b"><button class="pv-btn ghost" data-act="pvpin-del" data-id="' + esc(id) + '">삭제</button><button class="pv-btn pri" data-act="pvpin-edit" data-id="' + esc(id) + '">수정</button></div>';
  pvDrawOverlay();
}
function pvMemoEdit(id) {
  const A = pdfPageAnno(PV.fp, PV.page); if (!A) return;
  const p = (A.pin || []).find(z => z.id === id); if (!p) return;
  const pop = document.getElementById('pvMemoPop');
  pop.innerHTML = '<div class="pv-mp-h"><i>' + p.n + '</i><b>p.' + pvEstOrig(PV.page) + ' 메모 수정</b><button data-act="pvpin-cancel">' + pvIcon('x', 13) + '</button></div>' +
    '<textarea id="pvMemoText" class="pv-mp-ta" rows="3">' + esc(p.text || '') + '</textarea>' +
    '<div class="pv-mp-b"><button class="pv-btn ghost" data-act="pvpin-cancel">취소</button><button class="pv-btn pri" data-act="pvpin-save" data-mode="edit" data-id="' + esc(id) + '">저장</button></div>';
  setTimeout(() => { const ta = document.getElementById('pvMemoText'); if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } }, 30);
}
function pvMemoSave(mode, id) {
  const ta = document.getElementById('pvMemoText'); const text = ta ? ta.value.trim() : '';
  if (!text) { toast('메모 내용을 입력해 주세요'); return; }
  const A = pdfEnsurePageAnno(PV.fp, PV.page);
  pvPushUndo();
  if (mode === 'edit') {
    const p = (A.pin || []).find(z => z.id === id); if (p) p.text = text;
  } else {
    const d = PV.draft || { x: 0.5, y: 0.2 };
    const n = (A.pin || []).reduce((m, z) => Math.max(m, z.n || 0), 0) + 1;
    A.pin.push({ id: pvId(), x: +Math.max(0.02, Math.min(0.98, d.x)).toFixed(4), y: +Math.max(0.02, Math.min(0.98, d.y)).toFixed(4), n: n, text: text });
  }
  PV.draft = null; PV.popId = null;
  const pop = document.getElementById('pvMemoPop'); if (pop) pop.style.display = 'none';
  pvAfterEdit(); toast('메모를 저장했어요');
}
function pvMemoDel(id) {
  pvPushUndo();
  const A = pdfEnsurePageAnno(PV.fp, PV.page);
  A.pin = A.pin.filter(z => z.id !== id);
  PV.popId = null; const pop = document.getElementById('pvMemoPop'); if (pop) pop.style.display = 'none';
  pvAfterEdit(); toast('메모를 지웠어요');
}
function pvEstOrig(page) {
  const st = PV.stepId ? bookStepById(PV.stepId) : null;
  if (st) { const l = pvOrigLabel(st, page, PV.slot); const m = /p\.(\d+)/.exec(l); if (m) return m[1]; }
  const a = pdfAnnoRoot(PV.fp);
  return a && a.last ? page : page;
}

/* ---------- 도구막대 · 완료 ---------- */
function pvDoneBtnHtml() {
  const st = PV.stepId ? bookStepById(PV.stepId) : null;
  if (!st) return '<button class="pv-done" data-act="pvdonepdf" disabled>완료 · 단원을 고르세요</button>';
  const reads = stepReads(st.id);
  const today = logTodayEntry(st.id, 'rx', 'pdf');
  if (today) {
    return '<span class="pv-done on">' + pvIcon('check', 14) + '오늘 PDF ' + (reads.pdf || 1) + '독 완료</span>' +
      '<button class="pv-undone" data-act="readundo" data-id="' + esc(st.id) + '" data-mode="pdf" data-pillar="rx">되돌리기</button>';
  }
  return '<button class="pv-done" data-act="pvdonepdf">' + pvIcon('check', 14) + '완료 · PDF ' + ((reads.pdf || 0) + 1) + '독</button>';
}
function pvToolbarHtml() {
  const tool = (k, label, opt) => {
    opt = opt || {};
    const dots = (opt.dots || []).map(c => '<i class="' + (PV.col[opt.key] === c ? 'on' : '') + '" style="background:' + c + '" data-act="pvcolor" data-key="' + opt.key + '" data-c="' + c + '"></i>').join('');
    return '<button class="pv-tool' + (PV.tool === k ? ' sel' : '') + (dots ? ' wide' : '') + '" data-act="pvtool" data-tool="' + k + '">' +
      pvIcon(k === 'hl' ? 'hl' : k === 'pen' ? 'pen' : k === 'memo' ? 'memo' : k === 'eraser' ? 'eraser' : 'hand', 18) +
      '<span class="lb">' + esc(label) + '</span>' + (dots ? '<span class="dots">' + dots + '</span>' : '') + '</button>';
  };
  const A = pdfAnnoRoot(PV.fp);
  const marked = A && A.marks && A.marks.some(m => m.page === PV.page && m.fp === PV.fp);
  const tools = tool('read', '읽기') + '<span class="pv-tbdiv"></span>' +
    tool('hl', '형광펜', { key: 'hl', dots: PV_HL_COLORS }) +
    tool('pen', '펜', { key: 'pen', dots: PV_PEN_COLORS }) +
    '<span class="pv-tbdiv"></span>' +
    tool('memo', '메모') + tool('eraser', '지우개') +
    '<button class="pv-tool" data-act="pvundo">' + pvIcon('undo', 18) + '<span class="lb">실행취소</span></button>' +
    '<button class="pv-tool pv-redo" data-act="pvredo">' + pvIcon('redo', 18) + '<span class="lb">다시실행</span></button>' +
    '<button class="pv-tool' + (marked ? ' sel' : '') + '" data-act="pvmark">' + pvIcon(marked ? 'markf' : 'mark', 18) + '<span class="lb">책갈피</span></button>';
  return '<div class="pv-tools">' + tools + '</div><div class="pv-tbend">' + pvDoneBtnHtml() + '</div>';
}

function pvToggleMark() {
  const A = pdfAnnoRoot(PV.fp, true);
  const i = A.marks.findIndex(m => m.page === PV.page);
  if (i >= 0) { A.marks.splice(i, 1); toast('책갈피를 뺐어요'); }
  else { const stm = PV.stepId ? bookStepById(PV.stepId) : null; A.marks.push({ page: PV.page, stepId: PV.stepId || '', label: stm ? stm.title : (pvSlotLabel(PV.slot) + ' PDF ' + PV.page), at: new Date().toISOString() }); toast('책갈피를 꽂았어요'); }
  A.marks.sort((a, b) => a.page - b.page);
  save(); document.getElementById('pvToolbar').innerHTML = pvToolbarHtml(); pvRenderDrawer(); pvFlashSaved();
}

/* ---------- 좌측 서랍 (교재 목차 · 책갈피 · 내 메모) ---------- */
function pvRenderDrawer() {
  const el = document.getElementById('pvDList'); if (!el) return;
  const tab = PV.dtab || 'toc';
  document.querySelectorAll('.pv-dtabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  const A = pdfAnnoRoot(PV.fp);
  if (tab === 'toc') {
    const vols = [1, 2, 3];
    let h = '';
    vols.forEach(v => {
      const steps = BOOK_STEPS.filter(s => s.vol === v);
      const volName = v === 1 ? '1권 · 한약의 경험' : v === 2 ? '2권 · 기초한방병리' : '3권 · 처방해설';
      h += '<div class="pv-dvol">' + volName + ' <em>' + steps.length + (v === 1 ? '처방' : v === 2 ? '단원' : '처방') + '</em></div>';
      let lastChap = null;
      steps.forEach(s => {
        const chap = v === 1 ? (s.chapNo + ' ' + s.chap) : (v === 2 ? s.chap : null);
        if (chap && chap !== lastChap) { h += '<div class="pv-dch">' + esc(chap) + '</div>'; lastChap = chap; }
        const n = pdfStepAnnoCount(PV.fp, s.id);
        const rg = pvMapFor(PV.slot, s.id);
        const on = PV.stepId === s.id;
        h += '<button class="pv-di' + (on ? ' on' : '') + '" data-act="pvstep" data-step="' + s.id + '">' +
          '<span class="no">' + pvStepNo(s) + '</span><b>' + esc(s.title) + '</b>' +
          (n ? '<span class="pen-n">필기 ' + n + '</span>' : '') +
          '<span class="pg">' + (rg ? 'PDF ' + rg[0] : 'p.' + s.p.body) + '</span></button>';
      });
    });
    el.innerHTML = h;
  } else if (tab === 'marks') {
    const marks = (A && A.marks) ? A.marks : [];
    el.innerHTML = marks.length ? marks.map(m =>
      '<div class="pv-drow"><button class="pv-drow-b" data-act="pvgopage" data-page="' + m.page + '"><b>' + esc(m.label || ('PDF ' + m.page)) + '</b><span>PDF ' + m.page + '</span></button>' +
      '<button class="pv-drow-x" data-act="pvmarkdel" data-page="' + m.page + '" aria-label="책갈피 빼기">' + pvIcon('x', 12) + '</button></div>').join('')
      : '<div class="pv-dempty">' + pvIcon('mark', 18) + '<b>책갈피가 없어요</b><span>도구막대의 책갈피를 누르면 이 쪽이 여기에 모입니다.</span></div>';
  } else {
    const rows = [];
    if (A) Object.keys(A.pages).forEach(pg => { ((A.pages[pg] || {}).pin || []).forEach(p => rows.push({ page: +pg, p: p })); });
    rows.sort((a, b) => a.page - b.page);
    el.innerHTML = rows.length ? rows.map(r =>
      '<div class="pv-drow"><button class="pv-drow-b" data-act="pvgomemo" data-page="' + r.page + '" data-id="' + esc(r.p.id) + '"><b><i>' + r.p.n + '</i>' + esc(r.p.text.slice(0, 60)) + '</b><span>PDF ' + r.page + '</span></button>' +
      '<button class="pv-drow-x" data-act="pvgomemo" data-page="' + r.page + '" data-id="' + esc(r.p.id) + '" aria-label="메모 열기">' + pvIcon('chevR', 12) + '</button></div>').join('')
      : '<div class="pv-dempty">' + pvIcon('memo', 18) + '<b>메모가 없어요</b><span>메모 도구로 쪽을 누르면 그 자리에 핀 메모를 남길 수 있어요.</span></div>';
  }
}
function pvStepJump(stepId) {
  const st = bookStepById(stepId); if (!st) return;
  const rg = pvMapFor(PV.slot, stepId);
  if (rg) {
    PV.stepId = stepId; PV.page = rg[0]; PV.hist = []; PV.fut = [];
    document.getElementById('pvTitle').textContent = st.vol + '권 ' + pvStepNo(st) + ' · ' + st.title;
    document.getElementById('pvHanja').textContent = st.hanja || '';
    sessStart('rx|pdf|' + stepId);
    pvRenderDrawer();
    pvGo(rg[0]);
    pvCloseDrawer();
    return;
  }
  const want = pvSlotForStep(st);
  const other = pvDocMeta(want) ? want : (pvDocMeta('full') ? 'full' : null);
  if (other && other !== PV.slot) { go('pdf/' + stepId); pvCloseDrawer(); return; }
  toast('이 PDF에서 이 단원 쪽을 찾지 못했어요 — 다른 PDF를 올리거나 PDF 쪽 번호로 이동해 주세요');
}
function pvCloseDrawer() { document.body.classList.remove('pv-drawer-open'); PV.drawerOpen = false; }

/* ---------- PDF 내보내기 (pdf-lib) ---------- */
function pvExportScopes() {
  const out = [];
  const st = PV.stepId ? bookStepById(PV.stepId) : null;
  if (st) {
    const rg = pvMapFor(PV.slot, st.id);
    if (rg) out.push({ k: 'step', t: '이 단원만', d: st.title + ' · PDF ' + rg[0] + '~' + rg[1] + ' (' + (rg[1] - rg[0] + 1) + '쪽)', a: rg[0], b: rg[1] });
  }
  if (st) {
    const vr = pvVolRange(PV.slot, st.vol);
    if (vr) out.push({ k: 'vol', t: '권별 · ' + st.vol + '권', d: (vr[1] - vr[0] + 1) + '쪽', a: vr[0], b: vr[1] });
  } else if (PV.slot !== 'full') {
    out.push({ k: 'vol', t: '권별 · ' + pvSlotLabel(PV.slot), d: PV.numPages + '쪽', a: 1, b: PV.numPages });
  }
  out.push({ k: 'full', t: '전권', d: PV.numPages + '쪽 (이 PDF 전체)', a: 1, b: PV.numPages });
  return out;
}
function pvOpenExport() {
  const sc = pvExportScopes();
  const mm = pvMismatch();
  const body = '<p class="hint" style="margin:-2px 0 10px">형광펜·펜 선은 PDF 벡터로, 핀 메모는 쪽 아래 메모 상자로 합쳐 새 PDF 파일로 내려받습니다. 원본 PDF는 바뀌지 않아요.</p>' +
    (mm ? '<div class="notice" style="background:#fff7ed;border-color:#fed7aa;color:#9a3412;margin-bottom:10px">이 PDF는 필기를 저장한 판본과 달라요. 지금 범위에는 새 판본 기준 필기만 들어갑니다.</div>' : '') +
    sc.map(x => '<button class="pv-expopt" data-act="pvexpdo" data-scope="' + x.k + '" data-a="' + x.a + '" data-b="' + x.b + '">' +
      '<span class="pv-eo-ic">' + pvIcon('download', 16) + '</span><span class="pv-eo-t"><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span></span>' + pvIcon('chevR', 14) + '</button>').join('') +
    '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-act="closesheet">취소</button>';
  openSheet('PDF로 내보내기', body);
}
async function pvBuildExport(opts) {
  if (!window.PDFLib) throw new Error('pdf-lib을 불러오지 못했어요 — 연결을 확인해 주세요');
  const { PDFDocument, rgb, LineCapStyle } = PDFLib;
  const a = Math.max(1, opts.a | 0), b = Math.min(PV.numPages, opts.b | 0);
  const rec = await pdfIdbGet(PV.slot); if (!rec) throw new Error('이 기기에 PDF 파일이 없어요');
  const src = await PDFDocument.load(rec.buf, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const idxs = []; for (let p = a; p <= b; p++) idxs.push(p - 1);
  const copied = await out.copyPages(src, idxs);
  copied.forEach(p => out.addPage(p));
  const A = pdfAnnoRoot(PV.fp);
  const pagesA = (A && A.pages) ? A.pages : {};
  const hex = h => { const s = String(h || '#000000').replace('#', ''); return rgb(parseInt(s.slice(0, 2), 16) / 255, parseInt(s.slice(2, 4), 16) / 255, parseInt(s.slice(4, 6), 16) / 255); };
  let drawn = { hl: 0, pen: 0, pin: 0, memoPages: 0 };
  const outs = out.getPages();
  for (let k = 0; k < idxs.length; k++) {
    const orig = idxs[k] + 1;
    const pa = pagesA[orig]; if (!pa) continue;
    const pg = outs[k]; const sz = pg.getSize(); const W = sz.width, H = sz.height;
    (pa.hl || []).forEach(h => {
      pg.drawRectangle({ x: h.x * W, y: H - (h.y + h.h) * H, width: h.w * W, height: h.h * H, color: hex(h.c), opacity: 0.45, borderWidth: 0 });
      drawn.hl++;
    });
    (pa.pen || []).forEach(p => {
      const pts = p.pts || []; const th = Math.max(1, (p.w || 0.004) * W); const col = hex(p.c);
      for (let i = 1; i < pts.length; i++) {
        pg.drawLine({ start: { x: pts[i - 1][0] * W, y: H - pts[i - 1][1] * H }, end: { x: pts[i][0] * W, y: H - pts[i][1] * H }, thickness: th, color: col, opacity: 0.9, lineCap: LineCapStyle.Round });
      }
      drawn.pen++;
    });
    const pins = pa.pin || [];
    if (pins.length) {
      drawn.pin += pins.length;
      for (const pin of pins) {
        const png = await out.embedPng(await pvPinPng(pin.n));
        const r = Math.min(W, H) * 0.018;
        pg.drawImage(png, { x: pin.x * W - r, y: H - pin.y * H - r, width: r * 2, height: r * 2 });
      }
      /* 쪽 아래 메모 상자 — 상자가 많으면 뒤에 메모 페이지만 덧붙인다 */
      const items = pins.map(p => ({ n: p.n, orig: pvEstOrigFor(orig), text: p.text || '' }));
      let rest = items, first = true, guard = 0, curPage = pg, room = H * 0.5 - 16;
      while (rest.length && guard++ < 12) {
        const placed = pvMemoLayout(W, rest, room, first ? null : orig);
        if (!placed.items.length) { curPage = out.addPage([W, H]); room = H * 0.62; continue; }
        const made = pvMemoCanvas(W, placed.items, first ? null : orig);
        const png = await out.embedPng(await pvCanvasPng(made.canvas));
        curPage.drawImage(png, { x: 14, y: 14, width: made.wpt, height: made.hpt });
        rest = rest.slice(placed.items.length);
        first = false;
        drawn.memoPages++;
        if (rest.length) { curPage = out.addPage([W, H]); room = H * 0.62; }
      }
    }
  }
  const bytes = await out.save();
  return { bytes: bytes, a: a, b: b, drawn: drawn, pages: idxs.length };
}
function pvStepAtPage(slot, page) {
  for (const s of BOOK_STEPS) { const rg = pvMapFor(slot, s.id); if (rg && page >= rg[0] && page <= rg[1]) return s; }
  return null;
}
function pvEstOrigFor(page) {
  const st = pvStepAtPage(PV.slot, page) || (PV.stepId ? bookStepById(PV.stepId) : null);
  if (st) {
    const rg = pvMapFor(PV.slot, st.id);
    if (st.vol === 1 && rg && page >= rg[0] && page <= rg[1]) return String(st.p.body + (page - rg[0]));
    return String(st.p.body);
  }
  return String(page);
}
function pvPinPng(n) {
  return new Promise(res => {
    const c = document.createElement('canvas'); c.width = 96; c.height = 96; const g = c.getContext('2d');
    g.beginPath(); g.arc(48, 48, 44, 0, Math.PI * 2); g.fillStyle = '#0F766E'; g.fill();
    g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke();
    g.fillStyle = '#ffffff'; g.font = '900 52px -apple-system,"Noto Sans KR",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(n), 48, 51);
    c.toBlob(bl => bl.arrayBuffer().then(ab => res(ab)), 'image/png');
  });
}
function pvCanvasPng(c) { return new Promise(res => c.toBlob(bl => bl.arrayBuffer().then(ab => res(ab)), 'image/png')); }
const PV_FONT = "'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif";
function pvWrapText(g, text, maxW) {
  const lines = [];
  String(text || '').split(/\n/).forEach(par => {
    let line = '';
    for (const ch of par) {
      const test = line + ch;
      if (g.measureText(test).width > maxW && line) { lines.push(line); line = ch; } else line = test;
    }
    lines.push(line);
  });
  return lines;
}
function pvMemoLayout(Wpt, items, maxHpt, contPage) {
  const sc = 2; const boxW = Wpt - 28; const padX = 14 * sc, padTop = 9 * sc, headH = 20 * sc, lineH = 19.5 * sc, padBot = 10 * sc, gap = 6 * sc;
  const cv = document.createElement('canvas'); const g = cv.getContext('2d');
  g.font = '650 ' + (12.5 * sc) + 'px ' + PV_FONT;
  const maxW = (boxW - 48) * sc;
  let used = (contPage ? headH : 0); const out = [];
  for (const it of items) {
    const lines = pvWrapText(g, it.text, maxW);
    const h = padTop + headH + lines.length * lineH + padBot;
    if (out.length && used + h + gap > maxHpt * sc) break;
    out.push(Object.assign({ lines: lines, h: h }, it)); used += h + gap;
  }
  return { items: out };
}
function pvMemoCanvas(Wpt, items, contPage) {
  const sc = 2; const boxW = Wpt - 28; const padX = 14 * sc, padTop = 9 * sc, headH = 20 * sc, lineH = 19.5 * sc, padBot = 10 * sc, gap = 6 * sc;
  const cv = document.createElement('canvas'); const g = cv.getContext('2d');
  g.font = '650 ' + (12.5 * sc) + 'px ' + PV_FONT;
  const maxW = (boxW - 48) * sc;
  const boxes = items.map((it, i) => {
    const lines = it.lines || pvWrapText(g, it.text, maxW);
    const h = padTop + headH + lines.length * lineH + padBot;
    return { it: it, lines: lines, h: h, n: i };
  });
  let total = boxes.reduce((a, b) => a + b.h, 0) + gap * Math.max(0, boxes.length - 1);
  const extraHead = contPage ? (30 * sc) : 0;
  total += extraHead + 8;
  cv.width = Math.round(boxW * sc); cv.height = Math.ceil(total);
  g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, cv.width, cv.height);
  let y = extraHead;
  if (contPage) {
    g.font = '800 ' + (11.5 * sc) + 'px ' + PV_FONT; g.fillStyle = '#92400E'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    g.fillText('p.' + contPage + ' 메모 이어서', padX, y - 8);
  }
  boxes.forEach(b => {
    /* 상자 */
    const r = 10 * sc;
    g.beginPath(); g.moveTo(padX + r, y); g.lineTo(cv.width - padX - r, y); g.quadraticCurveTo(cv.width - padX, y, cv.width - padX, y + r);
    g.lineTo(cv.width - padX, y + b.h - r); g.quadraticCurveTo(cv.width - padX, y + b.h, cv.width - padX - r, y + b.h);
    g.lineTo(padX + r, y + b.h); g.quadraticCurveTo(padX, y + b.h, padX, y + b.h - r); g.lineTo(padX, y + r); g.quadraticCurveTo(padX, y, padX + r, y); g.closePath();
    g.fillStyle = '#FFFBEB'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(180,83,9,.28)'; g.stroke();
    /* 윗줄 */
    g.fillStyle = '#FCD34D'; g.globalAlpha = 0.7; g.fillRect(padX, y, cv.width - padX * 2, 4 * sc); g.globalAlpha = 1;
    /* 머리글 */
    g.textBaseline = 'top'; g.textAlign = 'left';
    g.fillStyle = '#0F766E'; g.beginPath(); g.arc(padX + 18 * sc, y + padTop + 9 * sc, 9 * sc, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.font = '900 ' + (10 * sc) + 'px ' + PV_FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(b.it.n), padX + 18 * sc, y + padTop + 9.5 * sc);
    g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = '#92400E'; g.font = '800 ' + (11 * sc) + 'px ' + PV_FONT;
    g.fillText('p.' + b.it.orig + ' 메모', padX + 32 * sc, y + padTop + 2 * sc);
    /* 본문 */
    g.fillStyle = '#422006'; g.font = '650 ' + (12.5 * sc) + 'px ' + PV_FONT;
    let ly = y + padTop + headH + 2 * sc;
    b.lines.forEach(ln => { g.fillText(ln, padX + 10 * sc, ly); ly += lineH; });
    y += b.h + gap;
  });
  return { canvas: cv, wpt: boxW, hpt: cv.height / sc };
}

async function pvDoExport(scope, a, b) {
  closeSheet();
  if (PV.busy) return;
  PV.busy = true;
  toast('필기를 합쳐 PDF를 만드는 중…');
  try {
    const res = await pvBuildExport({ scope: scope, a: +a, b: +b });
    const st = PV.stepId ? bookStepById(PV.stepId) : null;
    let name = '한방병리-전권-필기.pdf';
    if (scope === 'step' && st) name = '한방병리-' + st.title + '-필기.pdf';
    else if (scope === 'vol') name = '한방병리-' + (st ? st.vol : pvSlotLabel(PV.slot)) + '권-필기.pdf';
    const blob = new Blob([res.bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const ael = document.createElement('a'); ael.href = url; ael.download = name; document.body.appendChild(ael); ael.click(); ael.remove();
    setTimeout(() => URL.revokeObjectURL(url), 6000);
    toast('PDF로 내보냈어요 · ' + res.pages + '쪽 · 형광펜 ' + res.drawn.hl + ' · 펜 ' + res.drawn.pen + ' · 메모 ' + res.drawn.pin);
    window.__lastPdfExport = { name: name, pages: res.pages, drawn: res.drawn, bytes: res.bytes.length };
  } catch (e) {
    toast('내보내지 못했어요 — ' + String((e && e.message) || e));
  }
  PV.busy = false;
}

/* ---------- 클릭 이벤트 (뷰어·라이브러리 전부) ---------- */
document.addEventListener('click', function (e) {
  const t = e.target.closest && e.target.closest('[data-act]');
  if (!t) return;
  const act = t.dataset.act;
  if (!/^pv|^pdf/.test(act)) return;
  if (act === 'pvopen') { go('pdf/view/' + (t.dataset.slot || 'full')); return; }
  if (act === 'pvlib') { go('pdf'); return; }
  if (act === 'pvpick') { e.stopPropagation(); pdfPickFile(t.dataset.slot || 'full'); return; }
  if (act === 'pvdelask') {
    const slot = t.dataset.slot;
    openSheet('이 기기에서 PDF를 지울까요',
      '<div class="notice">' + esc(pvSlotLabel(slot)) + ' PDF 파일을 이 기기에서 지웁니다. <b>형광펜·펜·메모는 지워지지 않고 그대로 남아요.</b> 서버의 기록도 그대로입니다.</div>' +
      '<button class="btn btn-ghost btn-block" style="margin-top:12px;color:#b91c1c" data-act="pvdel" data-slot="' + esc(slot) + '">이 기기에서 PDF 파일 지우기</button>' +
      '<button class="btn btn-pri btn-block" style="margin-top:8px" data-act="closesheet">취소</button>');
    return;
  }
  if (act === 'pvdel') {
    const slot = t.dataset.slot;
    pdfIdbDel(slot).catch(() => {}).then(() => { const P = pdfEnsure(); delete P.docs[slot]; save({ noSync: true }); closeSheet(); toast('이 기기에서 PDF 파일을 지웠어요'); route(); });
    return;
  }
  if (act === 'pvtool') {
    const k = t.dataset.tool;
    if (k === 'pen' && PV.tool === 'pen') {
      const i = PV_PEN_WIDTHS.indexOf(PV.penW); PV.penW = PV_PEN_WIDTHS[(i + 1) % PV_PEN_WIDTHS.length];
      toast('펜 굵기 ' + (PV.penW <= 0.004 ? '가늘게' : PV.penW <= 0.006 ? '보통' : '굵게'));
    }
    PV.tool = k; PV.popId = null;
    const pop = document.getElementById('pvMemoPop'); if (pop) pop.style.display = 'none';
    document.getElementById('pvToolbar').innerHTML = pvToolbarHtml();
    pvDrawOverlay();
    return;
  }
  if (act === 'pvcolor') {
    e.stopPropagation();
    const key = t.dataset.key, c = t.dataset.c;
    PV.col[key] = c; PV.tool = key === 'hl' ? 'hl' : 'pen';
    document.getElementById('pvToolbar').innerHTML = pvToolbarHtml(); pvDrawOverlay();
    return;
  }
  if (act === 'pvundo') { pvUndo(); return; }
  if (act === 'pvredo') { pvRedo(); return; }
  if (act === 'pvmark') { pvToggleMark(); return; }
  if (act === 'pvprev') { if (PV.page > 1) pvGo(PV.page - 1); return; }
  if (act === 'pvnext') { if (PV.page < PV.numPages) pvGo(PV.page + 1); return; }
  if (act === 'pvgopage') { pvGo(+t.dataset.page || 1); pvCloseDrawer(); return; }
  if (act === 'pvgomemo') { const pg = +t.dataset.page || 1; const id = t.dataset.id; if (pg !== PV.page) pvGo(pg).then(() => pvOpenPin(id)); else pvOpenPin(id); pvCloseDrawer(); return; }
  if (act === 'pvstep') { pvStepJump(t.dataset.step); return; }
  if (act === 'pvtoc') {
    document.body.classList.toggle('pv-drawer-open');
    if (window.innerWidth >= 900) { const cur = document.querySelector('.pv-di.on'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' }); }
    return;
  }
  if (act === 'pvscrim') { pvCloseDrawer(); return; }
  if (act === 'pvdt') { PV.dtab = t.dataset.t || 'toc'; pvRenderDrawer(); return; }
  if (act === 'pvpin') { pvOpenPin(t.dataset.id); return; }
  if (act === 'pvpin-cancel') { PV.popId = null; PV.draft = null; const pop = document.getElementById('pvMemoPop'); if (pop) pop.style.display = 'none'; pvDrawOverlay(); return; }
  if (act === 'pvpin-save') { pvMemoSave(t.dataset.mode, t.dataset.id); return; }
  if (act === 'pvpin-edit') { pvMemoEdit(t.dataset.id); return; }
  if (act === 'pvpin-del') { pvMemoDel(t.dataset.id); return; }
  if (act === 'pvdonepdf') {
    const id = PV.stepId; if (!id) { toast('먼저 단원을 골라 주세요'); return; }
    if (logTodayEntry(id, 'rx', 'pdf')) { toast('오늘은 이미 PDF로 완료했어요'); return; }
    const rg = pvMapFor(PV.slot, id); const pages = rg ? (rg[1] - rg[0] + 1) : 0;
    const res = addRead(id, 'pdf', { pillar: 'rx', pages: pages });
    toast('PDF ' + res.reads.pdf + '독 완료 · ' + res.mins + '분 기록');
    pvUpdateChrome();
    return;
  }
  if (act === 'pvexp') { pvOpenExport(); return; }
  if (act === 'pvexpdo') { pvDoExport(t.dataset.scope, t.dataset.a, t.dataset.b); return; }
  if (act === 'pvbanner-load') {
    const mm = pvMismatch(); if (!mm) return;
    const oldA = pdfAnnoRoot(mm.old), newA = pdfAnnoRoot(PV.fp, true);
    newA.pages = JSON.parse(JSON.stringify(oldA.pages || {}));
    newA.marks = JSON.parse(JSON.stringify(oldA.marks || []));
    newA.copiedFrom = mm.old;
    save(); pvRenderBanner(); pvDrawOverlay(); pvRenderDrawer(); pvUpdateChrome();
    toast('이전 판본의 필기 ' + mm.n + '개를 불러왔어요 — 어긋난 곳은 지우개로 고칠 수 있어요');
    return;
  }
  if (act === 'pvbanner-exp') {
    /* 이전 판본 필기로 PDF 내보내기: 임시로 지금 판본에 복사하지 않고, 그 지문 기준으로 내보낸다 */
    const mm = pvMismatch(); if (!mm) return;
    const keepFp = PV.fp; PV.fp = mm.old;
    pvOpenExport();
    PV.fp = keepFp;
    return;
  }
  if (act === 'pvbanner-hide') { PV.mismatchDismissed = true; pvRenderBanner(); toast('새 판본에서 새로 시작합니다 — 예전 필기는 보관돼 있어요'); return; }
  if (act === 'pvmarkdel') {
    const A = pdfAnnoRoot(PV.fp, true); A.marks = A.marks.filter(m => m.page !== +t.dataset.page); save(); pvRenderDrawer(); document.getElementById('pvToolbar').innerHTML = pvToolbarHtml(); return;
  }
});
document.addEventListener('change', function (e) {
  if (e.target && e.target.id === 'pvGoto') {
    const n = parseInt(e.target.value, 10);
    if (n >= 1 && n <= (PV.numPages || 1)) pvGo(n); else e.target.value = PV.page;
  }
});
document.addEventListener('keydown', function (e) {
  if (!PV_READY || document.body.classList.contains('pv-mode') === false) return;
  if (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (e.key === 'ArrowLeft') { if (PV.page > 1) pvGo(PV.page - 1); }
  else if (e.key === 'ArrowRight') { if (PV.page < PV.numPages) pvGo(PV.page + 1); }
  else if (e.key === 'Escape') { pvCloseDrawer(); const pop = document.getElementById('pvMemoPop'); if (pop) pop.style.display = 'none'; PV.popId = null; pvDrawOverlay(); }
});
let pvResizeT = null;
window.addEventListener('resize', function () {
  if (!PV_READY || !document.body.classList.contains('pv-mode')) return;
  clearTimeout(pvResizeT);
  pvResizeT = setTimeout(() => { if (PV.doc && PV.page) { /* 리사이즈 후 다시 재기 */ PV.seq++; pvReflow(); } }, 220);
});
async function pvReflow() {
  if (!PV.doc) return;
  const page = PV.page; PV.page = page;
  await pvGo(page, { silent: true });
}
