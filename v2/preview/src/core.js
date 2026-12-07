/* ===== 한약 공부방 v2 preview · core (state · router · home) ===== */
const PK = 'herb-study-preview-v2';
const COND = { htn:'고혈압', heart:'심장·부정맥', thyroid:'갑상선 항진', dm:'당뇨', ac:'항응고제·출혈', preg:'임신·수유', liver:'간 질환', kidney:'신장 질환' };
const INTERVALS = [1,3,7,21,45];
const F = FORMULAS, FB = F_BY_ID;

const pad = n => String(n).padStart(2,'0');
const dayKey = (d=new Date()) => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const todayISO = () => dayKey();
function addDays(k,n){ const d=new Date(k+'T12:00:00'); d.setDate(d.getDate()+n); return dayKey(d); }
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s||'').toLowerCase().replace(/\s+/g,'');
const WD = ['일','월','화','수','목','금','토'];
function fmtDate(){ const d=new Date(); return (d.getMonth()+1)+'월 '+d.getDate()+'일 '+WD[d.getDay()]+'요일'; }
function fmtKo(k){ const p=k.split('-'); return (+p[1])+'월 '+(+p[2])+'일'; }
function pctOf(n,d){ return d? Math.round(n/d*100):0; }
function shuffle(a){ const r=a.slice(); for(let i=r.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const t=r[i]; r[i]=r[j]; r[j]=t; } return r; }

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
    gear:'M12 15.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7z M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z'
  };
  const d = P[name] || P.check;
  return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
}

/* ---------- state ---------- */
function defaultState(){
  return { v:1, memos:{}, bookmarks:[], visited:{}, lessons:{}, cur:{}, quiz:{}, cards:{},
           review:{}, reactions:{}, safety:[], studyDates:[], demo:false, ui:{variant:1, seg:'rx'} };
}
function loadState(){
  let o=null;
  try{ const raw=localStorage.getItem(PK); if(raw) o=JSON.parse(raw); }catch(e){ o=null; }
  if(o && typeof o==='object'){
    const st=Object.assign(defaultState(), o);
    ['memos','visited','lessons','cur','quiz','cards','review','reactions'].forEach(k=>{ if(!st[k]||typeof st[k]!=='object') st[k]={}; });
    ['bookmarks','safety','studyDates'].forEach(k=>{ if(!Array.isArray(st[k])) st[k]=[]; });
    st.ui=Object.assign({variant:1,seg:'rx'}, st.ui||{});
    return st;
  }
  return seedDemo();
}
/* 시안 확인용 예시 기록 — 눌러서 지울 수 있음 (demo:true) */
function seedDemo(){
  const st=defaultState(); st.demo=true;
  const seen=['bojung','daehwajung','pyeongwi','pyeongwi2','sosoho','gyeji','mahuang','baekho','oryeong','ijin','gwibi','samul','yukmi','sogeonjung'].filter(id=>FB[id]);
  seen.forEach((id,i)=>{ st.visited[id]=addDays(todayISO(), -(i%6)); });
  LECTURES.slice(0,4).forEach((l,i)=>{ st.lessons[l.id]={done:i<3, note: i===0?'복통은 부위와 성질로 먼저 가른다 — 누르면 편하면 허, 아프면 실.':''}; });
  const flat=[]; CURRICULUM.forEach(t=>t.steps.forEach(s=>flat.push(s.id)));
  flat.slice(0,12).forEach(id=>{ st.cur[id]={done:true}; });
  const t=todayISO();
  st.review={ 'f:bojung':{stage:1,due:t,last:addDays(t,-3),misses:0},
              'h:황기':{stage:0,due:t,last:addDays(t,-1),misses:0},
              'c:c21':{stage:2,due:t,last:addDays(t,-7),misses:0},
              'f:gwibi':{stage:0,due:addDays(t,2),last:null,misses:0} };
  QUIZ.slice(0,12).forEach((q,i)=>{ const ok=i%4!==3; st.quiz[q.id]={pick:ok?q.ans:(q.ans+1)%q.opts.length, ok:ok, at:addDays(t,-2)}; });
  CARDS.slice(0,6).forEach((c,i)=>{ st.cards[c.id]={ok:i<4}; });
  st.memos={ bojung:'식후 졸림 + 탈항이 함께 올 때만 승마·시호. 두통이 생기면 승양 과다 — 빼고 감량.',
             gwibi:'출산 후 불면. 숙지황이 소화를 막으면 진피·사인을 더한다.' };
  st.studyDates=[0,1,2,3].map(n=>addDays(t,-n));
  return st;
}
function save(){
  try{ S.updatedAt=new Date().toISOString(); localStorage.setItem(PK, JSON.stringify(S)); }catch(e){}
}
let S = loadState();
if(S.demo) save();

/* ---------- progress / review ---------- */
const rxSeen = () => F.filter(f=>S.visited[f.id]).length;
const lessonsDone = () => LECTURES.filter(l=>S.lessons[l.id]&&S.lessons[l.id].done).length;
const memoCount = () => Object.keys(S.memos).filter(k=>S.memos[k]&&S.memos[k].trim()).length;
const wrongIds = () => QUIZ.filter(q=>S.quiz[q.id]&&!S.quiz[q.id].ok).map(q=>q.id);
function ytProgress(){
  let total=0,done=0;
  CURRICULUM.forEach(t=>t.steps.forEach(st=>{ total++; if(S.cur[st.id]&&S.cur[st.id].done) done++; }));
  return {total,done};
}
function ytVideos(){ let n=0; CURRICULUM.forEach(t=>t.steps.forEach(st=>{ n+=(st.links||[]).length; })); return n; }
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
  if(ok){ r.stage=Math.min((r.stage||0)+1, INTERVALS.length-1); r.due=addDays(todayISO(), INTERVALS[r.stage]); }
  else { r.stage=0; r.due=addDays(todayISO(),1); r.misses=(r.misses||0)+1; }
  r.last=todayISO(); S.review[key]=r; markStudy(); save();
}
function nextDueText(){
  const t=todayISO(); const ds=Object.keys(S.review).map(k=>S.review[k].due).filter(d=>d>t).sort();
  if(!ds.length) return '아직 등록된 복습이 없어요';
  return ds[0]===addDays(t,1)? '다음 복습은 내일이에요' : fmtKo(ds[0])+'에 다시 만나요';
}
function reviewCard(key){
  if(key.startsWith('f:')){ const f=FB[key.slice(2)]; if(!f) return null;
    return {kind:'처방 노트',q:f.name,a:'<b>'+esc(AXIS_BY_ID[f.axis].label)+' 축</b> · '+esc(f.sub)+'<br>'+esc(f.path)+'<br><br><b>표지</b> — '+f.signs.map(esc).join(' · ')}; }
  if(key.startsWith('h:')){ const h=H_BY_NAME[key.slice(2)]; if(!h) return null;
    return {kind:'본초 약징',q:h.name,a:'<b>'+esc(h.nature)+' · '+esc(h.flavor)+' · '+esc(h.meridian)+'</b><br>'+esc(h.jing)}; }
  if(key.startsWith('c:')){ const c=CARDS.find(x=>x.id===key.slice(2)); if(!c) return null;
    return {kind:'플래시카드',q:c.front,a:esc(c.back)}; }
  if(key.startsWith('q:')){ const q=QUIZ.find(x=>x.id===key.slice(2)); if(!q) return null;
    return {kind:'케이스 문제',q:q.q,a:'<b>정답</b> — '+esc(q.opts[q.ans])+'<br>'+esc(q.why)}; }
  return null;
}
function worst(f){
  let out=null;
  S.safety.forEach(c=>{ const v=f.safety&&f.safety[c]; if(v==='금기') out='금기'; else if(v==='주의'&&out!=='금기') out='주의'; });
  return out;
}

/* ---------- ui / router ---------- */
const ui = { axis:'all', q:'', only100:false, memoOnly:false, hq:'', hcat:'all',
  train:'menu', deck:null, dIdx:0, flipped:false,
  sx:new Set(), rIdx:0, rPicked:null,
  qQueue:null, qPos:0, qPicked:null, qFilter:'all', lq:{},
  hqList:null, hqPos:0, hqPicked:null, revShown:false, keepScroll:false };

function parseHash(){ const h=location.hash.replace(/^#\/?/,''); return h? h.split('/') : []; }
function go(p){ if(location.hash === '#/'+p){ route(); } else { location.hash = '#/'+p; } }
function mainEl(){ return document.getElementById('view'); }

let toastT=null;
function toast(msg){
  const el=document.getElementById('toast'); if(!el) return;
  el.textContent=msg; el.classList.add('on');
  clearTimeout(toastT); toastT=setTimeout(()=>el.classList.remove('on'), 1600);
}

function renderPvBar(){
  const v=(S.ui&&S.ui.variant)||1;
  return '<div class="pvbar">'+
    '<span class="pv-k">시안</span>'+
    '<button class="pv-opt '+(v===1?'on':'')+'" data-act="variant" data-id="1">1안 · 두 카드</button>'+
    '<button class="pv-opt '+(v===2?'on':'')+'" data-act="variant" data-id="2">2안 · 세그먼트</button>'+
    '<button class="pv-demo" data-act="demo">'+(S.demo?'예시 기록':'내 기록')+' '+ic('refresh',11)+'</button>'+
  '</div>';
}
function topbar(title, back){
  const due=dueList().length;
  return '<div class="topbar"><div class="topbar-in">'+
    (back ? '<button class="iconbtn" data-act="back" aria-label="뒤로">'+ic('back',22)+'</button>'
          : '<button class="iconbtn" data-act="channels" aria-label="기록과 채널">'+ic('gear',19)+'</button>')+
    '<div class="tb-title">'+esc(title)+'</div>'+
    '<button class="iconbtn" data-act="go" data-to="review" aria-label="오늘의 복습">'+ic('bell',21)+(due?'<i class="dot"></i>':'')+'</button>'+
  '</div></div>';
}
const NAVS = [
  {k:'home', t:'홈', i:'home', h:'home'},
  {k:'rx', t:'30처방', i:'book', h:'rx'},
  {k:'yt', t:'유튜브', i:'play', h:'yt'},
  {k:'review', t:'복습', i:'calendar', h:'review'},
  {k:'channels', t:'채널', i:'link', h:'channels'}
];
function renderNav(cur){
  document.getElementById('nav').innerHTML = NAVS.map(x=>
    '<a href="#/'+x.h+'" class="'+(cur===x.k?'on':'')+'"><span class="nicon">'+ic(x.i,22)+'</span><span>'+x.t+'</span></a>'
  ).join('');
}

function route(){
  closeSheet();
  const p=parseHash(); const v=p[0]||'home'; const sub=p[1]?decodeURIComponent(p[1]):'';
  let html='', nav='home', title='한약 공부방', back=false;
  if(v==='home'){ html=viewHome(); nav='home'; }
  else if(v==='rx'){ html=viewRx(sub); nav='rx'; title='30처방 노트'; }
  else if(v==='f'){ html=viewFormula(sub); nav='rx'; title='30처방'; back=true; }
  else if(v==='h'){ html=viewHerb(sub); nav='rx'; title='약징'; back=true; }
  else if(v==='l'){ html=viewLesson(sub); nav='rx'; title='강의'; back=true; }
  else if(v==='yt'){ html=viewYt(); nav='yt'; title='유튜브 커리큘럼'; }
  else if(v==='y'){ html=viewYtStep(sub); nav='yt'; title='유튜브 스텝'; back=true; }
  else if(v==='review'){ html=viewReview(); nav='review'; title='오늘의 복습'; }
  else if(v==='t'){ html=viewTrain(sub); nav='rx'; title='훈련'; back=true; }
  else if(v==='channels'){ html=viewChannels(); nav='channels'; title='채널 · 기록'; }
  else { html=viewHome(); nav='home'; }
  mainEl().innerHTML = html;
  document.getElementById('pvbar').innerHTML = renderPvBar();
  renderNav(nav);
  if(!ui.keepScroll) window.scrollTo({top:0});
  ui.keepScroll=false;
}

window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', route);

/* ---------- HOME ---------- */
function nextFormula(){ return F.find(f=>!S.visited[f.id]) || F[0]; }
function nextLesson(){ return LECTURES.find(l=>!(S.lessons[l.id]&&S.lessons[l.id].done)) || LECTURES[LECTURES.length-1]; }
function nextYtStep(){
  for(const t of CURRICULUM){ for(const st of t.steps){ if(!(S.cur[st.id]&&S.cur[st.id].done)) return {track:t, step:st}; } }
  return {track:CURRICULUM[0], step:CURRICULUM[0].steps[0]};
}
function homeGreet(){
  return '<div class="greet">'+
    '<p class="eyebrow">'+fmtDate()+' · 연속 '+streak()+'일</p>'+
    '<h1 class="h1">오늘의 공부<small>처방 '+rxSeen()+'/30 · 사례 강의 '+lessonsDone()+'/11 · 유튜브 '+ytProgress().done+'/34스텝</small></h1>'+
  '</div>';
}
function revStrip(){
  const due=dueList().length;
  if(!due) return '<button class="rev-strip empty" data-act="go" data-to="review">'+
    '<span class="rs-ico">'+ic('check',18)+'</span>'+
    '<span><span class="rs-t">오늘의 복습</span><span class="rs-n">할 것이 없어요</span></span>'+
    '<span class="rs-go" style="background:var(--soft2);color:var(--muted)">'+esc(nextDueText())+'</span></button>';
  return '<button class="rev-strip" data-act="go" data-to="review">'+
    '<span class="rs-ico">'+ic('clock',18)+'</span>'+
    '<span><span class="rs-t">오늘의 복습</span><span class="rs-n">'+due+'개 · 3분이면 끝</span></span>'+
    '<span class="rs-go">시작 '+ic('chev',14)+'</span></button>';
}
function continueRows(){
  const f=nextFormula(), l=nextLesson(), y=nextYtStep();
  return '<div class="groupcard">'+
    '<button class="li" data-act="go" data-to="f/'+f.id+'"><span class="num">'+ic('leaf',13)+'</span>'+
      '<span class="txt"><span class="ss">이어 볼 처방</span><span class="tt">'+esc(f.name)+'<span class="han">'+esc(f.hanja)+'</span></span></span>'+ic('chev',16)+'</button>'+
    '<button class="li" data-act="go" data-to="y/'+y.step.id+'"><span class="num">'+ic('play',12)+'</span>'+
      '<span class="txt"><span class="ss">이어 볼 유튜브 · 트랙 '+(y.track.no+1)+'</span><span class="tt">'+esc(y.step.title)+'</span></span>'+ic('chev',16)+'</button>'+
    '<button class="li" data-act="go" data-to="l/'+l.id+'"><span class="num">'+ic('book',13)+'</span>'+
      '<span class="txt"><span class="ss">이어 볼 강의</span><span class="tt">'+esc(l.no)+' · '+esc(l.title)+'</span></span>'+ic('chev',16)+'</button>'+
  '</div>';
}
function viewHome(){
  const v=(S.ui&&S.ui.variant)||1;
  return topbar('한약 공부방', false)+
    (v===2 ? viewHomeSeg() : viewHomeCards())+
    '<p class="hint" style="margin:14px 4px 2px">학습·복습용 정리입니다. 처방의 선택·용량·금기는 원문과 환자 상태로 확인하세요.</p>';
}

/* 1안 — 두 기둥 카드 */
function viewHomeCards(){
  const seen=rxSeen(), ld=lessonsDone(), due=dueList().length;
  const rxPct=Math.round((seen+ld)/(F.length+LECTURES.length)*100);
  const yp=ytProgress(), ypct=pctOf(yp.done, yp.total);
  return '<div class="main">'+homeGreet()+
    '<article class="pillar rx">'+
      '<div class="p-head">'+
        '<span class="p-ico">'+ic('leaf',24)+'</span>'+
        '<div style="min-width:0;flex:1">'+
          '<div class="p-kick">기둥 1 · 30처방 한방병리</div>'+
          '<div class="p-title">30처방으로 보는 한방병리</div>'+
          '<div class="p-sub">이종대 · 전 3권 41강(30처방 + 사례 11) · 5축</div>'+
        '</div>'+
      '</div>'+
      '<div class="p-stats">'+
        '<div class="p-stat"><b>'+seen+'<span> /30</span></b><i>읽은 처방</i></div>'+
        '<div class="p-stat"><b>'+ld+'<span> /11</span></b><i>사례 강의</i></div>'+
        '<div class="p-stat"><b>'+due+'<span> 건</span></b><i>오늘 복습</i></div>'+
      '</div>'+
      '<div class="p-bar"><span class="cap">진도</span><div class="progress"><i style="width:'+rxPct+'%"></i></div><span class="pct">'+rxPct+'%</span></div>'+
      '<div class="p-foot">'+
        '<button class="btn btn-pri btn-sm" data-act="go" data-to="rx">처방 30</button>'+
        '<button class="btn btn-ghost btn-sm" data-act="go" data-to="rx/h">약징</button>'+
        '<button class="btn btn-ghost btn-sm" data-act="go" data-to="rx/t">훈련</button>'+
        '<button class="more" data-act="go" data-to="rx/l">강의 11 '+ic('chev',13)+'</button>'+
      '</div>'+
    '</article>'+
    '<article class="pillar yt">'+
      '<div class="p-head">'+
        '<span class="p-ico">'+ic('play',22)+'</span>'+
        '<div style="min-width:0;flex:1">'+
          '<div class="p-kick">기둥 2 · 유튜브 강의</div>'+
          '<div class="p-title">한의학 강의 <span style="font-size:12px;font-weight:700;color:var(--muted)">@acupunctureclass</span></div>'+
          '<div class="p-sub">6트랙 '+yp.total+'스텝 · 확인한 영상 '+ytVideos()+'개</div>'+
        '</div>'+
      '</div>'+
      '<div class="p-stats">'+
        '<div class="p-stat"><b>'+yp.done+'<span> /'+yp.total+'</span></b><i>본 스텝</i></div>'+
        '<div class="p-stat"><b>6<span> 트랙</span></b><i>기초→윤리</i></div>'+
        '<div class="p-stat"><b>'+ytVideos()+'<span> 개</span></b><i>영상 링크</i></div>'+
      '</div>'+
      '<div class="p-bar"><span class="cap">진도</span><div class="progress"><i style="width:'+ypct+'%;background:linear-gradient(90deg,#ef4444,#f87171)"></i></div><span class="pct" style="color:#b91c1c">'+ypct+'%</span></div>'+
      '<div class="tchips">'+CURRICULUM.map(t=>{
        const d=t.steps.filter(st=>S.cur[st.id]&&S.cur[st.id].done).length;
        return '<span class="tchip">'+esc(t.title.split('·')[0].trim())+' <b>'+d+'/'+t.steps.length+'</b></span>';
      }).join('')+'</div>'+
      '<div class="p-foot">'+
        '<button class="btn btn-sm" style="background:#b91c1c;color:#fff;border-color:#b91c1c" data-act="go" data-to="yt">커리큘럼</button>'+
        '<a class="btn btn-ghost btn-sm" href="'+YT_CH+'" target="_blank" rel="noopener">채널 열기 '+ic('link',13)+'</a>'+
        '<button class="more" data-act="go" data-to="y/'+nextYtStep().step.id+'">다음 스텝 '+ic('chev',13)+'</button>'+
      '</div>'+
    '</article>'+
    revStrip()+
    '<div class="section-t"><h2>이어서</h2><span class="tiny muted">오늘 한 줄씩</span></div>'+
    continueRows()+
    '<div style="height:6px"></div>'+
  '</div>';
}

/* 2안 — 상단 세그먼트 */
function viewHomeSeg(){
  const seg=(S.ui&&S.ui.seg)||'rx';
  const yp=ytProgress(), ypct=pctOf(yp.done,yp.total);
  const seen=rxSeen(), ld=lessonsDone();
  const rxPct=Math.round((seen+ld)/(F.length+LECTURES.length)*100);
  let body='';
  if(seg==='rx'){
    body=
      '<section class="hero2">'+
        '<div class="h2-kick">기둥 1 · 메인 교재</div>'+
        '<div class="h2-title">30처방으로 보는 한방병리</div>'+
        '<div class="h2-sub">이종대 · 5축 30처방 + 사례 강의 11</div>'+
        '<div class="h2-mid"><div class="h2-pct">'+rxPct+'<small>%</small></div><div class="h2-cap">처방 · 강의 진도</div></div>'+
        '<div class="h2-bar"><i style="width:'+rxPct+'%"></i></div>'+
        '<div class="h2-stats">'+
          '<div><b>'+seen+'/30</b><span>읽은 처방</span></div>'+
          '<div><b>'+ld+'/11</b><span>사례 강의</span></div>'+
          '<div><b>'+dueList().length+'건</b><span>오늘 복습</span></div>'+
        '</div>'+
        '<div class="h2-btns">'+
          '<button class="btn solid" data-act="go" data-to="rx">처방 목록 '+ic('chev',14)+'</button>'+
          '<button class="btn" data-act="go" data-to="rx/h">약징</button>'+
          '<button class="btn" data-act="go" data-to="rx/t">훈련</button>'+
        '</div>'+
      '</section>'+
      '<div class="section-t"><h2>5축 지도</h2><button class="link" data-act="go" data-to="rx">전체 30처방 '+ic('chev',13)+'</button></div>'+
      '<div class="axscroll">'+AXES.map(a=>{
        const list=FORMULAS_BY_AXIS[a.id], s=list.filter(f=>S.visited[f.id]).length;
        return '<button class="axc" data-act="axis" data-id="'+a.id+'">'+
          '<span class="a1"><span class="axdot ax-'+a.id+'"></span>'+esc(a.label)+' <i>'+esc(a.hanja)+'</i></span>'+
          '<span class="a2">'+esc(a.short)+'</span>'+
          '<span class="a3"><b>'+s+'/'+list.length+'</b><span class="progress"><i style="width:'+pctOf(s,list.length)+'%"></i></span></span>'+
        '</button>';
      }).join('')+'</div>'+
      '<div class="section-t"><h2>바로 쓰는 도구</h2><button class="link" data-act="go" data-to="rx/t">훈련 전체 '+ic('chev',13)+'</button></div>'+
      '<div class="tools">'+
        '<button class="tool" data-act="go" data-to="rx"><span class="ti">'+ic('flask',17)+'</span><span class="tt">30처방 노트</span><span class="ts">8개 섹션 · 안전 필터</span><span class="tn">'+seen+'/30</span></button>'+
        '<button class="tool" data-act="go" data-to="rx/h"><span class="ti">'+ic('leaf',17)+'</span><span class="tt">약징 사전</span><span class="ts">약재 '+HERBS.length+'종 · 처방 연결</span><span class="tn">색인 · 퀴즈</span></button>'+
        '<button class="tool" data-act="go" data-to="t/hq"><span class="ti">'+ic('brain',17)+'</span><span class="tt">약징 퀴즈</span><span class="ts">약징만 보고 본초 맞히기</span><span class="tn">10문항</span></button>'+
        '<button class="tool" data-act="go" data-to="rx/t"><span class="ti">'+ic('pulse',17)+'</span><span class="tt">훈련</span><span class="ts">카드 · 재진 · 문진 · 케이스</span><span class="tn">4종</span></button>'+
      '</div>'+
      '<div class="section-t"><h2>이어서</h2></div>'+continueRows();
  } else {
    const y=nextYtStep();
    body=
      '<section class="hero2 dark">'+
        '<div class="h2-kick">기둥 2 · 유튜브 강의</div>'+
        '<div class="h2-title">한의학 강의 <span style="font-size:12px;font-weight:600;opacity:.75">@acupunctureclass</span></div>'+
        '<div class="h2-sub">6트랙 '+yp.total+'스텝 · 영상 '+ytVideos()+'개</div>'+
        '<div class="h2-mid"><div class="h2-pct">'+ypct+'<small>%</small></div><div class="h2-cap">'+yp.done+' / '+yp.total+' 스텝</div></div>'+
        '<div class="h2-bar"><i style="width:'+ypct+'%"></i></div>'+
        '<div class="h2-stats">'+
          '<div><b>'+yp.done+'/'+yp.total+'</b><span>본 스텝</span></div>'+
          '<div><b>6</b><span>트랙</span></div>'+
          '<div><b>'+ytVideos()+'</b><span>영상 링크</span></div>'+
        '</div>'+
        '<div class="h2-btns">'+
          '<button class="btn solid" data-act="go" data-to="yt">커리큘럼 보기 '+ic('chev',14)+'</button>'+
          '<a class="btn" href="'+YT_CH+'" target="_blank" rel="noopener">채널 열기</a>'+
        '</div>'+
      '</section>'+
      '<div class="section-t"><h2>다음 스텝</h2><span class="tiny muted">트랙 '+(y.track.no+1)+'</span></div>'+
      '<button class="card pad" style="width:100%;text-align:left;display:flex;gap:11px;align-items:center" data-act="go" data-to="y/'+y.step.id+'">'+
        '<span class="p-ico" style="width:38px;height:38px;border-radius:12px;background:linear-gradient(150deg,#ef4444,#b91c1c);box-shadow:none">'+ic('play',16)+'</span>'+
        '<span style="flex:1;min-width:0"><span class="ch-t">'+esc(y.step.title)+'</span><span class="ch-s">'+esc(y.track.title)+' · '+((y.step.links||[]).length)+'개 링크</span></span>'+
        ic('chev',17)+'</button>'+
      '<div class="section-t"><h2>트랙별 진도</h2><button class="link" data-act="go" data-to="yt">전체 '+ic('chev',13)+'</button></div>'+
      '<div class="tracklist">'+CURRICULUM.map(t=>{
        const d=t.steps.filter(st=>S.cur[st.id]&&S.cur[st.id].done).length;
        return '<button class="trackrow" data-act="go" data-to="yt">'+
          '<span class="tno '+(d?'prog':'')+'">'+(d===t.steps.length?ic('check',13):(t.no+1))+'</span>'+
          '<span class="tb"><span class="tt">'+esc(t.title)+'</span><span class="ts">'+esc(t.sub||t.desc)+'</span>'+
            '<span class="progress thin" style="margin-top:5px"><i style="width:'+pctOf(d,t.steps.length)+'%"></i></span></span>'+
          '<span class="tp">'+d+'/'+t.steps.length+'</span></button>';
      }).join('')+'</div>';
  }
  return '<div class="main">'+homeGreet()+
    '<div class="pseg">'+
      '<button class="'+(seg==='rx'?'on':'')+'" data-act="seg" data-id="rx">30처방 병리<small>'+seen+'/30 · '+rxPct+'%</small></button>'+
      '<button class="'+(seg==='yt'?'on':'')+'" data-act="seg" data-id="yt">유튜브 강의<small>'+yp.done+'/'+yp.total+' · '+ypct+'%</small></button>'+
    '</div>'+body+
    '<div style="height:6px"></div></div>';
}
