/* ===== 한약 공부방 v2 · 회독 · 공부 기록 (2026-12-18) =====
   · 완료는 확인 문제와 상관없이 누를 수 있다 — 교재로 끝내면 교재 +1독, 카드로 끝내면 카드 +1독.
   · 회독은 S.cur[id].reads = {book, card}. 예전 완료 기록(done:true)은 교재 1독으로 이어 받는다.
   · 공부 기록은 S.log = { 'YYYY-MM-DD': [ {t, pillar, id, mode, mins, cards, pages, readNo} ] }.
   · 소요 시간은 화면에 들어온 시각(ui.sess)부터 완료를 누른 시각까지(최소 1분, 최대 90분). */

const RD_MODE = { book:'교재', card:'카드', pdf:'PDF' };
const RD_PILLAR = { rx:'30처방', yt:'한의학 강의' };

/* ---------- 회독 ---------- */
function stepPillar(id){
  return (typeof BOOK_STEP_BY_ID !== 'undefined' && BOOK_STEP_BY_ID && BOOK_STEP_BY_ID[id]) ? 'rx' : 'yt';
}
function stepReads(id){
  const rec = S.cur[id] || {};
  const r = (rec.reads && typeof rec.reads === 'object') ? rec.reads : null;
  if(r) return { book: Math.max(0, r.book|0), card: Math.max(0, r.card|0), pdf: Math.max(0, r.pdf|0) };
  return { book: rec.done ? 1 : 0, card: 0, pdf: 0 };   /* 예전 완료 기록 — 교재 1독으로 이어 받는다 */
}
function stepReadSum(id){ const r=stepReads(id); return r.book + r.card + (r.pdf||0); }
/* 저장 모양은 예전 그대로 {book, card} — pdf 독이 있을 때만 pdf 키를 더한다(하위 호환) */
function packReads(r){ const o = { book: Math.max(0, r.book|0), card: Math.max(0, r.card|0) }; if(r.pdf) o.pdf = Math.max(0, r.pdf|0); return o; }
/* 박스(테두리·배경) 없이 아이콘 + 글자만 — 교재·카드 같은 모양, 같은 크기 */
function readBadge(kind, n, opt){
  opt = opt || {};
  if(!n && !opt.zero) return '';
  return '<span class="rd rd-k-'+kind+(n?'':' zero')+'">'+ic(kind==='book'?'book':(kind==='pdf'?'clip':'card'),11)+(kind==='book'?'교재':(kind==='pdf'?'PDF':'카드'))+' '+(n|0)+'독</span>';
}
function readBadges(id, opt){
  const r=stepReads(id); let out='';
  if(r.book) out+=readBadge('book', r.book);
  if(r.card) out+=readBadge('card', r.card);
  if(r.pdf) out+=readBadge('pdf', r.pdf);
  if(!out && opt && opt.zero) out=readBadge('book',0,{zero:1})+readBadge('card',0,{zero:1});
  return out;
}
function pillarReadTotals(pillar){
  let book=0, card=0, pdf=0, n=0;
  const add = id => { const r=stepReads(id); book+=r.book; card+=r.card; pdf+=(r.pdf||0); if(r.book+r.card+(r.pdf||0)) n++; };
  if(pillar==='rx'){ BOOK_READY.forEach(st=>add(st.id)); }
  else { CURRICULUM.forEach(t=>t.steps.forEach(st=>add(st.id))); }
  return { book:book, card:card, pdf:pdf, total:book+card+pdf, n:n };
}
function readSumHTML(pillar){
  const x=pillarReadTotals(pillar);
  if(!x.total) return '';
  return '<div class="rd-sum">'+readBadge('book', x.book, {zero:1})+readBadge('card', x.card, {zero:1})+(x.pdf?readBadge('pdf', x.pdf):'')+
    '<span class="rd-sum-t">'+x.n+'강 합쳐 <b>'+x.total+'독</b> · 완료할 때마다 +1독</span></div>';
}

/* ---------- 공부 기록 (S.log) ---------- */
function hhmmNow(){ const d=new Date(); return pad(d.getHours())+':'+pad(d.getMinutes()); }
function logDay(date){
  const l = (S.log && typeof S.log==='object') ? S.log[date] : null;
  return Array.isArray(l) ? l : [];
}
function logStats(date){
  const l=logDay(date); let mins=0, cards=0;
  l.forEach(e=>{ if(e){ mins += Math.max(0, e.mins|0); cards += Math.max(0, e.cards|0); } });
  return { n:l.length, mins:mins, cards:cards, entries:l };
}
function logRangeStats(keys){
  let days=0, n=0, mins=0, cards=0;
  keys.forEach(k=>{ const s=logStats(k); if(s.n){ days++; n+=s.n; mins+=s.mins; cards+=s.cards; } });
  return { days:days, n:n, mins:mins, cards:cards };
}
function weekRange(dateKey){
  const d=new Date(dateKey+'T12:00:00'); const dow=(d.getDay()+6)%7;   /* 월=0 */
  const mon=addDays(dateKey, -dow); const out=[];
  for(let i=0;i<7;i++) out.push(addDays(mon,i));
  return out;
}
function monthDays(dateKey){
  const p=dateKey.split('-').map(Number); const out=[]; const last=new Date(p[0], p[1], 0).getDate();
  for(let d=1; d<=last; d++) out.push(p[0]+'-'+pad(p[1])+'-'+pad(d));
  return out;
}
function fmtMins(m){
  m=Math.max(0, m|0); const h=Math.floor(m/60), mm=m%60;
  if(h && mm) return h+'시간 '+mm+'분';
  if(h) return h+'시간';
  return mm+'분';
}
function fmtMD(k){ const p=String(k||'').split('-').map(Number); return p[1]+'.'+p[2]; }
function fmtWeekLabel(a, b){
  const pa=String(a||'').split('-').map(Number), pb=String(b||'').split('-').map(Number);
  if(!pa[1] || !pb[1]) return '';
  return pa[1]+'.'+pa[2]+'–'+(pb[1]!==pa[1] ? pb[1]+'.'+pb[2] : pb[2]);
}
function fmtFullDate(k){
  const p=String(k||'').split('-').map(Number);
  const d=new Date(p[0], p[1]-1, p[2]);
  return p[1]+'월 '+p[2]+'일 '+WD[d.getDay()]+'요일';
}
function logTodayEntry(id, pillar, mode){
  const l=logDay(todayISO());
  for(let i=l.length-1;i>=0;i--){ const e=l[i]; if(e && e.id===id && e.pillar===pillar && e.mode===mode) return e; }
  return null;
}

/* ---------- 세션 시간 ---------- */
function sessStart(key){
  if(!ui.sess) ui.sess={};
  if(!ui.sess[key]) ui.sess[key]=Date.now();
  return ui.sess[key];
}
function sessMins(key){
  if(!ui.sess) ui.sess={};
  const st0=ui.sess[key];
  if(!st0) return 1;
  const m=Math.round((Date.now()-st0)/60000);
  return Math.max(1, Math.min(90, m));
}

/* ---------- 완료 (+1독) · 되돌리기 ---------- */
function addRead(id, mode, opt){
  opt = opt || {};
  const pillar = opt.pillar || stepPillar(id);
  const rec = Object.assign({}, S.cur[id] || {});
  const reads = stepReads(id);
  reads[mode] = (reads[mode]||0) + 1;
  rec.reads = packReads(reads);
  rec.done = true;
  rec.at = todayISO();
  S.cur[id] = rec;

  const date = todayISO();
  const key = pillar+'|'+mode+'|'+id;
  const mins = (opt.mins != null) ? opt.mins : Math.max(1, Math.min(90, sessMins(key)));
  if(ui.sess) delete ui.sess[key];
  if(!S.log || typeof S.log!=='object' || Array.isArray(S.log)) S.log = {};
  if(!Array.isArray(S.log[date])) S.log[date] = [];
  const entry = { t: hhmmNow(), pillar: pillar, id: id, mode: mode, mins: mins,
    cards: (mode==='card' ? (opt.cards|0) : 0), pages: ((mode==='book' || mode==='pdf') ? (opt.pages|0) : 0), readNo: reads[mode] };
  S.log[date].push(entry);
  markStudy();
  try{ probeMark((pillar==='rx' ? 'b:' : 'y:') + id, true); }catch(e){}
  save();
  return { entry: entry, reads: reads, mins: mins };
}
function renumberReads(id, pillar){
  const all=[];
  Object.keys(S.log||{}).sort().forEach(d=>{
    (S.log[d]||[]).forEach((e,idx)=>{ if(e && e.id===id && e.pillar===pillar) all.push(e); });
  });
  ['book','card','pdf'].forEach(m=>{
    let n=0;
    all.filter(e=>e.mode===m).forEach(e=>{ e.readNo = ++n; });
  });
}
function removeLastRead(id, pillar, wantMode){
  pillar = pillar || stepPillar(id);
  const rec = Object.assign({}, S.cur[id] || {});
  const reads = stepReads(id);
  const dates = Object.keys(S.log||{}).filter(d=>Array.isArray(S.log[d])).sort().reverse();
  let found=null;
  for(const d of dates){
    const arr=S.log[d];
    for(let i=arr.length-1;i>=0;i--){
      const e=arr[i];
      if(e && e.id===id && e.pillar===pillar && (!wantMode || e.mode===wantMode)){ found={d:d, i:i, e:e}; break; }
    }
    if(found) break;
  }
  const mode = wantMode || (found ? found.e.mode : (reads.card > reads.book ? 'card' : 'book'));
  if(!reads[mode]) return null;
  reads[mode]--;
  rec.reads = packReads(reads);
  rec.done = (reads.book + reads.card + (reads.pdf||0)) > 0;
  S.cur[id] = rec;
  if(found){
    S.log[found.d].splice(found.i, 1);
    if(!S.log[found.d].length) delete S.log[found.d];
    renumberReads(id, pillar);
  }
  save();
  return { id:id, mode:mode, reads:reads };
}

/* ---------- 이름·쪽수 ---------- */
function logStepTitle(e){
  const mode = RD_MODE[e.mode] || e.mode;
  if(e.pillar==='rx'){
    const st = (typeof bookStepById==='function') ? bookStepById(e.id) : null;
    const no = String(e.id||'').replace(/\D/g,'');
    return (no ? no+' ' : '') + (st ? st.title : e.id) + ' · ' + mode;
  }
  const hit = (typeof ytStepById==='function') ? ytStepById(e.id) : null;
  const code = hit ? (stepCode(hit.step.title) || '스텝') : '';
  const nm = hit ? stepShort(hit.step.title) : e.id;
  return (code ? code+' ' : '') + nm + ' · ' + mode;
}
function rxPageRange(id){
  const st = bookStepById(id); if(!st || !st.p || !st.p.body) return '';
  const body = st.p.body;
  const idx = BOOK_READY.findIndex(s=>s.id===id);
  const nx = idx>=0 ? BOOK_READY[idx+1] : null;
  const end = (nx && nx.p && nx.p.body > body) ? nx.p.body-1 : (st.p.use || body);
  return end>body ? 'p.'+body+'~'+end : 'p.'+body;
}

/* ---------- 홈 · 오늘 요약 띠 (2안) ---------- */
function stripSpark(){
  const t=todayISO(); const wk=weekRange(t);
  const vals=wk.map(k=>logStats(k).mins);
  const mx=Math.max.apply(null, vals) || 1;
  let out='<svg viewBox="0 0 26 24" width="26" height="24" aria-hidden="true">';
  vals.forEach((v,i)=>{
    const h = v ? Math.max(3, Math.round(v/mx*20)) : 2;
    const col = wk[i]===t ? '#0F766E' : (v ? '#5EEAD4' : '#CBD5E1');
    const x = 1 + i*3.6;
    out += '<rect x="'+x.toFixed(1)+'" y="'+(22-h)+'" width="2.4" height="'+h+'" rx="1.2" fill="'+col+'"/>';
  });
  return out+'</svg>';
}
function homeTodayStrip(){
  const t=todayISO();
  const td=logStats(t);
  const wk=logRangeStats(weekRange(t));
  const left = td.n ? ('오늘 '+td.n+'강 · '+fmtMins(td.mins)) : '오늘 아직 기록 없음';
  const right = '이번 주 '+wk.days+'일'+(wk.n ? ' · '+fmtMins(wk.mins) : '');
  return '<button class="rd-strip" data-act="go" data-to="record" aria-label="공부 기록 열기">'+
    '<span class="rd-strip-ico">'+stripSpark()+'</span>'+
    '<span class="rd-strip-b"><b>'+esc(left)+'</b><span>'+esc(right)+'</span></span>'+
    '<span class="rd-strip-go">공부 기록'+ic('chev',12)+'</span>'+
  '</button>';
}

/* ---------- 기록 탭 (2안) — 달력 히트맵 · 날짜 타임라인 · 회독 현황 표 ---------- */
function heatLevel(m){ if(!m) return 0; if(m<=15) return 1; if(m<=25) return 2; if(m<=35) return 3; return 4; }

function rdHeatCard(today, sel, ms){
  const p=today.split('-').map(Number), Y=p[0], M=p[1];
  const first=new Date(Y, M-1, 1);
  const lead=(first.getDay()+6)%7;                 /* 월요일 시작 */
  const daysInMonth=new Date(Y, M, 0).getDate();
  const prevDays=new Date(Y, M-1, 0).getDate();
  let cells='';
  for(let i=lead-1;i>=0;i--) cells+='<div class="rd-cell out"><b>'+(prevDays-i)+'</b></div>';
  for(let d=1; d<=daysInMonth; d++){
    const k=Y+'-'+pad(M)+'-'+pad(d);
    const st=logStats(k);
    const future=k>today;
    const lv=heatLevel(st.mins);
    let cls='rd-cell';
    if(future) cls+=' future'; else if(lv) cls+=' lv'+lv;
    if(k===today) cls+=' today';
    if(k===sel && k!==today) cls+=' sel';
    const inner='<b>'+d+'</b>'+(st.mins ? '<i>'+st.mins+'분</i>' : '');
    if(future) cells+='<div class="'+cls+'">'+inner+'</div>';
    else cells+='<button class="'+cls+'" data-act="recday" data-date="'+k+'" aria-label="'+M+'월 '+d+'일'+(st.n ? ' · '+st.n+'강 '+st.mins+'분' : ' · 기록 없음')+'">'+inner+'</button>';
  }
  const used=lead+daysInMonth, trail=(7-(used%7))%7;
  for(let d=1; d<=trail; d++) cells+='<div class="rd-cell out"><b>'+d+'</b></div>';

  const wk=weekRange(today), wks=logRangeStats(wk);
  const lg=['#F1F5F9','#D5FBF1','#A7F3E4','#5EEAD4','#0D9488'].map(c=>'<i style="background:'+c+'"></i>').join('');
  return '<section class="rd-card">'+
    '<div class="rd-ch"><b>'+M+'월 한눈에</b><span>'+ms.days+'일 공부 · <em>'+fmtMins(ms.mins)+'</em></span></div>'+
    '<div class="rd-heat-wd"><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span>토</span><span>일</span></div>'+
    '<div class="rd-heat-grid">'+cells+'</div>'+
    '<div class="rd-heat-lg"><span>적음</span>'+lg+'<span>많음</span><em>오늘 '+fmtMD(today)+'</em></div>'+
    '<div class="rd-hwline"><b>이번 주 '+esc(fmtWeekLabel(wk[0], wk[6]))+'</b><span>'+wks.days+'일 · '+wks.n+'강 · '+fmtMins(wks.mins)+'</span></div>'+
  '</section>';
}

function rdTimelineCard(sel, today){
  const entries=logDay(sel);
  const st=logStats(sel);
  const isToday=sel===today;
  const head='<div class="rd-ch"><b>'+esc(fmtFullDate(sel))+(isToday ? ' <i class="rd-today-k">오늘</i>' : '')+'</b>'+
    '<span>'+st.n+'강'+(st.mins ? ' · <em>'+st.mins+'분</em>' : '')+'</span></div>';
  if(!entries.length){
    return '<section class="rd-card" id="rdTimeline">'+head+'<p class="rd-empty">이 날은 공부 기록이 없어요.<br>교재 화면의 <b>이 강의 완료</b>나 카드 마지막 장의 <b>오늘 공부 완료</b>를 누르면 여기에 쌓입니다.</p></section>';
  }
  const rows=entries.map(e=>{
    const isYt=e.pillar==='yt';
    let sub='';
    if(e.mode==='card'){
      sub='카드 '+(e.cards||0)+'장'+(e.readNo ? ' · '+readBadge('card', e.readNo) : '');
    } else {
      const pg = e.pillar==='rx' ? rxPageRange(e.id) : '';
      sub=(pg ? pg+' · ' : '')+(e.readNo ? readBadge(e.mode==='pdf' ? 'pdf' : 'book', e.readNo) : '');
    }
    return '<div class="rd-tl-i'+(isYt?' yt':'')+'">'+
      '<span class="rd-tl-time">'+esc(e.t||'')+'</span>'+
      '<span class="rd-tl-rail"><i></i></span>'+
      '<div class="rd-tl-c"><div class="rd-tl-top"><span class="rd-tag '+(isYt?'yt':'rx')+'">'+esc(RD_PILLAR[e.pillar]||'')+'</span><b>'+esc(logStepTitle(e))+'</b></div>'+
        (sub ? '<div class="rd-tl-sub">'+sub+'</div>' : '')+'</div>'+
      '<span class="rd-tl-min">'+(e.mins|0)+'분</span></div>';
  }).join('');
  return '<section class="rd-card" id="rdTimeline">'+head+'<div class="rd-tl-list">'+rows+'</div></section>';
}

function rdReadTable(){
  const rx=[]; BOOK_READY.forEach(st=>{ if(stepReadSum(st.id)>0) rx.push({no:st.id.replace(/\D/g,''), name:st.title, id:st.id}); });
  const yt=[]; CURRICULUM.forEach(t=>t.steps.forEach(st=>{ if(stepReadSum(st.id)>0) yt.push({no:(stepNo(st.title) && /^\d+$/.test(stepNo(st.title))) ? 'S'+stepNo(st.title) : (stepNo(st.title)||''), name:(stepCode(st.title) ? stepCode(st.title)+' ' : '')+stepShort(st.title), id:st.id}); }));
  const row=x=>{
    const r=stepReads(x.id);
    return '<div class="rd-rt-r" data-id="'+esc(x.id)+'"><span class="rd-rt-n">'+esc(x.no||'')+'</span><b>'+esc(x.name)+'</b>'+
      readBadge('book', r.book, {zero:1})+readBadge('card', r.card, {zero:1})+(r.pdf?readBadge('pdf', r.pdf):'')+'</div>';
  };
  const rt=pillarReadTotals('rx'), ytT=pillarReadTotals('yt');
  return '<section class="rd-card rd-rt" id="rdReadTable">'+
    '<div class="rd-rt-h"><b>회독 현황</b><span>완료할 때마다 교재·카드 +1독</span></div>'+
    '<div class="rd-rt-g rx"><i></i>30처방으로 보는 한방병리'+(rt.total?'<em>교재 '+rt.book+' · 카드 '+rt.card+(rt.pdf?' · PDF '+rt.pdf:'')+'</em>':'')+'</div>'+
    (rx.length ? rx.map(row).join('') : '<p class="rd-rt-none">아직 회독 기록이 없어요.</p>')+
    '<div class="rd-rt-g yt"><i></i>한의학 강의'+(ytT.total?'<em>교재 '+ytT.book+' · 카드 '+ytT.card+'</em>':'')+'</div>'+
    (yt.length ? yt.map(row).join('') : '<p class="rd-rt-none">아직 회독 기록이 없어요.</p>')+
  '</section>';
}

function viewRecord(){
  const today=todayISO();
  const sel=(ui.recDate && /^\d{4}-\d{2}-\d{2}$/.test(ui.recDate) && ui.recDate<=today) ? ui.recDate : today;
  const mm=monthDays(today);
  const ms=logRangeStats(mm);
  const p=today.split('-').map(Number);
  return topbar('공부 기록', false)+'<div class="main rd-main">'+
    '<div class="rd-rhd"><div><p class="eyebrow">'+p[0]+'년 '+p[1]+'월</p><h1>공부 기록</h1></div>'+
      '<div class="rd-rhd-r"><b>'+ms.days+'일 · '+ms.n+'강</b><span>'+fmtMins(ms.mins)+'</span></div></div>'+
    rdHeatCard(today, sel, ms)+
    rdTimelineCard(sel, today)+
    rdReadTable()+
    '<div style="height:8px"></div></div>';
}
