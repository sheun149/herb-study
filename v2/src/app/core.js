/* ===== 한약 공부방 v2 · core (state · router · home) =====
   두 공부방이 함께 있다 — ① 30처방으로 보는 한방병리(교재판, #/b) ② 한의학 강의(유튜브 232편·7트랙, #/yt)
   · 718c981의 두 기둥 구조를 그대로 두고, 30처방 쪽 데이터·화면만 52d5b6b 교재판(50_book.js·book.js)으로 갈아 끼웠다.
   · 유튜브 강의 쪽(30b_lesson_steps·30c_cards·40_drchoi·curriculum·yt.js·cards.js·probe.js)은 718c981 그대로다. */

const PK = 'herb-study-v2';
const COND = { htn:'고혈압', heart:'심장·부정맥', thyroid:'갑상선 항진', dm:'당뇨', ac:'항응고제·출혈', preg:'임신·수유', liver:'간 질환', kidney:'신장 질환' };
const INTERVALS = [1,3,7,21,45];
const FB = ALLF_BY_ID, FBN = ALLF_BY_NAME;
/* 전체 본초 사전 — 약징 83 + OTC·기초 처방 본초 */
const HERBS = HERBS_ALL, H_BY_NAME = HERB_BY_NAME;
function herbFormulas(name){
  const key = canonHerb(name);
  return ALLF.filter(f => (f.herbs||[]).some(h => canonHerb(h[0]) === key))
    .map(f => { const h=(f.herbs||[]).find(x=>canonHerb(x[0])===key)||[];
                return { f, role:h[2]||'', g:h[1]||'' }; });
}
const KIND_STYLE = {'100처방':'b100','OTC':'otc','기초·핵심':'core'};
function kindBadges(f){
  if(!f) return '';
  const k = f.kind || [];
  return k.map(x=>'<span class="badge '+({ '100처방':'b100','OTC':'otc','기초·핵심':'core' }[x]||'gray')+'">'+esc(x)+'</span>').join('');
}

const pad = n => String(n).padStart(2,'0');
const dayKey = (d=new Date()) => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const todayISO = () => dayKey();
function addDays(k,n){ const d=new Date(k+'T12:00:00'); d.setDate(d.getDate()+n); return dayKey(d); }
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s||'').toLowerCase().replace(/\s+/g,'');
/* 블록 항목은 두 형식이 섞여 있다.
   · 배열 — 유튜브 카드(30c_cards.js) [0]=표지 [1]=이름 [2]=설명
   · 객체 — 교재판(50_book.js) {a,n,d} 타일 · {k,h,d} 비교·이유 · {k,v} 줄
   카드·본문 렌더러는 항상 이 함수로만 항목을 읽는다. 한 형식만 읽어 화면에
   undefined가 찍히던 일(2026-12-17 보중익기탕 카드 8/24 타일)을 막는다. */
function fld(it, keys){
  if(it == null) return keys.map(()=>'');
  if(Array.isArray(it)) return keys.map((k,i)=> it[i]==null ? '' : it[i]);
  return keys.map(k=> it[k]==null ? '' : it[k]);
}
/* 배열 항목의 부가 표지(3번째 칸) 또는 객체 항목의 이름표 */
function fldX(it, objKey){
  if(it == null) return '';
  if(Array.isArray(it)) return it[2]==null ? '' : it[2];
  return (objKey && it[objKey]!=null) ? it[objKey] : (it[2]==null ? '' : it[2]);
}
const WD = ['일','월','화','수','목','금','토'];
function fmtDate(){ const d=new Date(); return (d.getMonth()+1)+'월 '+d.getDate()+'일 '+WD[d.getDay()]+'요일'; }
function fmtKo(k){ const p=String(k||'').split('-'); return (+p[1])+'월 '+(+p[2])+'일'; }
function pctOf(n,d){ return d? Math.round(n/d*100):0; }
function shuffle(a){ const r=a.slice(); for(let i=r.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const t=r[i]; r[i]=r[j]; r[j]=t; } return r; }
function strSeed(s){ let h=7; for(let i=0;i<String(s).length;i++) h=(h*31+String(s).charCodeAt(i))%99991; return h; }
function daySeed(){ const t=todayISO(); return strSeed(t)+17; }
function seededShuffle(arr, seed){
  const a=arr.slice(); let s=((seed||1)%2147483647+2147483647)%2147483647;
  for(let i=a.length-1;i>0;i--){ s=(s*1103515245+12345)%2147483647; const j=s%(i+1); const t=a[i]; a[i]=a[j]; a[j]=t; }
  return a;
}
const stepShort = t => String(t||'').replace(/^(Step\s*\d+|[A-Z]|들어가며)\s*·\s*/,'');
const stepNo = t => (String(t||'').match(/^Step\s*(\d+)/)||[])[1] || (String(t||'').match(/^([A-Z])\s*·/)||[])[1] || '';
/* 'Step 3' · 'A' — 트랙4는 제목이 'A · 감기…'처럼 문자 번호라 그대로 쓴다 */
const stepCode = t => { const n=stepNo(t); if(!n) return /^들어가며/.test(String(t||'')) ? '들어가며' : ''; return /^[A-Z]$/.test(n) ? n : 'Step '+n; };
const KIND_SHORT = {'처방 노트':'처방','본초 약징':'본초','플래시카드':'카드','케이스 문제':'문제','유튜브 스텝':'강의','교재 단원':'교재','처방 사전':'처방','교수님 퀴즈':'퀴즈'};
const stageLabel = s => INTERVALS[Math.max(0,Math.min(INTERVALS.length-1, s||0))]+'일 차';

/* ---------- icons ---------- */
function ic(name, size){
  const s = size || 20;
  const P = {
    back:'M15 18l-6-6 6-6',
    menu:'M3 6h18M3 12h18M3 18h18',
    bell:'M18 8a6 6 0 10-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
    home:'M3 10.5L12 3l9 7.5V21H3z M9 21v-7h6v7',
    book:'M4 4.5A2.5 2.5 0 016.5 2H20v18H6.5A2.5 2.5 0 004 22z M8 7h8M8 11h6',
    calendar:'M8 2v4M16 2v4M3 9h18M5 5h14a2 2 0 012 2v13H3V7a2 2 0 012-2z M8 14l2 2 4-4',
    clock:'M12 21a9 9 0 100-18 9 9 0 000 18z M12 7v5l4 2',
    link:'M10 13a5 5 0 007 0l2-2a5 5 0 00-7-7l-1 1 M14 11a5 5 0 00-7 0l-2 2a5 5 0 007 7l1-1',
    plus:'M12 5v14M5 12h14',
    chev:'M9 6l6 6-6 6',
    down:'M6 9l6 6 6-6',
    check:'M4 12.5l5 5L20 6.5',
    checkc:'M21 11.5A8.5 8.5 0 1112 3 M8 12l3 3 8-8',
    search:'M21 21l-4.3-4.3 M11 19a8 8 0 100-16 8 8 0 000 16z',
    scale:'M12 3v18M7 21h10M5 7h14M8 7l-4 8h8zM16 7l-4 8h8z',
    leaf:'M5 20c0-8 5-14 14-15 0 9-6 14-14 15z M5 20c2-5 5-8 9-10',
    pen:'M4 20h4L20 8l-4-4L4 16v4z',
    star:'M12 3l2.7 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17.3 6.5 20.2l1.1-6.2L3 9.6l6.3-.9z',
    sync:'M21 12a9 9 0 01-9 9 9 9 0 01-7.5-4M3 12a9 9 0 019-9 9 9 0 017.5 4 M21 4v5h-5 M3 20v-5h5',
    x:'M6 6l12 12M18 6L6 18',
    brain:'M9.5 3A3.5 3.5 0 006 6.5 3.5 3.5 0 004 10a3.5 3.5 0 001.5 3A3.5 3.5 0 009 17v4 M14.5 3A3.5 3.5 0 0118 6.5 3.5 3.5 0 0120 10a3.5 3.5 0 01-1.5 3A3.5 3.5 0 0115 17v4 M12 3v18',
    alert:'M12 8v5M12 17h.01 M10.3 3.5L2.5 17a1.7 1.7 0 001.5 2.5h16a1.7 1.7 0 001.5-2.5L13.7 3.5a2 2 0 00-3.4 0z',
    trash:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
    play:'M8 5l12 7-12 7z',
    flask:'M9 3h6M10 3v6L4 20h16L14 9V3M7 15h10',
    grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    flame:'M12 22c4 0 6-2.7 6-6 0-4-4-6-4-11-3 2-5 5-5 8 0 1 .4 2 1 2.5C8 15 7 16 7 17c0 3 2 5 5 5z',
    drop:'M12 3s6 6.5 6 11a6 6 0 11-12 0c0-4.5 6-11 6-11z',
    talk:'M21 11.5a8.4 8.4 0 01-9 8.4 9.9 9.9 0 01-3-.5L4 21l1.4-4a8 8 0 01-1.4-5 8.4 8.4 0 019-8.4 8.4 8.4 0 018 7.9z',
    pulse:'M3 12h4l2-6 3 12 2.5-6H21',
    clip:'M9 4h6a2 2 0 012 2v14l-5-3-5 3V6a2 2 0 012-2z',
    layers:'M12 3l9 5-9 5-9-5 9-5z M3 13l9 5 9-5',
    refresh:'M20 11a8 8 0 10-2.3 5.7 M20 5v6h-6',
    gear:'M12 15.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7z M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
    chart:'M3 20h18M7 20v-7M12 20V6M17 20v-10',
    card:'M4 7h11v11H4z M8 4h12v11',
    sliders:'M4 7h8M16 7h4M4 17h4M12 17h8 M14 5a2 2 0 100 4 2 2 0 000-4z M10 15a2 2 0 100 4 2 2 0 000-4z'
  };
  const d = P[name] || P.check;
  return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
}

/* ---------- state ---------- */
function defaultState(){
  return { v:1, memos:{}, bookmarks:[], visited:{}, lessons:{}, cur:{}, quiz:{}, cards:{},
           review:{}, reactions:{}, safety:[], studyDates:[], demo:false, daily:{}, mini:null, log:{},
           pdf:{v:1, docs:{}, anno:{}, last:null},
           sync:{auto:false, room:'', verified:false, lastAt:null},
           ui:{seg:'rx', mini:'case'} };
}
/* 저장값을 읽지 못했을 때의 상태 — 조용히 덮어쓰지 않고 화면에서 알린다 */
let loadIssue = null;
const BROKEN_KEY = PK + '-broken';
function normalizeState(o){
  const st=Object.assign(defaultState(), o);
  ['memos','lessons','visited','cur','quiz','cards','review','reactions','daily','log'].forEach(k=>{ if(!st[k]||typeof st[k]!=='object'||Array.isArray(st[k])) st[k]={}; });
  Object.keys(st.log).forEach(k=>{ if(!Array.isArray(st.log[k])) delete st.log[k]; });
  ['bookmarks','safety','studyDates'].forEach(k=>{ if(!Array.isArray(st[k])) st[k]=[]; });
  /* 교재 PDF 뷰어 — 추가(additive) 키. 예전 저장값에는 없어도 빈 모양으로 채운다. */
  if(!st.pdf || typeof st.pdf!=='object' || Array.isArray(st.pdf)) st.pdf={v:1,docs:{},anno:{},last:null};
  st.pdf.v=1;
  if(!st.pdf.docs || typeof st.pdf.docs!=='object' || Array.isArray(st.pdf.docs)) st.pdf.docs={};
  if(!st.pdf.anno || typeof st.pdf.anno!=='object' || Array.isArray(st.pdf.anno)) st.pdf.anno={};
  st.ui=Object.assign({seg:'rx',mini:'case'}, st.ui||{});
  st.sync=Object.assign({auto:false, room:'', verified:false, lastAt:null}, st.sync||{});
  return st;
}
/* 첫 실행은 깨끗한 빈 기록으로 시작한다 (예시 기록을 몰래 넣지 않음) */
function loadState(){
  let raw=null;
  try{ raw=localStorage.getItem(PK); }
  catch(e){ loadIssue={kind:'read', at:new Date().toISOString(), raw:null}; return defaultState(); }
  if(!raw) return defaultState();
  try{
    const o=JSON.parse(raw);
    if(!o || typeof o!=='object' || Array.isArray(o)) throw new Error('not_object');
    return normalizeState(o);
  }catch(e){
    loadIssue={kind:'parse', at:new Date().toISOString(), raw:raw, msg:String((e&&e.message)||e)};
    try{ localStorage.setItem(BROKEN_KEY, raw); }catch(_){}
    return defaultState();
  }
}
let saveFailAt=0;
function save(opt){
  try{
    S.updatedAt=new Date().toISOString();
    localStorage.setItem(PK, JSON.stringify(S));
  }catch(e){
    const now=Date.now();
    if(now-saveFailAt>8000){ saveFailAt=now; toast('저장하지 못했어요 — 브라우저 저장 공간을 확인해 주세요'); }
  }
  if(!(opt&&opt.noSync) && typeof scheduleSyncPush==='function') scheduleSyncPush();
}
let S = loadState();

/* ---------- progress / review ---------- */
const memoCount = () => Object.keys(S.memos).filter(k=>S.memos[k]&&S.memos[k].trim()).length;
function ytProgress(){
  let total=0,done=0;
  CURRICULUM.forEach(t=>t.steps.forEach(st=>{ total++; if(S.cur[st.id]&&S.cur[st.id].done) done++; }));
  return {total,done};
}
function ytVideos(){
  /* 영상 수 — 유튜브 링크만 센다(교수님 사이트 노트 링크 제외). 2026-12-10 기준 232편 */
  const seen=new Set();
  CURRICULUM.forEach(t=>t.steps.forEach(st=>{
    (st.links||[]).forEach(l=>{ if(l.u && /youtu/.test(l.u)) seen.add(l.u); });
    (st.cards||[]).forEach(c=>{ if(c.u && /youtu/.test(c.u)) seen.add(c.u); });
  }));
  return seen.size;
}
function markStudy(){ const k=todayISO(); if(!S.studyDates.includes(k)){ S.studyDates.push(k); if(S.studyDates.length>420) S.studyDates=S.studyDates.slice(-420); } }
function streak(){
  const set=new Set(S.studyDates); const d=new Date();
  if(!set.has(dayKey(d))) d.setDate(d.getDate()-1);
  let n=0; while(set.has(dayKey(d))){ n++; d.setDate(d.getDate()-1); }
  return n;
}
function dueList(){
  const t=todayISO();
  return Object.keys(S.review).filter(k=>S.review[k]&&S.review[k].due<=t).sort((a,b)=>S.review[a].due<S.review[b].due?-1:1);
}
function enqueue(key){
  if(!S.review[key]) S.review[key]={stage:0,due:addDays(todayISO(),1),last:null,misses:0};
  save();
}
function reviewDone(key, ok){
  const r=S.review[key]||{stage:0,misses:0};
  if(ok){ r.stage=Math.min((r.stage||0)+1, INTERVALS.length-1); r.due=addDays(todayISO(), INTERVALS[r.stage]); r.weak=false; }
  else { r.stage=0; r.due=addDays(todayISO(),1); r.misses=(r.misses||0)+1; r.weak=true; }
  r.last=todayISO(); S.review[key]=r; markStudy(); save();
}
/* 학습·훈련 결과를 복습 큐에 연결 — 맞힌 것은 1·3·7·21·45일 되살이기, 틀린 것은 오늘 다시 */
function probeMark(key, ok){
  if(!key) return;
  const t=todayISO();
  if(!S.review[key]){
    S.review[key]= ok ? {stage:0,due:addDays(t,1),last:t,misses:0,weak:false}
                      : {stage:0,due:t,last:t,misses:1,weak:true};
  } else {
    const r=S.review[key];
    if(ok){ if(r.last!==t){ r.due=addDays(t, INTERVALS[Math.min(r.stage||0,INTERVALS.length-1)]); r.last=t; } r.weak=false; }
    else { r.stage=0; r.due=t; r.misses=(r.misses||0)+1; r.weak=true; r.last=t; }
  }
  markStudy(); save();
}
/* 기둥별 복습 — y: 는 한의학강의, 나머지(b: 교재 · f: 처방 · h: 약징 · d: 교수님 퀴즈)는 30처방 */
const DQ_PILLAR = { single_herb:'rx', formula_name:'rx', organ_pattern:'yt', miniformula:'yt', pulse:'yt', ethics_law:'yt' };
function pillarOf(key){
  const k=String(key||'');
  if(k.startsWith('y:')) return 'yt';
  if(k.startsWith('d:')) return DQ_PILLAR[k.split(':')[1]] || 'rx';
  return 'rx';
}
function pillarDue(p){ return dueList().filter(k=>pillarOf(k)===p); }

function reviewTag(key){
  const r=S.review[key]||{};
  if(r.weak) return {t:'오답/약점', cls:'weak'};
  const iv=INTERVALS[Math.max(0,Math.min(INTERVALS.length-1,r.stage||0))];
  return {t:iv+'일 차 되살리기', cls:'rev'};
}
function nextDueText(){
  const t=todayISO(); const ds=Object.keys(S.review).map(k=>S.review[k].due).filter(d=>d>t).sort();
  if(!ds.length) return '아직 등록된 복습이 없어요';
  return ds[0]===addDays(t,1)? '다음 복습은 내일이에요' : fmtKo(ds[0])+'에 다시 만나요';
}
function reviewCard(key){
  if(key.startsWith('b:')){
    const id=key.slice(2), st=bookStepById(id);
    if(!st) return null;
    const l=BOOK_LESSONS[id];
    return {kind:'교재 단원', q:st.title+(st.hanja?' ('+st.hanja+')':''),
      a:'<b>'+esc(bookWhere(st))+'</b><br>'+(l? esc(l.lead):'교재 사진 업로드 대기 중')};
  }
  if(key.startsWith('f:')){ const f=FB[key.slice(2)]; if(!f) return null;
    return {kind:'처방 사전',q:f.name,a:'<b>'+esc(f.sub||'')+'</b><br>'+esc(f.path||'')+'<br><br><b>표지</b> — '+(f.signs||[]).map(esc).join(' · ')}; }
  if(key.startsWith('h:')){ const h=H_BY_NAME[key.slice(2)]; if(!h) return null;
    return {kind:'본초 약징',q:h.name,a:'<b>'+esc(h.nature)+' · '+esc(h.flavor)+' · '+esc(h.meridian)+'</b><br>'+esc(h.jing)}; }
  if(key.startsWith('y:')){ const hit=ytStepById(key.slice(2)); if(!hit) return null;
    return {kind:'유튜브 스텝',q:stepShort(hit.step.title),a:'<b>트랙 '+(hit.track.no+1)+' · '+esc(hit.track.title)+'</b><br>'+esc(hit.step.memo)}; }
  if(key.startsWith('d:')){
    const p=key.split(':'); const c=DRCHOI[p[1]]; const it=c&&c.items[+p[2]];
    if(!it) return null;
    return {kind:'교수님 퀴즈', q:it.question,
      a:'<b>정답</b> — '+esc(it.options[it.answer])+'<br>'+esc(it.explanation||'')};
  }
  return null;
}
function worst(f){
  let out=null;
  S.safety.forEach(c=>{ const v=f.safety&&f.safety[c]; if(v==='금기') out='금기'; else if(v==='주의'&&out!=='금기') out='주의'; });
  return out;
}

/* ---------- ui / router ---------- */
const ui = { axis:'all', q:'', memoOnly:false, hq:'', hcat:'all',
  gsq:'', gsqCat:'all', bkVol:1,
  train:'menu', deck:null, dIdx:0, flipped:false,
  sx:new Set(), rIdx:0, rPicked:null,
  qQueue:null, qPos:0, qPicked:null, qFilter:'all', lq:{},
  hqList:null, hqPos:0, hqPicked:null, revShown:false, revOpen:new Set(), revPillar:null, keepScroll:false,
  recDate:null, sess:{}, homeBookTab:'pdf' };

function parseHash(){ const h=location.hash.replace(/^#\/?/,''); return h? h.split('/') : []; }
function go(p){ if(location.hash === '#/'+p){ route(); } else { location.hash = '#/'+p; } }
function mainEl(){ return document.getElementById('view'); }

let toastT=null;
function toast(msg){
  const el=document.getElementById('toast'); if(!el) return;
  el.textContent=msg; el.classList.add('on');
  clearTimeout(toastT); toastT=setTimeout(()=>el.classList.remove('on'), 1600);
}

function renderPvBar(){ return ''; }
function topbar(title, back){
  const due=dueList().length;
  return '<div class="topbar"><div class="topbar-in">'+
    (back ? '<button class="iconbtn" data-act="back" aria-label="뒤로">'+ic('back',22)+'</button>'
          : '<button class="iconbtn" data-act="channels" aria-label="기록과 참고">'+ic('gear',19)+'</button>')+
    '<div class="tb-title">'+esc(title)+'</div>'+
    '<button class="iconbtn" data-act="go" data-to="search" aria-label="통합 검색">'+ic('search',20)+'</button>'+
    '<button class="iconbtn" data-act="go" data-to="review" aria-label="오늘의 복습">'+ic('bell',21)+(due?'<i class="dot"></i>':'')+'</button>'+
  '</div></div>';
}
/* 기둥 안쪽 상단 3탭 — 30처방(교재판): 오늘 공부 / 커리큘럼 / 확인 문제 · 한의학강의: 오늘 공부 / 커리큘럼 / 실전훈련 */
function subTabs(pillar, cur){
  const yt = pillar==='yt';
  const items = yt ? [['','오늘 공부'],['cur','커리큘럼'],['train','실전훈련']]
                   : [['','오늘 공부'],['cur','커리큘럼'],['quiz','확인 문제']];
  const base = yt ? 'yt' : 'b';
  return '<div class="tabs '+(yt?'yt':'rx')+'">'+items.map(([k,t])=>
    '<button class="'+(cur===k?'on':'')+'" data-act="go" data-to="'+base+(k?'/'+k:'')+'">'+t+'</button>').join('')+'</div>';
}
const NAVS = [
  {k:'home', t:'공부', i:'home', h:'home'},
  {k:'herbs', t:'본초', i:'leaf', h:'herbs'},
  {k:'formulas', t:'처방', i:'book', h:'formulas'},
  {k:'record', t:'기록', i:'chart', h:'record'},
  {k:'channels', t:'참고', i:'link', h:'channels'}
];
function renderNav(cur){
  document.getElementById('nav').innerHTML = NAVS.map(x=>
    '<a href="#/'+x.h+'" class="'+(cur===x.k?'on':'')+'"><span class="nicon">'+ic(x.i,22)+'</span><span>'+x.t+'</span></a>'
  ).join('');
}

function route(){
  closeSheet();
  document.documentElement.className='theme-2';
  const p=parseHash(); const v=p[0]||'home'; const sub=p[1]?decodeURIComponent(p[1]):'';
  let html='', nav='home', title='한약 공부방', back=false;
  if(v==='home'){ html=viewHome(); nav='home'; ui.revPillar=null; }
  else if(v==='b'){
    /* #/b/<단원> = 교재(=PDF 뷰어)로 열기 — 요약 교재 화면은 없앴다.
       부록(책 앞부분·색인)은 PDF 쪽 지도가 없어 기존 정리 화면을 그대로 연다. */
    if(sub && sub!=='cur' && sub!=='quiz' && bookStepById(sub)){
      const bst=bookStepById(sub);
      if(bst.extra){ html=viewBookStep(sub); nav='home'; title=bst.title||'교재'; back=true; ui.revPillar=null; }
      else { location.replace('#/pdf/'+sub); return; }
    } else { html=viewBook(sub==='cur'||sub==='quiz'?sub:''); nav='home'; title='30처방으로 보는 한방병리'; ui.revPillar=null; }
  }
  else if(v==='book'){
    /* 옛 해시 링크(#/book/<단원|슬롯> …) — 요약 교재는 없어졌다. PDF 뷰어/교재 관리로 안전하게 넘긴다. */
    const bid = (sub==='view' && p[2]) ? p[2] : sub;
    if(bid && bookStepById(bid) && !bookStepById(bid).extra){ location.replace('#/pdf/'+bid); return; }
    if(bid && ['full','vol1','vol2','vol3'].includes(bid)){ location.replace('#/pdf/view/'+bid); return; }
    location.replace('#/pdf'); return;
  }
  else if(v==='bc'){ html=viewCardStep(sub); nav='home'; title='카드 학습'; back=true; }
  else if(v==='yt'){ html=viewYt(sub); nav='home'; title='한의학강의'; ui.revPillar=null; }
  else if(v==='y'){
    /* 강의를 열면 카드 모드가 기본 — 교재를 직접 고른 기록이 있을 때만 교재로 연다 */
    if(typeof ycHas==='function' && ycHas(sub) && ycLectureMode()==='card'){
      location.replace('#/yc/'+sub); return;
    }
    html=viewYtStep(sub); nav='home'; title='한의학강의 스텝'; back=true; }
  else if(v==='yc'){ html=viewCardStep(sub); nav='home'; title='한의학강의 스텝'; back=true; }
  else if(v==='f'){ html=viewFormula(sub); nav='formulas'; title='처방 사전'; back=true; }
  else if(v==='h'){ html=viewHerb(sub); nav='herbs'; title='본초 사전'; back=true; }
  else if(v==='herbs'){ html=viewHerbs(); nav='herbs'; title='본초'; ui.revPillar=null; }
  else if(v==='formulas'){ html=viewFormulas(); nav='formulas'; title='처방'; ui.revPillar=null; }
  else if(v==='review'){
    ui.revPillar = (sub==='rx'||sub==='yt') ? sub : null;
    html=viewReview(); nav='home';
    title = ui.revPillar==='rx' ? '30처방 복습' : ui.revPillar==='yt' ? '한의학강의 복습' : '오늘의 복습';
  }
  else if(v==='t'){ html=viewTrain(sub); nav='home'; title='훈련'; back=true; }
  else if(v==='dq'){ html=viewDq(sub); nav='home'; title='교수님 퀴즈'; back=true; }
  else if(v==='record'){ html=viewRecord(); nav='record'; title='공부 기록'; ui.revPillar=null; }
  else if(v==='channels'){ html=viewChannels(); nav='channels'; title='참고 · 기록'; }
  else if(v==='search'){ html=viewSearch(); nav='home'; title='통합 검색'; }
  else if(v==='pdf'){
    const popts = pvRouteOpts(p);
    html = popts ? viewPdfViewerShell() : viewPdfHome();
    nav='home'; title='교재 PDF';
  }
  else { html=viewHome(); nav='home'; }
  mainEl().innerHTML = html;
  document.body.classList.toggle('yc-mode', v==='yc' || v==='bc');
  document.body.classList.toggle('pdf-mode', v==='pdf' && !!pvRouteOpts(p));
  if((v==='yc' || v==='bc') && typeof mountCardStep==='function') mountCardStep(sub);
  if(v==='h' && typeof bindHerbGroups==='function') bindHerbGroups();
  if(v==='search' && typeof gsRefresh==='function'){ const g=document.getElementById('gsq'); if(g) try{ g.focus(); }catch(e){} }
  if(v==='pdf'){ const po=pvRouteOpts(p); if(po){ if(typeof mountPdf==='function') mountPdf(po); } else if(typeof mountPdfLibrary==='function') mountPdfLibrary(); }
  { const pv=document.getElementById('pvbar'); if(pv) pv.innerHTML = renderPvBar(); }
  renderNav(nav);
  if(!ui.keepScroll) window.scrollTo({top:0});
  ui.keepScroll=false;
  /* 권별 탭 막대는 탭바 바로 밑에 sticky 로 붙는다 — 상단바·탭바 높이를 실측해 top 을 맞춘다 */
  { const vb=document.querySelector('.volbar'); if(vb){ const tb=document.querySelector('.tabbar');
      if(tb){ const r=tb.getBoundingClientRect(); vb.style.top=Math.round(r.bottom)+'px'; } } }
}

window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', route);
