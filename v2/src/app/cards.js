/* ===== 한약 공부방 v2 · 카드(쇼츠) 모드 — 교재판(30처방) + 한의학강의(유튜브 7트랙 46스텝) =====
   · 교재 카드: #/bc/<단원 id>, 교재 #/b/<단원 id>, 데이터 data/50_book.js 의 BOOK_CARDS, 진도 hs-book-card-<id>
   · 유튜브 카드: #/yc/<스텝 id>, 강의 #/y/<스텝 id>, 데이터 data/30c_cards.js 의 CARD_STEPS, 진도 hs-card-v2-<id>
   · 상단 `카드 | 교재` 토글에서 교재를 고르면 그 선택을 기기에 저장한다(hs-lecture-mode, 한의학강의) —
     다음에 강의를 열 때는 고른 모드로 열린다. 저장된 선택이 없으면 카드가 기본.
   · 한 장 = 한 화면, scroll-snap 세로 스냅
   · 개념 1장 ↔ 확인(퀴즈·매칭·OX·빈칸) 1장 교대, 정답 즉시 피드백
   · 마지막 장에서 각 공부방의 확인 문제·완료 표시와 같은 기록(S.cur)으로 연동
   · Supabase 동기화는 건드리지 않는다. 완료 연동을 누를 때만 기존 save() 경로로 기록된다. */

function ycIsBook(id){ return !!(typeof BOOK_CARDS !== 'undefined' && BOOK_CARDS && BOOK_CARDS[id]); }
const YC_KEY = id => (ycIsBook(id) ? 'hs-book-card-' : 'hs-card-v2-') + id;

/* ── 강의 기본 보기 (카드 · 교재) ─────────── */
const YC_MODE_KEY = 'hs-lecture-mode';
function ycLectureMode(){
  try{ const v = localStorage.getItem(YC_MODE_KEY); return (v === 'book' || v === 'card') ? v : 'card'; }
  catch(e){ return 'card'; }
}
function ycSetView(v){
  try{ if(v === 'book' || v === 'card') localStorage.setItem(YC_MODE_KEY, v); }catch(e){}
}
/* 카드 화면의 `교재` / 교재 화면의 `카드` 를 직접 누를 때만 그 선택을 기억한다 (한의학강의 스텝) */
document.addEventListener('click', e => {
  const t = e.target; if(!t || !t.closest) return;
  const a = t.closest('a[href^="#/y/"]');
  if(a && (a.closest('.yc-mode-seg') || a.closest('.yc-links') || a.classList.contains('yc-sync-link'))) ycSetView('book');
  const b = t.closest('a[href^="#/yc/"]');
  if(b) ycSetView('card');
}, true);
const YC_NAMES = {concept: '개념', qa: '퀴즈', ox: 'OX', match: '매칭', blank: '빈칸', final: '정리'};
const YC_BADGE = {
  concept: ['✦ 개념 카드', 'yc-b1'],
  close: ['★ 마무리', 'yc-b2'],
  o2: ['◎ 2지선다', 'yc-b3'], o4: ['◎ 4지선다', 'yc-b3'],
  match: ['⇄ 스피드 매칭', 'yc-b2'],
  ox: ['◉ OX 판정', 'yc-b4'],
  blank: ['▢ 빈칸 채우기', 'yc-b5'],
  final: ['★ 스텝 정리', 'yc-b2']
};

function ycCards(id){
  if(typeof BOOK_CARDS !== 'undefined' && BOOK_CARDS && BOOK_CARDS[id]) return BOOK_CARDS[id];
  if(typeof CARD_STEPS !== 'undefined' && CARD_STEPS && CARD_STEPS[id]) return CARD_STEPS[id];
  return null;
}
function ycHas(id){ return !!ycCards(id); }

/* ── 진도 저장 ───────────────────────────── */
function ycLoad(id){
  const def = {pos: 0, xp: 0, combo: 0, done: {}, ans: {}, mk: {}};
  try{
    const r = JSON.parse(localStorage.getItem(YC_KEY(id)) || '{}');
    return {pos: r.pos|0, xp: r.xp|0, combo: r.combo|0, done: r.done||{}, ans: r.ans||{}, mk: r.mk||{}, had: !!localStorage.getItem(YC_KEY(id))};
  }catch(e){ return Object.assign({}, def, {had: false}); }
}

/* ── 화면 ────────────────────────────────── */
function viewCardStep(id){
  const data = ycCards(id);
  const isBook = ycIsBook(id);
  const st = isBook ? bookStepById(id) : null;
  const hit = isBook ? null : ytStepById(id);
  if(!data || (isBook ? !st : !hit)) return topbar('카드 학습', true) + '<div class="main"><p class="hint">카드로 볼 수 있는 단원이 아니에요.</p></div>';
  const nameHtml = isBook
    ? '<b>'+esc(st.title)+(st.hanja?' <i class="yc-hj">'+esc(st.hanja)+'</i>':'')+'</b><span>'+esc(bookWhere(st))+' · 카드 '+data.length+'장</span>'
    : '<b>'+esc(stepShort(hit.step.title))+'</b><span>트랙 '+(hit.track.no+1)+' · '+esc(hit.track.title)+' · 카드 '+data.length+'장</span>';
  const bookHref = isBook ? '#/b/'+esc(id) : '#/y/'+esc(id);
  const lvl = isBook ? '1강' : (stepCode(hit.step.title)||'스텝');
  const plabel = isBook ? st.title : (stepCode(hit.step.title)||'스텝');
  return '<div class="yc" id="ycRoot" data-step="'+esc(id)+'">'+
    '<div class="yc-inner">'+
      '<header class="yc-hud">'+
        '<div class="yc-top">'+
          '<button class="yc-back" data-act="back" aria-label="뒤로">'+ic('back',20)+'</button>'+
          '<div class="yc-name">'+nameHtml+'</div>'+
          '<span class="yc-mode-seg"><a href="'+bookHref+'">교재</a><span class="on">카드</span></span>'+
          '<span class="yc-stat gem" id="ycDoneChip">0/'+data.length+'</span>'+
        '</div>'+
        '<div class="yc-segs" id="ycSegs"></div>'+
        '<div class="yc-xpwrap">'+
          '<span class="yc-lvl">'+esc(lvl)+'</span>'+
          '<div class="yc-xpbar"><i class="yc-xpfill" id="ycXpFill"></i></div>'+
          '<span class="yc-xpnum" id="ycXpNum">0 XP</span>'+
          '<span class="yc-combo" id="ycComboPill">⚡ <b id="ycCombo">0</b></span>'+
        '</div>'+
      '</header>'+
      '<main class="yc-feed" id="ycFeed"></main>'+
      '<div class="yc-dock">'+
        '<div class="yc-prog">'+
          '<div class="yc-plabel"><span>'+esc(plabel)+' · '+data.length+'장</span><b><span id="ycDoneN">0</span>/<span id="ycTot">'+data.length+'</span>장 완료</b></div>'+
          '<div class="yc-track"><i id="ycProgFill"></i></div>'+
        '</div>'+
        '<button class="yc-first" id="ycFirst" type="button" aria-label="맨 처음 카드로">'+ic('back',13)+'<span>처음</span></button>'+
        '<button class="yc-next" id="ycNext">다음 카드 <svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button>'+
      '</div>'+
    '</div>'+
    '<div class="yc-toast" id="ycToast"><span class="yc-ti2">⚡</span><span id="ycToastText">+20 XP</span></div>'+
  '</div>';
}

/* ── 블록 ────────────────────────────────── */
function ycRowsHTML(b){
  return '<div class="yc-rows">' + (b.items||[]).map(it => {
    const a = fld(it, ['k','v']);
    return '<div class="yc-r'+(fldX(it,'key')?' key':'')+'"><span class="yc-k">'+esc(a[0])+'</span><span class="yc-v">'+esc(a[1])+'</span></div>';
  }).join('') + '</div>';
}
function ycTableHTML(b){
  const cells = [];
  const head = b.head || [];
  head.forEach(h => cells.push('<div class="yc-th">'+esc(h)+'</div>'));
  (b.rows||[]).forEach(r => (Array.isArray(r)? r : Object.keys(r||{}).map(k=>r[k])).forEach((c,i) => cells.push('<div class="yc-td'+(i===0?' h':'')+'">'+esc(c)+'</div>')));
  let w = (b.w && b.w.length) ? b.w.slice() : (b.widths && b.widths.length ? b.widths.slice() : null);
  if(w){
    const pct = w.map(x => parseFloat(x) || 0);
    const min0 = 15;
    if(pct[0] < min0 && pct.length > 1){
      const scale = (100 - min0) / (pct.slice(1).reduce((a,x)=>a+x,0) || 1);
      w = [min0+'%'].concat(pct.slice(1).map(x => (x*scale).toFixed(1)+'%'));
    }
    w = w.join(' ');
  } else {
    w = 'repeat('+(head.length||1)+',1fr)';
  }
  return '<div class="yc-tbl" style="grid-template-columns:'+w+'">'+cells.join('')+'</div>';
}
function ycTilesHTML(b){
  return '<div class="yc-tiles">' + (b.items||[]).map(t => {
    const a = fld(t, ['a','n','d']);
    return '<div class="yc-ti"><b>'+esc(a[0])+'</b><span class="yc-dir">'+esc(a[1])+'</span><span class="yc-det">'+esc(a[2])+'</span></div>';
  }).join('') + '</div>';
}
function ycDuoHTML(b){
  return '<div class="yc-duo">' + (b.items||[]).map(t => {
    const a = fld(t, ['k','h','d']);
    return '<div class="yc-duoc"><span class="yc-duok">'+esc(a[0])+'</span><b>'+esc(a[1])+'</b><p>'+esc(a[2])+'</p></div>';
  }).join('') + '</div>';
}
function ycReasonsHTML(b){
  return '<div class="yc-reasons">' + (b.items||[]).map(t => {
    const a = fld(t, ['k','h','d']);
    return '<div class="yc-reason"><span class="yc-reason-k">'+esc(a[0])+'</span><div><b>'+esc(a[1])+'</b><p>'+esc(a[2])+'</p></div></div>';
  }).join('') + '</div>';
}
function ycChipsHTML(b){
  return '<div class="yc-chips">' + (b.items||[]).map(c => {
    const a = fld(c, ['k','t','c']);
    return '<span class="yc-chip '+esc(fldX(c,'cls'))+'"><b>'+esc(a[0])+'</b>'+esc(a[1])+'</span>';
  }).join('') + '</div>';
}
function ycBulletsHTML(b){
  return '<ul class="yc-bul">' + (b.items||[]).map(x =>
    '<li>' + (Array.isArray(x) ? esc(x.filter(v=>v!=null).join(' · ')) : (x && typeof x==='object' ? esc(fld(x,['t','d','text']).filter(v=>v!=='').join(' · ')) : x)) + '</li>').join('') + '</ul>';
}
function ycBlockHTML(b){
  if(!b) return '';
  if(b.t === 'p')      return '<p class="yc-p">'+b.text+'</p>';
  if(b.t === 'bul')    return ycBulletsHTML(b);
  if(b.t === 'lead')   return '<p class="yc-lead">'+b.text+'</p>';
  if(b.t === 'h')      return '<span class="yc-h">'+b.text+'</span>';
  if(b.t === 'rows')   return '<div class="yc-box"><div class="yc-bt"><b>'+(b.title||'한눈에')+'</b><span>'+(b.k||'')+'</span></div>'+ycRowsHTML(b)+'</div>';
  if(b.t === 'tbl' || b.t === 'table') return '<div class="yc-box"><div class="yc-bt"><b>'+(b.head||[]).filter(Boolean).join(' · ')+'</b><span>표</span></div>'+ycTableHTML(b)+'</div>';
  if(b.t === 'tiles')  return '<div class="yc-box">'+((b.title)?'<div class="yc-bt"><b>'+b.title+'</b><span>짝</span></div>':'')+ycTilesHTML(b)+'</div>';
  if(b.t === 'duo')    return '<div class="yc-box">'+((b.title)?'<div class="yc-bt"><b>'+b.title+'</b><span>비교</span></div>':'')+ycDuoHTML(b)+'</div>';
  if(b.t === 'reasons')return '<div class="yc-box">'+((b.title)?'<div class="yc-bt"><b>'+b.title+'</b><span>이유</span></div>':'')+ycReasonsHTML(b)+'</div>';
  if(b.t === 'chips')  return '<div class="yc-box">'+((b.title)?'<div class="yc-bt"><b>'+b.title+'</b><span>음양</span></div>':'')+ycChipsHTML(b)+'</div>';
  if(b.t === 'quote')  return '<div class="yc-q"><p>'+b.text+'</p>'+(b.by?'<span>'+b.by+'</span>':'')+'</div>';
  if(b.t === 'note')   return '<div class="yc-note '+(b.kind||'')+'">'+(b.title?'<b>'+b.title+'</b>':'')+'<p>'+b.text+'</p></div>';
  if(b.t === 'fig')    return '<div class="yc-fig">'+b.svg+(b.title?'<div class="yc-fig-t">'+b.title+'</div>':'')+(b.cap?'<p>'+b.cap+'</p>':'')+'</div>';
  return '';
}

function ycTopHTML(c, i, total){
  const key = c.t === 'qa' ? (c.n === 2 ? 'o2' : 'o4') : c.t;
  const bd = YC_BADGE[key] || YC_BADGE.concept;
  const tag = c.tag || YC_NAMES[c.t] || '';
  return '<div class="yc-top2"><span class="yc-badge '+bd[1]+'">'+bd[0]+'</span>'+
    '<span class="yc-step">'+esc(tag)+' · '+(i+1)+'/'+total+'</span></div>';
}
function ycFootHTML(c){
  return '<div class="yc-foot"><span>💡</span><span class="yc-gt" style="flex:1;min-width:0">'+(c.foot||'카드 한 장 = 한 화면 · 넘겨서 이어 보세요')+'</span><span class="yc-gain">＋5 XP</span></div>';
}
function ycSheetHTML(){
  return '<div class="yc-sheet"><div class="yc-sr"><span class="yc-si">✓</span><span class="yc-st">정답입니다!</span></div>'+
    '<p></p><div class="yc-sheet-btns"><button class="yc-retry" data-yc="retry">다시 풀기</button>'+
    '<button class="yc-go">다음 카드 <span>→</span></button></div></div>';
}

/* ── 카드 HTML ───────────────────────────── */
function ycCardHTML(c, i, total){
  let inner = '';
  if(c.t === 'concept' || c.t === 'final' || c.t === 'close'){
    inner = ycTopHTML(c, i, total) +
      '<h2 class="yc-h2">'+(c.h2||'')+'</h2>' +
      (c.sub ? '<p class="yc-tx">'+c.sub+'</p>' : '') +
      (c.blocks||[]).map(ycBlockHTML).join('') +
      (c.t === 'close' ? '<div class="yc-finish"><b>🎉 '+total+'장 완주</b><span id="ycFinishXp">0 XP</span></div>' : '') +
      (c.links && c.links.length ? '<div class="yc-links">' + c.links.map(l =>
          '<a href="'+esc(l[1])+'" target="_blank" rel="noopener"><span class="yc-ic">▶</span><span>'+l[0]+'</span><span class="yc-ar">↗</span></a>').join('') +
        (c.app ? '<a class="step" href="'+esc(c.app)+'"><span class="yc-ic">藥</span><span>교재 모드에서 이 스텝 보기</span><span class="yc-ar">↗</span></a>' : '') +
        '</div>' : '') +
      (c.t === 'close' ? ycSyncHTML() : '') +
      ycFootHTML(c);
  }
  if(c.t === 'qa'){
    inner = ycTopHTML(c, i, total) + '<h2 class="yc-h2">'+c.h2+'</h2>' +
      (c.sub ? '<p class="yc-tx">'+c.sub+'</p>' : '') +
      '<div class="yc-stage" data-g="'+(c.glyph||'?')+'"><div class="yc-qopts'+(c.n===2?' two':'')+'">' +
        c.opts.map((o,j) => '<button class="yc-qopt" data-o="'+j+'"><span class="yc-n">'+(j+1)+'</span><span>'+o+'</span></button>').join('') +
      '</div></div>' +
      '<div class="yc-qfoot">정답 <b>+20 XP</b> · 틀려도 해설로 마무리</div>' + ycSheetHTML();
  }
  if(c.t === 'blank'){
    inner = ycTopHTML(c, i, total) + '<h2 class="yc-h2">'+c.h2+'</h2>' +
      (c.sub ? '<p class="yc-tx">'+c.sub+'</p>' : '') +
      '<div class="yc-blankline">'+c.line+'</div>' +
      '<div class="yc-stage" data-g="'+(c.glyph||'?')+'"><div class="yc-qopts">' +
        c.opts.map((o,j) => '<button class="yc-qopt" data-o="'+j+'"><span class="yc-n">'+(j+1)+'</span><span>'+o+'</span></button>').join('') +
      '</div></div>' +
      '<div class="yc-qfoot">정답 <b>+20 XP</b> · 빈칸에 들어갈 말</div>' + ycSheetHTML();
  }
  if(c.t === 'ox'){
    inner = ycTopHTML(c, i, total) + '<h2 class="yc-h2">'+c.h2+'</h2>' +
      (c.sub ? '<p class="yc-tx">'+c.sub+'</p>' : '') +
      '<div class="yc-claim">'+c.claim+'</div>' +
      '<div class="yc-stage" data-g="'+(c.glyph||'?')+'"><div class="yc-oxrow">' +
        '<button class="yc-oxbtn" data-a="1">⭕ 맞다</button><button class="yc-oxbtn" data-a="0">❌ 아니다</button>' +
      '</div></div>' +
      '<div class="yc-qfoot">정답 <b>+20 XP</b> · 헷갈리면 앞 카드로</div>' + ycSheetHTML();
  }
  if(c.t === 'match'){
    const L = c.pairs.map((p,j) => '<button class="yc-mbtn" data-side="l" data-k="'+j+'"><span>'+p[0]+'</span><span class="yc-tick">✓</span></button>').join('');
    const R = c.pairs.map((p,j) => '<button class="yc-mbtn" data-side="r" data-k="'+j+'"><span>'+p[1]+'</span><span class="yc-tick">✓</span></button>').join('');
    inner = ycTopHTML(c, i, total) + '<h2 class="yc-h2">'+c.h2+'</h2>' +
      (c.sub ? '<p class="yc-tx">'+c.sub+'</p>' : '') +
      '<div class="yc-stage" data-g="'+(c.glyph||'⇄')+'"><div class="yc-mgrid"><div class="yc-mcol">'+L+'</div><div class="yc-mcol">'+R+'</div></div></div>' +
      '<div class="yc-mhint"><b>맞은 쌍 <span class="yc-mnow">0</span>/'+c.pairs.length+'</b><span>· '+(c.hint||'왼쪽 하나, 오른쪽 하나')+'</span></div>' +
      '<div class="yc-qfoot">한 쌍 <b>+15 XP</b> · 모두 맞히면 <b>+20 XP</b></div>' + ycSheetHTML();
  }
  const tpl = document.createElement('template');
  tpl.innerHTML = inner;
  const sh = tpl.content.querySelector('.yc-sheet');
  if(sh) sh.remove();
  const hasFig = !!tpl.content.querySelector('.yc-fig');
  return '<section class="yc-slide" data-i="'+i+'"><article class="yc-card" data-t="'+c.t+'" data-i="'+i+'">'+
    '<div class="yc-body"><div class="yc-fit"><div class="yc-in'+(hasFig?' yc-in-fig':'')+'">'+tpl.innerHTML+'</div></div>'+(sh?sh.outerHTML:'')+'</div></article></section>';
}

/* 완료 연동 박스 (마지막 장) */
function ycSyncHTML(){
  const id = YC.id; if(!id) return '';
  if(ycIsBook(id)){
    const done = bkDone(bookStepById(id));
    const g = bkGate(id);
    const label = done ? '학습 완료로 표시됨 ✓' : '학습 완료로도 표시';
    return '<div class="yc-sync" id="ycSyncBox">'+
      '<div class="yc-sync-h">'+ic('checkc',13)+' 교재 화면 학습 기록과 연동</div>'+
      '<p>'+(done ? '이 강의는 교재 화면에서도 완료로 표시돼 있어요.' :
        '카드에서 맞힌 확인 문제는 교재 화면의 확인 문제 기록과 같은 곳에 남습니다. ('+g.n+'/'+g.qs.length+' 통과)')+'</p>'+
      '<button class="'+(done?'done':'')+'" data-yc="sync">'+(done?'✓ ':'')+label+'</button>'+
    '</div>';
  }
  const done = !!(S.cur[id] && S.cur[id].done);
  const gs = (function(){ const hit = ytStepById(id); return hit ? gateState(hit.step) : null; })();
  const label = done ? 'v2에 학습 완료로 표시됨 ✓' : 'v2 학습 완료로도 표시';
  return '<div class="yc-sync" id="ycSyncBox">'+
    '<div class="yc-sync-h">'+ic('checkc',13)+' v2 학습 기록과 연동</div>'+
    '<p>'+(done ? '이 스텝은 교재 화면에서도 완료로 표시돼 있어요.' :
      '카드에서 맞힌 확인 문제는 교재 화면의 확인 문제 기록과 같은 곳에 남습니다.')+'</p>'+
    '<button class="'+(done?'done':'')+'" data-yc="sync">'+(done?'✓ ':'')+label+'</button>'+
  '</div>';
}

/* ── 마운트 ──────────────────────────────── */
const YC = {id: null, data: [], slides: [], cards: [], S: null, cur: -1, ready: false, timer: null, sel: null, scales: []};

function mountCardStep(id){
  const data = ycCards(id);
  if(!data) return;
  YC.id = id; YC.data = data; YC.cur = -1; YC.ready = false; YC.scales = [];
  YC.S = ycLoad(id);
  const feed = document.getElementById('ycFeed');
  if(!feed) return;
  const total = data.length;
  feed.innerHTML = data.map((c,i) => ycCardHTML(c,i,total)).join('');
  YC.slides = [...feed.querySelectorAll('.yc-slide')];
  YC.cards = [...feed.querySelectorAll('.yc-card')];
  const segs = document.getElementById('ycSegs');
  segs.innerHTML = data.map((c,i) => '<span class="yc-seg" data-s="'+i+'"></span>').join('');
  YC.segEls = [...segs.querySelectorAll('.yc-seg')];

  /* 이벤트 */
  YC.cards.forEach((card) => {
    const i = card.dataset.i|0, c = data[i];
    if(c.t === 'qa' || c.t === 'blank'){
      card.querySelectorAll('.yc-qopt').forEach(b => b.addEventListener('click', () => ycSolveQa(card, +b.dataset.o, false)));
    }
    if(c.t === 'ox'){
      card.querySelectorAll('.yc-oxbtn').forEach(b => b.addEventListener('click', () => ycSolveOx(card, +b.dataset.a, false)));
    }
    if(c.t === 'match'){
      let sel = null;
      card.querySelectorAll('.yc-mbtn').forEach(btn => btn.addEventListener('click', () => {
        if(btn.classList.contains('ok')) return;
        const side = btn.dataset.side, k = +btn.dataset.k;
        if(!sel){ sel = btn; btn.classList.add('sel'); return; }
        if(sel === btn){ btn.classList.remove('sel'); sel = null; return; }
        if(sel.dataset.side === side){ sel.classList.remove('sel'); sel = btn; btn.classList.add('sel'); return; }
        const l = sel.dataset.side === 'l' ? +sel.dataset.k : k;
        const r = sel.dataset.side === 'l' ? k : +sel.dataset.k;
        if(l === r){ sel.classList.remove('sel'); sel = null; ycApplyPair(card, l, false); }
        else {
          btn.classList.add('err'); sel.classList.remove('sel'); sel = null;
          setTimeout(() => btn.classList.remove('err'), 340);
          ycToast('다시 — 짝이 아니에요', 0);
        }
      }));
    }
    if(c.t === 'close' || c.t === 'final'){
      const b = card.querySelector('[data-yc="sync"]');
      if(b) b.addEventListener('click', () => ycMarkDone(id));
    }
  });
  document.getElementById('ycNext').addEventListener('click', () => {
    const nb = document.getElementById('ycNext');
    nb.classList.remove('pulse');
    const i = ycCurIdx();
    if(i >= total-1){ feed.scrollTo({top:0, behavior:'smooth'}); return; }
    ycJump(i+1, true);
  }, {once: false});
  const firstBtn = document.getElementById('ycFirst');
  if(firstBtn) firstBtn.addEventListener('click', () => {
    if(ycCurIdx() === 0) return;
    const nb = document.getElementById('ycNext'); if(nb) nb.classList.remove('pulse');
    ycJump(0, true);
    ycToast('맨 처음 카드로', 0);
  });
  feed.addEventListener('click', (e) => {
    const go = e.target.closest('.yc-go'); if(!go) return;
    const card = e.target.closest('.yc-card'); const i = card.dataset.i|0;
    document.getElementById('ycNext').classList.remove('pulse');
    if(i >= total-1) ycJump(0, true); else ycJump(i+1, true);
  });
  let raf = null;
  feed.addEventListener('scroll', () => {
    if(raf) return;
    raf = requestAnimationFrame(() => { raf = null; ycTrack(); });
  }, {passive: true});

  requestAnimationFrame(() => requestAnimationFrame(() => ycBoot()));
}

function ycEl(id){ return document.getElementById(id); }

function ycFit(el){
  const body = el.querySelector('.yc-body'), fit = el.querySelector('.yc-fit'), inner = el.querySelector('.yc-in');
  if(!body || !fit || !inner) return 1;
  const apply = k => { fit.style.transform = 'scale('+k.toFixed(4)+')'; fit.style.width = (100/k).toFixed(3)+'%'; };
  fit.style.transform = ''; fit.style.width = '100%';
  let cap = 1.28;
  const fsvg = el.querySelector('.yc-fig svg');
  if(fsvg){                              // 도식 카드 — 도식이 카드의 절반을 못 채우면 조금만 키운다
    const fr = fsvg.getBoundingClientRect().height / (body.clientHeight || 1);
    cap = fr < 0.55 ? 1.26 : 1.12;
  }
  let k = 1;
  for(let n=0;n<14;n++){
    const avail = body.clientHeight, need = inner.offsetHeight;
    if(!avail || !need) break;
    let target = avail / need;
    target = Math.min(cap, Math.max(0.78, target));
    const next = k + 0.7*(target-k);
    if(Math.abs(next-k) < 0.0015){ k = next; break; }
    k = next; apply(k);
  }
  apply(k);
  for(let n=0;n<25 && inner.offsetHeight*k > body.clientHeight-0.5;n++){ k = Math.max(0.74, k*0.992); apply(k); }
  return k;
}
function ycFitAll(){ YC.slides.forEach(el => ycFit(el)); }

/* ── 진행·XP ─────────────────────────────── */
function ycToast(msg, xp){
  const t = ycEl('ycToast'); if(!t) return;
  ycEl('ycToastText').textContent = msg + (xp ? ' · +'+xp+' XP' : '');
  t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
}
function ycDoneN(){ return Object.keys(YC.S.done).length; }
function ycAddXp(n, card){
  YC.S.xp = Math.min(YC.S.xp + n, 99999);
  if(card) card.animate([{boxShadow:'0 0 0 0 rgba(18,185,129,.42)'},{boxShadow:'0 0 0 14px rgba(18,185,129,0)'}],{duration:620,easing:'ease-out'});
}
function ycSave(){ try{ localStorage.setItem(YC_KEY(YC.id), JSON.stringify({pos:YC.S.pos, xp:YC.S.xp, combo:YC.S.combo, done:YC.S.done, ans:YC.S.ans, mk:YC.S.mk})); }catch(e){} }
function ycPaint(){
  const total = YC.data.length, dn = ycDoneN();
  const q = s => ycEl(s);
  if(!q('ycXpNum')) return;
  q('ycXpNum').textContent = YC.S.xp.toLocaleString('ko-KR')+' XP';
  q('ycXpFill').style.width = Math.min(100, dn/total*100).toFixed(1)+'%';
  q('ycCombo').textContent = YC.S.combo;
  q('ycDoneN').textContent = dn;
  q('ycDoneChip').textContent = dn+'/'+total;
  q('ycProgFill').style.width = (dn/total*100).toFixed(1)+'%';
  const cur = ycCurIdx();
  const fb = q('ycFirst'); if(fb) fb.disabled = (cur <= 0);
  YC.segEls.forEach((s,i) => { s.classList.toggle('done', !!YC.S.done[i]); s.classList.toggle('cur', i === cur); });
  const fx = q('ycFinishXp'); if(fx) fx.textContent = YC.S.xp.toLocaleString('ko-KR')+' XP';
}
function ycBumpCombo(){
  ['ycComboPill'].forEach(sel => { const el = ycEl(sel); if(!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
}
function ycMark(i){
  if(YC.S.done[i]) return;
  YC.S.done[i] = 1;
  const card = YC.cards[i]; if(card) card.classList.add('done');
  const st = card && card.querySelector('.yc-step');
  if(st && !st.dataset.o){ st.dataset.o = st.textContent; st.textContent = '✓ '+st.dataset.o; }
}

/* ── 스냅 추적 ───────────────────────────── */
function ycCurIdx(){
  const feed = ycEl('ycFeed'); if(!feed) return 0;
  const h = feed.clientHeight || 1;
  return Math.max(0, Math.min(YC.data.length-1, Math.round(feed.scrollTop/h)));
}
function ycArmConcept(i){
  clearTimeout(YC.timer);
  if(!YC.ready) return;
  const c = YC.data[i];
  if(!c || !(c.t === 'concept' || c.t === 'final' || c.t === 'close') || YC.S.done[i]) return;
  YC.timer = setTimeout(() => {
    if(ycCurIdx() === i && !YC.S.done[i]){
      ycMark(i); ycAddXp(5, YC.cards[i]); ycPaint(); ycSave();
      ycToast('개념 흡수', 5);
    }
  }, 650);
}
function ycTrack(){
  if(!YC.ready) return;
  const i = ycCurIdx();
  if(i === YC.cur) return;
  YC.cur = i; YC.S.pos = i;
  clearTimeout(YC.timer);
  YC.cards.forEach((c,ci) => { if(ci !== i){ const sh = c.querySelector('.yc-sheet.on'); if(sh) sh.classList.remove('on'); } });
  const nb = ycEl('ycNext');
  if(nb) nb.firstChild.textContent = (i >= YC.data.length-1 ? '처음으로 ' : '다음 카드 ');
  ycArmConcept(i);
  ycPaint(); ycSave();
}
function ycJump(i, smooth){
  const feed = ycEl('ycFeed'); if(!feed) return;
  const el = YC.slides[i]; if(!el) return;
  feed.scrollTo({top: i*feed.clientHeight, behavior: smooth ? 'smooth' : 'auto'});
}

/* ── 정답 처리 ───────────────────────────── */
function ycSheet(card, ok, why, title){
  const sh = card.querySelector('.yc-sheet'); if(!sh) return;
  sh.classList.toggle('bad', !ok);
  const rb = sh.querySelector('.yc-retry');
  if(rb){ rb.style.display = ok ? 'none' : ''; rb.onclick = () => ycRetry(card); }
  sh.querySelector('.yc-st').textContent = title || (ok ? '정답입니다!' : '아깝다 — 해설을 읽어 두세요');
  sh.querySelector('p').textContent = why || '';
  sh.classList.add('on');
  const go = sh.querySelector('.yc-go');
  const last = (card.dataset.i|0) >= YC.data.length-1;
  go.dataset.next = last ? '정리로' : '다음 카드';
  go.firstChild.textContent = go.dataset.next+' ';
}
function ycSolveQa(card, j, restore){
  const i = card.dataset.i|0, c = YC.data[i];
  if(card.dataset.done === '1' && !restore) return;
  const right = c.ans, ok = (j === right);
  card.querySelectorAll('.yc-qopt').forEach((b,k) => {
    b.classList.remove('ok','no');
    if(k === right) b.classList.add('ok');
    else if(k === j) b.classList.add('no');
    b.disabled = true;
  });
  if(c.t === 'blank'){
    const slot = card.querySelector('.yc-blankline .blank');
    if(slot){ slot.textContent = c.opts[right]; slot.classList.add('filled'); }
  }
  card.dataset.done = '1'; ycMark(i);
  if(restore){
    const foot = card.querySelector('.yc-qfoot');
    if(foot && !foot.querySelector('.yc-why')){
      foot.innerHTML = '<span>✓ 저장된 답 — <b>'+(ok?'정답':'오답')+'</b></span><button class="yc-why">해설 보기</button>';
      foot.querySelector('.yc-why').addEventListener('click', () => ycSheet(card, ok, c.why, ok?'정답입니다!':'아깝다 — 해설을 읽어 두세요'));
    }
    return;
  }
  YC.S.ans[i] = j;
  if(ok){ YC.S.combo++; ycBumpCombo(); ycAddXp(20, card); ycToast('⚡ '+YC.S.combo+' COMBO', 20); }
  else { YC.S.combo = 0; ycToast('아깝다 — 해설 확인', 0); }
  ycPaint(); ycSave();
  ycSheet(card, ok, c.why, ok ? ('정답입니다! ⚡ '+YC.S.combo+' COMBO') : '아깝다 — 해설을 읽어 두세요');
  if(ok){ const nb = ycEl('ycNext'); if(nb) nb.classList.add('pulse'); }
}
function ycSolveOx(card, ans, restore){
  const i = card.dataset.i|0, c = YC.data[i];
  if(card.dataset.done === '1' && !restore) return;
  const ok = ((ans === 1) === !!c.ans);
  card.querySelectorAll('.yc-oxbtn').forEach(b => {
    const isAns = (b.dataset.a === '1');
    b.classList.remove('ok','no');
    if(isAns === !!c.ans) b.classList.add('ok');
    else if(isAns === (ans === 1)) b.classList.add('no');
    b.disabled = true;
  });
  card.dataset.done = '1'; ycMark(i);
  if(restore){
    const foot = card.querySelector('.yc-qfoot');
    if(foot && !foot.querySelector('.yc-why')){
      foot.innerHTML = '<span>✓ 저장된 답 — <b>'+(ok?'정답':'오답')+'</b></span><button class="yc-why">해설 보기</button>';
      foot.querySelector('.yc-why').addEventListener('click', () => ycSheet(card, ok, c.why, ok?'정답입니다!':'아깝다 — 해설을 읽어 두세요'));
    }
    return;
  }
  YC.S.ans[i] = ans;
  if(ok){ YC.S.combo++; ycBumpCombo(); ycAddXp(20, card); ycToast('⚡ '+YC.S.combo+' COMBO', 20); }
  else { YC.S.combo = 0; ycToast('아깝다 — 해설 확인', 0); }
  ycPaint(); ycSave();
  ycSheet(card, ok, c.why, ok ? ('정답입니다! ⚡ '+YC.S.combo+' COMBO') : '아깝다 — 해설을 읽어 두세요');
  if(ok){ const nb = ycEl('ycNext'); if(nb) nb.classList.add('pulse'); }
}
function ycPaintMatch(card){
  const i = card.dataset.i|0;
  const n = (YC.S.mk[i]||[]).length;
  const now = card.querySelector('.yc-mnow'); if(now) now.textContent = n;
}
function ycApplyPair(card, k, restore){
  const i = card.dataset.i|0, c = YC.data[i];
  card.querySelectorAll('.yc-mbtn').forEach(b => { if(+b.dataset.k === k){ b.classList.add('ok'); b.classList.remove('sel'); } });
  YC.S.mk[i] = Array.from(new Set([...(YC.S.mk[i]||[]), k]));
  ycPaintMatch(card);
  if(restore) return;
  ycAddXp(15, card);
  if(YC.S.mk[i].length < c.pairs.length){ ycToast('짝! '+YC.S.mk[i].length+'/'+c.pairs.length, 15); ycPaint(); ycSave(); return; }
  YC.S.combo++; ycBumpCombo(); ycAddXp(20, card);
  ycToast('⚡ '+YC.S.combo+' COMBO', 20);
  ycMark(i); ycPaint(); ycSave();
  ycSheet(card, true, c.why, '모두 맞혔어요 — 콤보!');
  const nb = ycEl('ycNext'); if(nb) nb.classList.add('pulse');
}

/* ── 다시 풀기 ───────────────────────────── */
function ycRetry(card){
  const i = card.dataset.i|0, c = YC.data[i];
  delete YC.S.ans[i]; delete YC.S.done[i];
  card.dataset.done = '';
  card.classList.remove('done');
  const sh = card.querySelector('.yc-sheet'); if(sh) sh.classList.remove('on');
  if(c.t === 'qa' || c.t === 'blank'){
    card.querySelectorAll('.yc-qopt').forEach(b => { b.disabled = false; b.classList.remove('ok','no'); });
    const slot = card.querySelector('.yc-blankline .blank');
    if(slot){ slot.textContent = '?'; slot.classList.remove('filled'); }
    const foot = card.querySelector('.yc-qfoot');
    if(foot) foot.innerHTML = '정답 <b>+20 XP</b> · 틀려도 해설로 마무리';
  }
  if(c.t === 'ox'){
    card.querySelectorAll('.yc-oxbtn').forEach(b => { b.disabled = false; b.classList.remove('ok','no'); });
    const foot = card.querySelector('.yc-qfoot');
    if(foot) foot.innerHTML = '정답 <b>+20 XP</b> · 헷갈리면 앞 카드로';
  }
  ycPaint(); ycSave();
  ycToast('다시 풀어 보세요', 0);
}

/* ── v2 학습 완료 연동 ───────────────────── */
function ycUnesc(s){
  return String(s == null ? '' : s).replace(/<[^>]*>/g,' ')
    .replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&')
    .replace(/\s+/g,'').trim();
}
function ycQuizPicks(){
  /* 확인문제 카드(src:'quiz', q:원문 문항 순번)에서 고른 보기 문장만 돌려준다.
     보기 순서가 원문과 달라도 되도록 인덱스가 아니라 문장으로 맞춘다. */
  const out = {};
  YC.data.forEach((c,i) => {
    if(c.t === 'qa' && c.src === 'quiz' && c.q != null && YC.S.ans[i] != null && c.opts[YC.S.ans[i]] != null)
      out[c.q] = c.opts[YC.S.ans[i]];
  });
  return out;
}
function ycMarkDone(id){
  if(ycIsBook(id)){
    const st = bookStepById(id); if(!st) return;
    const g = bkGate(id);
    const rec = Object.assign({}, S.cur[id]||{});
    const picks = ycQuizPicks();
    let correct = 0;
    g.qs.forEach((q,qi) => {
      const pick = picks[qi];
      if(pick == null) return;
      const want = ycUnesc(q.opts[q.ans]);
      const idx = q.opts.findIndex(o => ycUnesc(o) === ycUnesc(pick));
      if(idx < 0) return;
      const gate = Array.isArray(rec.gate) ? rec.gate.slice() : [];
      gate[qi] = idx;
      rec.gate = gate;
      if(ycUnesc(pick) === want) correct++;
    });
    S.cur[id] = rec;
    if(correct === g.qs.length && g.qs.length){
      rec.done = true; rec.at = todayISO();
      markStudy(); probeMark('b:'+id, true);
      save();
      ycToast('교재 화면에도 학습 완료로 표시했어요', 0);
      const box = document.querySelector('#ycSyncBox');
      if(box) box.outerHTML = ycSyncHTML();
      return;
    }
    save();
    const box = document.querySelector('#ycSyncBox');
    if(box){
      box.innerHTML = '<div class="yc-sync-h">'+ic('alert',13)+' 아직 '+correct+'/'+g.qs.length+'문항</div>'+
        '<p>카드에서 틀린 확인 문제는 해설을 읽고 <b>다시 풀기</b>로 한 번 더 풀 수 있어요. 교재 화면의 확인 문제에서도 이어서 풀 수 있습니다.</p>'+
        '<a class="yc-sync-link" href="#/b/'+esc(id)+'">교재에서 확인 문제 풀기 →</a>';
    }
    ycToast('확인 문제 '+correct+'/'+g.qs.length+' — 틀린 문항을 다시 풀어 보세요', 0);
    return;
  }
  const hit = ytStepById(id); if(!hit) return;
  const qs = gateQuestions(hit.step);
  const rec = Object.assign({}, S.cur[id]||{});
  const g = Array.isArray(rec.gate) ? rec.gate.slice() : [];
  const picks = ycQuizPicks();
  let correct = 0;
  qs.forEach((q,qi) => {
    const pick = picks[qi];
    if(pick == null) return;
    const want = ycUnesc(q.opts[q.ans]);
    const idx = q.opts.findIndex(o => ycUnesc(o) === ycUnesc(pick));
    if(idx < 0) return;
    g[qi] = idx;
    if(ycUnesc(pick) === want) correct++;
  });
  rec.gate = g;
  S.cur[id] = rec;
  if(correct === qs.length && qs.length){
    rec.done = true;
    markStudy(); probeMark('y:'+id, true);
    save();
    ycToast('v2에도 학습 완료로 표시했어요', 0);
    const box = document.querySelector('#ycSyncBox');
    if(box) box.outerHTML = ycSyncHTML();
    return;
  }
  save();
  const box = document.querySelector('#ycSyncBox');
  if(box){
    box.innerHTML = '<div class="yc-sync-h">'+ic('alert',13)+' 아직 '+correct+'/'+qs.length+'문항</div>'+
      '<p>카드에서 틀린 확인 문제는 해설을 읽고 <b>다시 풀기</b>로 한 번 더 풀 수 있어요. 교재 화면의 확인 문제에서도 이어서 풀 수 있습니다.</p>'+
      '<a class="yc-sync-link" href="#/y/'+esc(id)+'">강의에서 확인 문제 풀기 →</a>';
  }
  ycToast('확인 문제 '+correct+'/'+qs.length+' — 틀린 문항을 다시 풀어 보세요', 0);
}

/* ── 복원 ────────────────────────────────── */
function ycRestore(){
  for(const key in (YC.S.ans||{})){
    const i = +key, card = YC.cards[i]; if(!card) continue;
    const c = YC.data[i];
    if(c.t === 'qa' || c.t === 'blank') ycSolveQa(card, YC.S.ans[i], true);
    else if(c.t === 'ox') ycSolveOx(card, YC.S.ans[i], true);
  }
  for(const key in (YC.S.mk||{})){
    const i = +key, card = YC.cards[i]; if(!card) continue;
    (YC.S.mk[i]||[]).forEach(k => {
      card.querySelectorAll('.yc-mbtn').forEach(b => { if(+b.dataset.k === k) b.classList.add('ok'); });
    });
    ycPaintMatch(card);
    if((YC.S.mk[i]||[]).length >= YC.data[i].pairs.length) ycMark(i);
  }
  Object.keys(YC.S.done||{}).forEach(k => { if(YC.cards[+k]) ycMark(+k); });
  ycPaint();
  const feed = ycEl('ycFeed');
  const pos = Math.max(0, Math.min(YC.data.length-1, YC.S.pos|0));
  const place = () => { if(feed) feed.scrollTop = pos*feed.clientHeight; };
  place();
  YC.cur = pos;
  setTimeout(() => { place(); YC.cur = pos; ycPaint(); }, 90);
  setTimeout(() => {
    place(); YC.cur = pos; YC.ready = true; ycPaint(); ycTrack(); ycArmConcept(pos);
    const had = (function(){ try{ return !!localStorage.getItem(YC_KEY(YC.id)); }catch(e){ return false; } })();
    if(had && pos > 0) ycToast('이어보기 — '+(pos+1)+'장', 0);
  }, 320);
}
function ycBoot(){
  ycFitAll();
  ycRestore();
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => ycFitAll());
  let rz;
  const onRz = () => { clearTimeout(rz); rz = setTimeout(() => { ycFitAll(); ycJump(ycCurIdx(), false); }, 140); };
  window.addEventListener('resize', onRz);
  window.addEventListener('pagehide', () => { if(YC.id) ycSave(); });
  document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'hidden' && YC.id) ycSave(); });
}

/* ── 교재 화면 상단의 `카드 | 교재` 토글 ───────────────── */
function ycModeBar(id, cur){
  const bookHref = ycIsBook(id) ? '#/b/'+esc(id) : '#/y/'+esc(id);
  const cardHref = ycIsBook(id) ? '#/bc/'+esc(id) : '#/yc/'+esc(id);
  return '<div class="ymode">'+
    '<div class="ymode-b"><b>카드로 한 장씩 볼까요?</b>'+
      '<span>개념 1장 · 확인 1장 교대 · 보던 자리에서 이어보기</span></div>'+
    '<div class="ymode-seg">'+
      '<a class="'+(cur==='book'?'on':'')+'" href="'+bookHref+'">교재</a>'+
      '<a class="'+(cur==='card'?'on':'')+'" href="'+cardHref+'">카드</a>'+
    '</div>'+
  '</div>';
}
