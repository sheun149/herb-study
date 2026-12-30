/* ===== 한약 공부방 v2 · 전체 통합 검색 (2026-12-29) =====
   대상 5종: 교재(1~3권 93단원) · 카드(교재 472+200+… / 한의학강의 2,364장) · 본초 194 · 처방 218 · 강의 46스텝
   · 색인은 처음 검색할 때 한 번 만든다(메모리 캐시). 데이터는 기존 50_book·30c_cards·20_herbs·10_formulas·curriculum 그대로.
   · 순위: 제목 정확 일치 > 제목 시작 > 제목 포함 > 본문 낱말 경계 일치 > 단순 부분문자열(‘일반하’ 속 ‘반하’ 같은 오탐은 아래로).
   · 스니펫은 검색어 주변을 잘라 <mark>로 강조하고, 누르면 해당 단원·카드·본초·처방·강의로 바로 간다. */

const GS_CATS = [['book', '교재'], ['card', '카드'], ['herb', '본초'], ['formula', '처방'], ['lecture', '강의']];
let GS_ITEMS = null;

function gsStrip(s) {
  /* 태그 섞인 글(카드 h2 의 <em>, <span class="blank"> 등)을 먼저 풀고 태그만 걷어낸다 — 엔티티를 태그보다 먼저 풀지 않는다 */
  return String(s == null ? '' : s).replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
const GS_KEY_SKIP = { svg: 1, u: 1, img: 1, links: 1, html: 1, id: 1, t: 1, ans: 1, glyph: 1, kind: 1, src: 1, blank: 1, type: 1, cls: 1, fill: 1, stroke: 1 };
function gsDeep(o, out, depth) {
  if (o == null || (depth || 0) > 7) return;
  if (typeof o === 'string') { const s = gsStrip(o); if (s) out.push(s); return; }
  if (typeof o === 'number') return;
  if (Array.isArray(o)) { o.forEach(x => gsDeep(x, out, (depth || 0) + 1)); return; }
  if (typeof o === 'object') {
    Object.keys(o).forEach(k => {
      if (GS_KEY_SKIP[k]) return;
      gsDeep(o[k], out, (depth || 0) + 1);
    });
  }
}
function gsText(o) { const out = []; gsDeep(o, out, 0); return out.join(' '); }

function gsWhereBook(st) {
  if (!st) return '';
  if (st.vol === 1) return '1권 ' + st.chapNo + ' · ' + st.sec + ' · p.' + st.p.body;
  if (st.vol === 2) return '2권 · p.' + st.p.body;
  return '3권 · p.' + st.p.body;
}
function gsVolShort(st) { return st.vol === 1 ? '1권 ' + st.chapNo : st.vol + '권'; }

function gsBuildIndex() {
  if (GS_ITEMS) return GS_ITEMS;
  const items = [];
  /* ---- 1) 교재 93단원 ---- */
  BOOK_STEPS.concat((typeof BOOK_EXTRA !== 'undefined' ? BOOK_EXTRA : [])).forEach(st => {
    const l = BOOK_LESSONS[st.id];
    if (!l) return;
    const parts = [st.title, st.hanja || '', st.chap || '', st.sec || '', l.lead || ''];
    (l.meta || []).forEach(m => parts.push(Array.isArray(m) ? m.join(' ') : String(m)));
    (l.sections || []).forEach(sec => {
      if (sec.t) parts.push(sec.t);
      if (sec.sub) parts.push(sec.sub);
      if (sec.blocks) parts.push(gsText(sec.blocks));
      if (sec.caseId) { const c = (typeof BK_CASES !== 'undefined') && BK_CASES.find(x => x.id === sec.caseId); if (c) parts.push(gsText(c)); }
      if (sec.useList) { try { (bkUseGroups(st.id) || []).forEach(g => { parts.push(g.ttl || ''); (g.items || []).forEach(it => parts.push(it.join(' '))); }); } catch (e) {} }
    });
    items.push({ cat: 'book', id: st.id, title: st.title, hanja: st.hanja || '', where: gsWhereBook(st),
      titleKeys: [st.title, st.hanja || ''].filter(Boolean), text: parts.join(' \n ').replace(/\s+/g, ' '),
      jump: st.extra ? ('b/' + st.id) : ('pdf/' + st.id) });
  });
  /* ---- 2) 카드 (교재 + 한의학강의) ---- */
  const addCards = (id, arr, isBook) => {
    const st = isBook ? bookStepById(id) : null;
    const hit = isBook ? null : ytStepById(id);
    const where = isBook ? (gsVolShort(st) + ' · 카드') : ((hit ? hit.track.title + ' ' + (stepCode(hit.step.title) || '') : '강의 카드').trim());
    (arr || []).forEach((c, i) => {
      const t = gsStrip(c.h2 || c.q || c.title || '카드');
      const head = [c.sub, c.claim].concat(c.opts || []).concat((c.pairs || []).map(p => p.join(' - '))).join(' ');
      const parts = [c.claim || '', c.line || '', c.why || '', c.hint || ''];
      if (c.opts) parts.push(c.opts.join(' '));
      if (c.pairs) c.pairs.forEach(p => parts.push(p.join(' ')));
      if (c.blocks) parts.push(gsText(c.blocks));
      const bodyRaw = parts.map(gsStrip).filter(Boolean).join(' ').replace(/\s+/g, ' ');
      const body = [gsStrip(c.sub || ''), gsStrip(c.claim || ''), bodyRaw].filter(Boolean).join(' ').replace(/\s+/g, ' ');
      const title = isBook ? (st ? st.title : id) : (hit ? stepShort(hit.step.title) : id);
      items.push({ cat: 'card', id: id, idx: i, title: title, h2: t || title, hanja: '',
        where: where + ' ' + (i + 1), titleKeys: [t, isBook ? (st ? st.title : '') : (hit ? stepShort(hit.step.title) : '')].filter(Boolean),
        text: (t + ' ' + body).replace(/\s+/g, ' '), body: body,
        jump: (isBook ? 'bc/' : 'yc/') + id, cardIdx: i });
    });
  };
  Object.keys(BOOK_CARDS || {}).forEach(id => addCards(id, BOOK_CARDS[id], true));
  Object.keys((typeof CARD_STEPS !== 'undefined' ? CARD_STEPS : {}) || {}).forEach(id => addCards(id, CARD_STEPS[id], false));
  /* ---- 3) 본초 ---- */
  HERBS_ALL.forEach(h => {
    const parts = [h.name, h.hanja || '', h.effect || '', h.jing || '', h.cat || '', h.nature || '', h.flavor || '', h.meridian || '', h.dose || '', h.caution || '', h.pair || ''];
    (h.alias || []).forEach(a => parts.push(a));
    items.push({ cat: 'herb', id: h.name, title: h.name, hanja: h.hanja || '', where: '본초 사전',
      titleKeys: [h.name, h.hanja || ''].concat(h.alias || []).filter(Boolean),
      text: parts.join(' ').replace(/\s+/g, ' '), jump: 'h/' + encodeURIComponent(h.name) });
  });
  /* ---- 4) 처방 ---- */
  ALLF.forEach(f => {
    const parts = [f.name, f.hanja || '', f.sub || '', f.path || '', f.differ || '', f.caution || '', f.safenote || ''];
    (f.signs || []).forEach(s => parts.push(s));
    (f.ingredients || []).forEach(s => parts.push(s));
    (f.herbs || []).forEach(h => parts.push(h.join(' ')));
    (f.method || []).forEach(s => parts.push(s));
    items.push({ cat: 'formula', id: f.id, title: f.name, hanja: f.hanja || '', where: '처방 사전',
      titleKeys: [f.name, f.hanja || ''].filter(Boolean), text: parts.join(' ').replace(/\s+/g, ' '), jump: 'f/' + f.id });
  });
  /* ---- 5) 강의 46스텝 ---- */
  CURRICULUM.forEach((tr, ti) => tr.steps.forEach(st => {
    const ls = (typeof LESSON_STEPS !== 'undefined' && LESSON_STEPS[st.id]) || null;
    const parts = [st.title, st.memo || ''];
    (st.links || []).forEach(l => parts.push(l.t || ''));
    if (ls) { if (ls.blocks) parts.push(gsText(ls.blocks)); if (ls.takeaways) parts.push(gsText(ls.takeaways)); if (ls.keyTakeaways) parts.push(gsText(ls.keyTakeaways)); }
    items.push({ cat: 'lecture', id: st.id, title: stepShort(st.title), hanja: '',
      where: '트랙 ' + (ti + 1) + ' · ' + tr.title + (stepCode(st.title) ? ' ' + stepCode(st.title) : ''),
      titleKeys: [stepShort(st.title), st.title], text: parts.join(' ').replace(/\s+/g, ' '), jump: 'y/' + st.id });
  }));
  GS_ITEMS = items;
  return items;
}

/* ---------- 점수 · 스니펫 ---------- */
function gsIsHangul(c) { return c && c >= '가' && c <= '힣'; }
function gsFindWord(text, q) {
  /* 낱말 경계(앞이 한글 아님이나 처음)인 첫 위치 — ‘일반하’ 속 ‘반하’는 경계가 아니다 */
  let from = 0, hit = -1, any = -1;
  const tl = text.toLowerCase(), ql = q.toLowerCase();
  while (true) {
    const i = tl.indexOf(ql, from); if (i < 0) break;
    if (any < 0) any = i;
    if (i === 0 || !gsIsHangul(tl[i - 1])) { hit = i; break; }
    from = i + 1;
  }
  return { word: hit, any: any };
}
function gsScore(it, q) {
  const ql = q.toLowerCase();
  const normTitle = s => String(s || '').toLowerCase().replace(/\s+/g, '');
  const qn = ql.replace(/\s+/g, '');
  let score = 0, kind = '';
  for (const tk of (it.titleKeys || [])) {
    const t = String(tk).toLowerCase().trim(); const tn = normTitle(tk);
    if (t === ql || tn === qn) { score += 1000; kind = 'exact'; break; }
    if (t.startsWith(ql) || tn.startsWith(qn)) { score += 650; if (!kind) kind = 'title'; }
    else if (t.includes(ql) || tn.includes(qn)) { score += 380; if (!kind) kind = 'title'; }
  }
  const text = it.text || '';
  const f = gsFindWord(text, q);
  if (f.any >= 0) {
    if (f.word >= 0) { score += 120 + (it.cat === 'card' ? 10 : 30); if (!kind) kind = 'word'; }
    else { score += 12; if (!kind) kind = 'part'; }
  }
  if (!score) return null;
  /* 짧은 항목(제목 긴 항목)을 앞으로, 같은 점수면 교재 → 본초 → 처방 → 카드 → 강의 순 */
  const order = { book: 4, herb: 3, formula: 2, card: 1, lecture: 0 };
  score += order[it.cat] || 0;
  if (it.cat === 'card' && it.h2 && (it.h2.toLowerCase().includes(ql) || normTitle(it.h2).includes(qn))) score += 60;
  return { score: score, kind: kind };
}
function gsHighlight(s) {
  return esc(s);
}
function gsSnippet(text, q, width) {
  const tl = text.toLowerCase(), ql = q.toLowerCase();
  const f = gsFindWord(text, q);
  let i = f.word >= 0 ? f.word : (f.any >= 0 ? f.any : tl.indexOf(ql));
  if (i < 0) return esc(text.slice(0, 90)) + (text.length > 90 ? '…' : '');
  const W = width || 46;
  let a = Math.max(0, i - 22), b = Math.min(text.length, i + ql.length + W);
  if (a > 0) { const sp = text.lastIndexOf(' ', i - 10); if (sp > i - 34 && sp >= 0) a = sp + 1; }
  let sn = text.slice(a, b);
  if (b < text.length) sn += '…';
  /* 강조: HTML escape 후, 검색어(대소문자 무시)를 <mark>로 */
  let out = '', pos = 0; const lowSn = sn.toLowerCase();
  while (true) {
    const k = lowSn.indexOf(ql, pos); if (k < 0) break;
    out += esc(sn.slice(pos, k)) + '<mark>' + esc(sn.slice(k, k + ql.length)) + '</mark>';
    pos = k + ql.length;
  }
  out += esc(sn.slice(pos));
  return out;
}

let GS_LAST = { q: '', cat: 'all', res: null };
function gsRun(qRaw, cat) {
  const q = String(qRaw || '').trim().replace(/\s+/g, ' ');
  const out = { q: q, cat: cat || 'all', groups: {}, counts: {}, total: 0 };
  GS_CATS.forEach(c => { out.counts[c[0]] = 0; out.groups[c[0]] = []; });
  if (!q) { GS_LAST = out; return out; }
  const items = gsBuildIndex();
  if (q.length < 1) return out;
  const per = {};
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (cat !== 'all' && it.cat !== cat) continue;
    const sc = gsScore(it, q);
    if (!sc) continue;
    out.counts[it.cat] = (out.counts[it.cat] || 0) + 1;
    out.total++;
    (per[it.cat] = per[it.cat] || []).push({ it: it, score: sc.score, kind: sc.kind });
  }
  GS_CATS.forEach(c => {
    const arr = per[c[0]] || [];
    arr.sort((a, b) => b.score - a.score);
    out.groups[c[0]] = arr;
  });
  GS_LAST = out;
  return out;
}

/* ---------- 결과 HTML ---------- */
const GS_KIND_BADGE = { exact: '제목 일치', title: '제목', word: '낱말', part: '포함' };
function gsRowHtml(r) {
  const it = r.it;
  const title = it.cat === 'card' ?
    (it.h2 && it.h2 !== it.title ? it.title + ' · ' + it.h2 : it.title) :
    it.title + (it.hanja ? ' ' + it.hanja : '');
  const catName = (GS_CATS.find(c => c[0] === it.cat) || [])[1] || '';
  const bodyHas = it.body && it.body.toLowerCase().indexOf(GS_LAST.q.toLowerCase()) >= 0;
  const sn = gsSnippet(bodyHas ? it.body : it.text, GS_LAST.q, 48);
  return '<button class="gs-row" data-act="gsjump" data-cat="' + it.cat + '" data-id="' + esc(it.id) + '" data-idx="' + (it.idx != null ? it.idx : '') + '" data-jump="' + esc(it.jump) + '">' +
    '<div class="gs-r1"><span class="gs-src">' + esc(catName) + '</span>' +
      '<b class="gs-rt">' + esc(title) + '</b>' +
      (r.kind === 'exact' || r.kind === 'word' ? '<span class="gs-kb ' + r.kind + '">' + GS_KIND_BADGE[r.kind] + '</span>' : '') +
      '<span class="gs-where">' + esc(it.where) + '</span>' + ic('chev', 12) + '</div>' +
    '<p class="gs-sn">' + sn + '</p></button>';
}
function gsResultsHtml(res) {
  if (!res.q) {
    const sug = ['담음', '매핵기', '반하', '보중익기탕', '감초', '불면', '두통', '기핍'];
    let n = 0; GS_CATS.forEach(c => { n += 1; });
    return '<div class="gs-empty">' +
      '<div class="gs-empty-ic">' + ic('search', 22) + '</div>' +
      '<b>무엇을 찾을까요?</b>' +
      '<p>교재 1~3권 93단원 · 카드 · 본초 194종 · 처방 218방 · 강의 46스텝을 한 번에 찾습니다.</p>' +
      '<div class="gs-sug">' + sug.map(s => '<button class="gs-sugb" data-act="gssug" data-q="' + esc(s) + '">' + esc(s) + '</button>').join('') + '</div>' +
    '</div>';
  }
  if (!res.total) {
    return '<div class="gs-empty"><div class="gs-empty-ic">' + ic('search', 22) + '</div>' +
      '<b>‘' + esc(res.q) + '’ 검색 결과가 없어요</b>' +
      '<p>띄어쓰기를 줄이거나 짧은 낱말로 다시 찾아 보세요. 예: 담음 · 반하 · 보중익기탕</p></div>';
  }
  let cats = res.cat === 'all' ? GS_CATS.slice() : GS_CATS.filter(c => c[0] === res.cat);
  if (res.cat === 'all') {
    /* 제목 정확 일치가 있는 분류를 맨 위로(예: ‘반하’ → 본초 반하), 나머지는 교재 → 카드 → 처방 → 본초 → 강의 */
    const exact = k => (res.groups[k][0] && res.groups[k][0].kind === 'exact') ? 0 : 1;
    const order = { book: 0, card: 1, formula: 2, herb: 3, lecture: 4 };
    cats.sort((a, b) => (exact(a[0]) - exact(b[0])) || (order[a[0]] - order[b[0]]));
  }
  let html = '';
  cats.forEach(c => {
    const arr = res.groups[c[0]] || [];
    if (!arr.length) return;
    const show = res.cat === 'all' ? arr.slice(0, 3) : arr.slice(0, 80);
    html += '<div class="gs-group"><div class="gs-ghead"><b>' + c[1] + '</b><span>' + arr.length + '건</span>' +
      (res.cat === 'all' && arr.length > 3 ? '<button class="gs-more" data-act="gscat" data-cat="' + c[0] + '">모두 보기' + ic('chev', 11) + '</button>' : '') +
      '</div>' + show.map(gsRowHtml).join('') +
      (res.cat !== 'all' && arr.length > 80 ? '<p class="hint" style="margin:6px 2px">상위 80건만 보여 줍니다 — 검색어를 더 좁혀 보세요.</p>' : '') +
      '</div>';
  });
  return html;
}
function gsChipsHtml(res) {
  const total = res.counts ? Object.keys(res.counts).reduce((a, k) => a + res.counts[k], 0) : 0;
  const chips = [['all', '전체', total]].concat(GS_CATS.map(c => [c[0], c[1], res.counts[c[0]] || 0]));
  return chips.map(ch => '<button class="gs-chip' + (res.cat === ch[0] ? ' on' : '') + '" data-act="gscat" data-cat="' + ch[0] + '">' +
    ch[1] + ' <em>' + ch[2] + '</em></button>').join('');
}

/* ---------- 화면 ---------- */
function viewSearch() {
  const q = ui.gsq || '';
  const cat = ui.gsqCat || 'all';
  const res = gsRun(q, cat);
  return '<div class="gs-head">' +
      '<button class="gs-back" data-act="back" aria-label="뒤로">' + ic('back', 22) + '</button>' +
      '<div class="gs-box"><span class="gs-sicon">' + ic('search', 17) + '</span>' +
        '<input id="gsq" class="gs-in" type="search" inputmode="search" enterkeyhint="search" placeholder="교재·카드·본초·처방·강의 통합 검색" value="' + esc(q) + '" autocomplete="off" autocapitalize="off" spellcheck="false">' +
        '<button class="gs-clr" id="gsClr" data-act="gsclr" aria-label="지우기" style="' + (q ? '' : 'display:none') + '">' + ic('x', 12) + '</button></div>' +
    '</div>' +
    '<div class="gs-chips" id="gsChips">' + gsChipsHtml(res) + '</div>' +
    '<div class="gs-res" id="gsRes">' + gsResultsHtml(res) + '</div>';
}
function gsRefresh(resOnly) {
  const res = gsRun(ui.gsq || '', ui.gsqCat || 'all');
  const r = document.getElementById('gsRes'); if (r) r.innerHTML = gsResultsHtml(res);
  const c = document.getElementById('gsChips'); if (c) c.innerHTML = gsChipsHtml(res);
  const clr = document.getElementById('gsClr'); if (clr) clr.style.display = (ui.gsq || '') ? '' : 'none';
}
function gsJumpTo(btn) {
  const cat = btn.dataset.cat, id = btn.dataset.id, jump = btn.dataset.jump, idx = btn.dataset.idx;
  if (cat === 'card' && idx !== '') {
    /* 카드가 있으면 그 장에서 바로 열리도록 이어보기 위치를 맞춰 둔다 */
    try {
      const isBook = typeof ycIsBook === 'function' && ycIsBook(id);
      const key = (isBook ? 'hs-book-card-' : 'hs-card-v2-') + id;
      const cur = JSON.parse(localStorage.getItem(key) || '{}');
      cur.pos = +idx || 0;
      localStorage.setItem(key, JSON.stringify(cur));
    } catch (e) {}
  }
  closeSheet();
  go(jump);
}

/* ---------- 입력 · 이벤트 ---------- */
document.addEventListener('input', function (e) {
  if (e.target && e.target.id === 'gsq') {
    ui.gsq = e.target.value;
    if (ui.gsqCat && ui.gsqCat !== 'all' && !ui.gsq.trim()) ui.gsqCat = 'all';
    gsRefresh();
  }
});
document.addEventListener('click', function (e) {
  const t = e.target.closest && e.target.closest('[data-act]');
  if (!t) return;
  const act = t.dataset.act;
  if (act === 'gscat') {
    ui.gsqCat = t.dataset.cat || 'all';
    gsRefresh();
    const res = document.getElementById('gsRes'); if (res) window.scrollTo({ top: 0 });
    return;
  }
  if (act === 'gsclr') {
    ui.gsq = ''; ui.gsqCat = 'all';
    const inp = document.getElementById('gsq'); if (inp) { inp.value = ''; inp.focus(); }
    gsRefresh();
    return;
  }
  if (act === 'gssug') {
    ui.gsq = t.dataset.q || '';
    const inp = document.getElementById('gsq'); if (inp) inp.value = ui.gsq;
    gsRefresh();
    return;
  }
  if (act === 'gsjump') { gsJumpTo(t); return; }
});
