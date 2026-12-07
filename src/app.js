/* 한약 공부방 — 30처방 마스터 에디션 */
const KEY = "herb-study-v2";
const OLD_KEY = "herb-study-v1";
const INTERVALS = [1, 3, 7, 21, 45];
const COND = {
  htn:"고혈압", heart:"심장·부정맥", thyroid:"갑상선 항진", dm:"당뇨",
  ac:"항응고제·출혈", preg:"임신·수유", liver:"간 질환", kidney:"신장 질환"
};
const F = FORMULAS, FB = F_BY_ID;

const DEFAULT_STATE = () => ({ v:2, memos:{}, bookmarks:[], lessons:{}, quiz:{}, studyDates:[], cards:{}, review:{}, reactions:{}, visited:{}, safety:[], cur:{}, migrated:false, updatedAt:null });
let S = DEFAULT_STATE();

function load(){
  let o = null;
  try { const raw = localStorage.getItem(KEY); if(raw) o = JSON.parse(raw); } catch(e){ o = null; }
  if(o && typeof o === "object"){
    const st = Object.assign(DEFAULT_STATE(), o);
    ["memos","lessons","quiz","cards","review","reactions","visited","cur"].forEach(k => { if(!st[k] || typeof st[k] !== "object") st[k] = {}; });
    ["bookmarks","studyDates","safety"].forEach(k => { if(!Array.isArray(st[k])) st[k] = []; });
    return st;
  }
  /* v1 → v2 마이그레이션 */
  try {
    const raw = localStorage.getItem(OLD_KEY);
    if(raw){
      const old = JSON.parse(raw) || {};
      const st = DEFAULT_STATE();
      st.bookmarks = Array.isArray(old.bookmarks) ? old.bookmarks.filter(id => FB[id]) : [];
      st.studyDates = Array.isArray(old.studyDates) ? old.studyDates.slice(-400) : [];
      if(old.quiz && typeof old.quiz === "object"){
        Object.keys(old.quiz).forEach(id => {
          const q = QUIZ.find(x => x.id === id);
          if(q) st.quiz[id] = { pick: old.quiz[id], ok: old.quiz[id] === q.ans, at: dayKey() };
        });
      }
      st.migrated = true;
      return st;
    }
  } catch(e){}
  return DEFAULT_STATE();
}
function save(){
  try { S.updatedAt = new Date().toISOString(); localStorage.setItem(KEY, JSON.stringify(S)); }
  catch(e){ toast("저장 공간이 부족해 저장하지 못했어요"); }
}
const pad = n => String(n).padStart(2,"0");
const dayKey = (d=new Date()) => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
function addDays(k,n){ const d = new Date(k + "T12:00:00"); d.setDate(d.getDate()+n); return dayKey(d); }
function markStudy(){ const k = dayKey(); if(!S.studyDates.includes(k)){ S.studyDates.push(k); if(S.studyDates.length>420) S.studyDates = S.studyDates.slice(-420); } }
function streak(){
  const set = new Set(S.studyDates); const d = new Date();
  if(!set.has(dayKey(d))) d.setDate(d.getDate()-1);
  let n = 0; while(set.has(dayKey(d))){ n++; d.setDate(d.getDate()-1); }
  return n;
}
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm = s => String(s||"").toLowerCase().replace(/\s+/g,"");
S = load();
if(S.migrated) save();

/* ── 복습 큐 (망각곡선) ── */
function dueList(){
  const t = dayKey();
  return Object.keys(S.review).filter(k => S.review[k] && S.review[k].due <= t)
    .sort((a,b) => (S.review[a].due < S.review[b].due ? -1 : 1));
}
function enqueue(key){
  if(!S.review[key]) S.review[key] = { stage:0, due:addDays(dayKey(),1), last:null, misses:0 };
  save();
}
function reviewDone(key, ok){
  const r = S.review[key] || { stage:0, misses:0 };
  if(ok){ r.stage = Math.min((r.stage||0)+1, INTERVALS.length-1); r.due = addDays(dayKey(), INTERVALS[r.stage]); }
  else { r.stage = 0; r.due = addDays(dayKey(), 1); r.misses = (r.misses||0)+1; }
  r.last = dayKey(); S.review[key] = r; markStudy(); save();
}
function nextDueText(){
  const t = dayKey(); const ds = Object.keys(S.review).map(k => S.review[k].due).filter(d => d > t).sort();
  if(!ds.length) return "아직 등록된 복습이 없어요";
  return ds[0] === addDays(t,1) ? "다음 복습은 내일이에요" : ds[0] + "에 다시 만나요";
}
function reviewCard(key){
  if(key.startsWith("f:")){ const f = FB[key.slice(2)]; if(!f) return null;
    return { kind:"처방 노트", q:f.name, a:`<b>${esc(AXIS_BY_ID[f.axis].label)} 축</b> · ${esc(f.sub)}<br>${esc(f.path)}<br><br><b>표지</b> — ${f.signs.map(esc).join(" · ")}` , tag:"f"}; }
  if(key.startsWith("h:")){ const h = H_BY_NAME[key.slice(2)]; if(!h) return null;
    return { kind:"본초 약징", q:h.name, a:`<b>${esc(h.nature)} · ${esc(h.flavor)} · ${esc(h.meridian)}</b><br>${esc(h.jing)}`, tag:"h" }; }
  if(key.startsWith("c:")){ const c = CARDS.find(x => x.id === key.slice(2)); if(!c) return null;
    return { kind:"플래시카드", q:c.front, a:esc(c.back), tag:"c" }; }
  if(key.startsWith("q:")){ const q = QUIZ.find(x => x.id === key.slice(2)); if(!q) return null;
    return { kind:"케이스 문제", q:q.q, a:`<b>정답</b> — ${esc(q.opts[q.ans])}<br>${esc(q.why)}`, tag:"q" }; }
  return null;
}

/* ── 진도 ── */
const lessonsDone = () => LESSONS.filter(l => S.lessons[l.id] && S.lessons[l.id].done).length;
const formulasSeen = () => F.filter(f => S.visited[f.id]).length;
const totalProgress = () => Math.round(((lessonsDone() + formulasSeen()) / (LESSONS.length + F.length)) * 100);
const wrongIds = () => QUIZ.filter(q => S.quiz[q.id] && !S.quiz[q.id].ok).map(q => q.id);
const memoCount = () => Object.keys(S.memos).filter(k => S.memos[k] && S.memos[k].trim()).length;

/* ── 아이콘 ── */
const I = {
  today:'<svg class="icon" viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4.5V9h4.5"/><path d="M12 8v4.5l3 1.7"/></svg>',
  book:'<svg class="icon" viewBox="0 0 24 24"><path d="M4 5.6A2.6 2.6 0 0 1 6.6 3H20v14.4H6.6A2.6 2.6 0 0 0 4 20V5.6Z"/><path d="M20 17.4V21H6.6A2.6 2.6 0 0 1 4 18.4"/><path d="M8.2 7.4h7.6"/></svg>',
  jar:'<svg class="icon" viewBox="0 0 24 24"><path d="M8 3.5h8M9 3.5v2.2c0 .8-2.5 1.9-2.5 4.3v8c0 1.4 1.1 2.5 2.5 2.5h6c1.4 0 2.5-1.1 2.5-2.5v-8c0-2.4-2.5-3.5-2.5-4.3V3.5"/><path d="M6.5 13.5h11"/></svg>',
  leaf:'<svg class="icon" viewBox="0 0 24 24"><path d="M5 19c0-7 5.2-12 14-12 0 8.6-5.3 13-14 12Z"/><path d="M9.5 14.5C12 12 14 10.5 17 9.5"/></svg>',
  target:'<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.4"/></svg>',
  check:'<svg class="icon" viewBox="0 0 24 24"><path d="m5 12.6 4.6 4.6L19 7"/></svg>',
  star:'<svg class="icon" viewBox="0 0 24 24"><path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
  chev:'<svg class="icon chev" viewBox="0 0 24 24"><path d="m9.5 6 6 6-6 6"/></svg>',
  search:'<svg class="icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.8"/><path d="m20 20-3.7-3.7"/></svg>',
  x:'<svg class="icon" viewBox="0 0 24 24"><path d="m7 7 10 10M17 7 7 17"/></svg>',
  arrow:'<svg class="icon" viewBox="0 0 24 24"><path d="M5 12h13M13 7l5 5-5 5"/></svg>',
  warn:'<svg class="icon" viewBox="0 0 24 24"><path d="M12 4 21 19.5H3z"/><path d="M12 9.5v4.5M12 17h.01"/></svg>',
  note:'<svg class="icon" viewBox="0 0 24 24"><path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14 3.5V8h5"/><path d="M9 12.5h6M9 16h4"/></svg>',
  shield:'<svg class="icon" viewBox="0 0 24 24"><path d="M12 3.2 19 6v5.6c0 4.3-3 7.6-7 9.2-4-1.6-7-4.9-7-9.2V6z"/><path d="m8.8 12 2.3 2.3 4-4"/></svg>',
  stack:'<svg class="icon" viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="12" rx="2.2"/><path d="M7 20h10"/></svg>',
  talk:'<svg class="icon" viewBox="0 0 24 24"><path d="M4.5 5.6A2.1 2.1 0 0 1 6.6 3.5h10.8a2.1 2.1 0 0 1 2.1 2.1v7.2a2.1 2.1 0 0 1-2.1 2.1H9.5L5.6 18v-3.1a2.1 2.1 0 0 1-1.1-1.8z"/><path d="M8.5 8h7M8.5 11h4.5"/></svg>',
  pulse:'<svg class="icon" viewBox="0 0 24 24"><path d="M3 12.5h4l2-5 3.5 10 2.5-5h6"/></svg>',
  cards:'<svg class="icon" viewBox="0 0 24 24"><rect x="8" y="4" width="11" height="14" rx="2.2"/><path d="M5 7v11.3A2.7 2.7 0 0 0 7.7 21H15"/></svg>',
  clip:'<svg class="icon" viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2.6"/><path d="M9 9h6M9 13h6M9 17h3"/></svg>',
  table:'<svg class="icon" viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="2.4"/><path d="M3.5 9.5h17M9.5 9.5v10"/></svg>',
  down:'<svg class="icon" viewBox="0 0 24 24"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M4.5 19.5h15"/></svg>',
  up:'<svg class="icon" viewBox="0 0 24 24"><path d="M12 20V9M7.5 13.5 12 9l4.5 4.5"/><path d="M4.5 4.5h15"/></svg>',
  copy:'<svg class="icon" viewBox="0 0 24 24"><rect x="8.5" y="8.5" width="11" height="11" rx="2.4"/><path d="M15.5 8.5v-2a2.4 2.4 0 0 0-2.4-2.4H6a2.4 2.4 0 0 0-2.4 2.4v7.1A2.4 2.4 0 0 0 6 16h2"/></svg>'
};

/* ── 화면 상태 ── */
let tab = "today";
let view = document.getElementById("view");
const ui = {
  q:"", axis:"all", only100:false, memoOnly:false, hideBad:false,
  hq:"", hcat:"all",
  train:"menu", sx:new Set(), rIdx:0, rPicked:null,
  deck:null, dIdx:0, flipped:false,
  qFilter:"all", qQueue:null, qPos:0, qPicked:null, qShow:null, revShown:false
};

/* ── 공통 렌더 조각 ── */
function pill(txt, cls){ return `<span class="badge ${cls||""}">${esc(txt)}</span>`; }
function axisBadge(a){ const ax = AXIS_BY_ID[a]; return `<span class="badge badge-axis">${esc(ax.label)}</span>`; }
function f100(f){
  const baek = f.m100 ? `<span class="badge badge-100">백처방</span>` : `<span class="badge badge-out">백처방 외</span>`;
  /* 백처방과 OTC는 다른 축 — 항상 두 칩으로 나눠 그린다 */
  if(f.otc) return baek + `<span class="badge badge-otc">OTC</span>`;
  if(f.otcMod) return baek + `<span class="badge badge-otc-var" title="가미·변방으로만 일반의약품이 있습니다">가미·변방 OTC</span>`;
  if(f.otcSame) return baek + `<span class="badge badge-otc-same" title="같은 구성이 다른 이름·제형으로 일반의약품에 있습니다">동일 구성 OTC</span>`;
  return baek;
}
function memoOf(id){ return S.memos[id] || ""; }
function starOn(id){ return S.bookmarks.includes(id); }

function openSheet(title, body, foot){
  document.getElementById("sheetTitle").textContent = title;
  document.getElementById("sheetBody").innerHTML = body;
  document.getElementById("sheetFoot").innerHTML = foot || "";
  document.getElementById("sheetStar").style.display = "none";
  const sh = document.getElementById("sheet");
  sh.classList.add("on"); document.getElementById("scrim").classList.add("on");
  document.body.style.overflow = "hidden";
  document.getElementById("sheetBody").scrollTop = 0;
}
function closeSheet(){
  document.getElementById("sheet").classList.remove("on");
  document.getElementById("scrim").classList.remove("on");
  document.body.style.overflow = "";
}
let toastT; function toast(msg){
  const el = document.getElementById("toast"); el.textContent = msg; el.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 2200);
}

/* ── 스크롤 지키기 — 선택·다음 동작에서 맨 위로 튀지 않게 ── */
function topbarBottom(){ const el = document.querySelector(".topbar"); return el ? el.getBoundingClientRect().bottom : 0; }
function restoreScroll(y){ if(Math.abs(window.scrollY - y) > 1) window.scrollTo({top: Math.max(0, y)}); }
function renderKeepingScroll(renderFn){ const y = window.scrollY; renderFn(); restoreScroll(y); }
function alignCardTop(prevTop){
  const card = document.querySelector(".qcard") || document.querySelector(".qdone");
  if(!card) return;
  const target = Math.max(prevTop == null ? 0 : prevTop, topbarBottom() + 10);
  const now = card.getBoundingClientRect().top;
  if(Math.abs(now - target) > 1) window.scrollTo({top: Math.max(0, window.scrollY + (now - target))});
}
function revealQuizAnswer(){
  const card = document.querySelector(".qcard");
  const foot = card && card.querySelector(".qfoot");
  if(!card || !foot) return;
  const gap = foot.getBoundingClientRect().bottom - (window.innerHeight - 18);
  if(gap <= 0) return;
  /* 해설·다음 문제가 화면 아래로 넘칠 때만, 문제 머리는 헤더 아래에 남기는 만큼만 올린다 */
  const keepCardTop = Math.max(0, card.getBoundingClientRect().top - (topbarBottom() + 8));
  const by = Math.min(gap, keepCardTop);
  if(by > 0) window.scrollBy({top: by, behavior: "smooth"});
}

/* ══════════ 오늘 ══════════ */
function renderToday(){
  const due = dueList(), st = streak(), pg = totalProgress();
  const R = 34, C = 2 * Math.PI * R, off = C - (pg/100) * C;
  const nextLesson = LESSONS.find(l => !(S.lessons[l.id] && S.lessons[l.id].done)) || LESSONS[LESSONS.length-1];
  const nextFormula = F.find(f => !S.visited[f.id]) || F[0];
  const dueNames = due.slice(0,3).map(k => { const r = reviewCard(k); return r ? r.q : ""; }).filter(Boolean);

  view.innerHTML = `
    <section class="card hero2">
      <div class="hero-top">
        <div class="ring ring-sm">
          <svg width="84" height="84" viewBox="0 0 84 84">
            <defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2C8468"/><stop offset="1" stop-color="#1F6E58"/></linearGradient></defs>
            <circle class="ring-track" cx="42" cy="42" r="${R}" fill="none" stroke-width="7"/>
            <circle class="ring-bar" cx="42" cy="42" r="${R}" fill="none" stroke="url(#g1)" stroke-width="7" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
          </svg>
          <div class="ring-center"><span class="ring-num">${pg}<small>%</small></span><span class="ring-cap">체화 진도</span></div>
        </div>
        <div class="hero-body">
          <p class="hero-title">30처방 마스터</p>
          <p class="hero-sub">처방 ${formulasSeen()}/30 · 강의 ${lessonsDone()}/${LESSONS.length} · 필기 ${memoCount()}개</p>
          <div class="tagline">${I.pulse} 연속 ${st}일 · 오늘 복습 ${due.length}개</div>
        </div>
      </div>
      <div class="hero-stats">
        <div class="stat"><span class="v">${F.length}</span><span class="l">30처방 전수</span></div>
        <div class="stat"><span class="v">${Object.keys(S.review).length}</span><span class="l">복습 등록</span></div>
        <div class="stat"><span class="v">${Object.keys(S.quiz).length ? Math.round(QUIZ.filter(q=>S.quiz[q.id]&&S.quiz[q.id].ok).length / Object.keys(S.quiz).length * 100) : 0}%</span><span class="l">퀴즈 정답률</span></div>
      </div>
    </section>

    ${due.length ? `<button class="review-card" type="button" data-act="rev">
        <div class="review-top"><span class="review-tag">${I.today} 오늘의 복습</span><span class="badge badge-dot">${due.length}</span></div>
        <p class="review-num">${due.length}개, 지금 3분이면 끝나요</p>
        <p class="review-sub">${esc(dueNames.join(" · "))}${due.length>3 ? " 외 " + (due.length-3) + "개" : ""}</p>
        <div class="stage-note"><span>1일</span><span>3일</span><span>7일</span><span>21일</span><span>45일</span></div>
      </button>`
      : `<div class="due-empty" style="margin-top:12px">
          <div>${I.check}</div>
          <p><b>오늘 복습은 비어 있어요.</b><br>${esc(nextDueText())}<br>처방·본초에서 <b>어렵다</b>, 카드에서 <b>헷갈려요</b>를 누르면 1·3·7·21일 뒤 다시 만나요.</p>
        </div>`}

    <button class="continue" type="button" data-act="lesson" data-id="${nextLesson.id}">
      <span class="continue-ico">${I.book}</span>
      <span class="continue-t"><span class="continue-k">${lessonsDone()===0?"먼저 읽을 강의":"이어서 볼 강의"} · ${esc(nextLesson.no)}</span><span class="continue-n">${esc(nextLesson.title)}</span></span>
      ${I.chev}
    </button>
    <button class="continue" type="button" data-act="formula" data-id="${nextFormula.id}">
      <span class="continue-ico">${I.jar}</span>
      <span class="continue-t"><span class="continue-k">${formulasSeen()===0?"첫 처방 노트":"이어서 볼 처방"}</span><span class="continue-n">${esc(nextFormula.name)} — ${esc(nextFormula.sub)}</span></span>
      ${I.chev}
    </button>

    <div class="list-head"><h3>5축 지도</h3><span>축별 진도</span></div>
    <div class="axis-grid">
      ${AXES.map(a => {
        const list = FORMULAS_BY_AXIS[a.id], seen = list.filter(f => S.visited[f.id]).length;
        return `<button class="axis-tile" type="button" data-act="axis" data-id="${a.id}">
          <span class="ax">${esc(a.label)} <i>${esc(a.hanja)}</i></span>
          <span class="av">${seen}/${list.length}${a.id==="form"?"":""}</span>
          <span class="as">${esc(a.short)}</span>
          <span class="mini-bar"><i style="width:${Math.round(seen/list.length*100)}%"></i></span>
        </button>`;
      }).join("")}
    </div>

    <div class="list-head"><h3>이 앱에 담긴 것</h3><span>10가지 학습 장치</span></div>
    <button class="row" type="button" data-act="features">
      <span class="row-main">
        <span class="row-top"><span class="row-name">학습 설계 한눈에 보기</span></span>
        <span class="row-sub">복습 큐 · 5축 강의 · 감별 매트릭스 · 30처방 노트 · 본초 약징 · 안전 필터 · 문진 역추적 · 재진 시뮬 · 플래시카드 · 케이스 퀴즈</span>
      </span>${I.chev}
    </button>
    <div class="list-head"><h3>참고 사이트</h3><span>${REFS.length}곳</span></div>
    ${REFS.map(r => `<a class="row" href="${esc(r.url)}" target="_blank" rel="noopener">
      <span class="row-main">
        <span class="row-top"><span class="row-name">${esc(r.name)}</span></span>
        <span class="row-sub">${esc(r.desc)}</span>
      </span>${I.chev}</a>`).join("")}
    <p class="hint" style="margin:12px 4px 0">《30처방으로 보는 한방병리》(이종대) 30처방을 기준으로 만든 개인 학습 노트입니다. 진료 판단을 대신하지 않습니다.</p>
  `;
}

/* ══════════ 학습 ══════════ */
function renderStudy(){
  view.innerHTML = `
    <div class="list-head" style="padding-top:6px"><h3>5축 심화 강의</h3><span>${lessonsDone()}/${LESSONS.length} 완료</span></div>
    ${LESSONS.map(l => {
      const rec = S.lessons[l.id] || {};
      const ax = l.axis ? AXIS_BY_ID[l.axis] : null;
      return `<button class="row" type="button" data-act="lesson" data-id="${l.id}">
        <span class="row-main">
          <span class="row-top">
            <span class="row-name">${esc(l.no)} · ${esc(l.title)}</span>
            ${rec.done ? `<span class="badge badge-100">${I.check} 완료</span>` : ""}
          </span>
          <span class="row-sub">${esc(l.sub)}</span>
          <span class="row-meta">${ax?axisBadge(l.axis):pill("개론","badge-axis")}<span class="hint">약 ${l.min}분</span>${rec.note?"<span class=\"badge badge-out\">메모</span>":""}</span>
        </span>${I.chev}</button>`;
    }).join("")}

    <div class="list-head"><h3>유튜브 강의 커리큘럼 · @acupunctureclass</h3><span>${CUR_DONE()}/${CUR_TOTAL()} 완료</span></div>
    <div class="cur-intro">
      <p>기초이론 → 본초 → 방제 → 질환별 → OTC·양약 → 윤리 6트랙 ${CUR_TOTAL()}스텝. 각 스텝마다 앱 정리 메모와 확인한 영상 링크가 함께 있습니다.</p>
      <a class="btn-link" href="${YT_CH}" target="_blank" rel="noopener">채널 열기 ${I.arrow}</a>
    </div>
    ${CURRICULUM.map(tr => `
      <div class="cur-track"><span class="tno">트랙 ${tr.no}</span><b>${esc(tr.title)}</b><i>${esc(tr.sub)}</i></div>
      ${tr.steps.map(st => {
        const done = S.cur[st.id] && S.cur[st.id].done;
        const n = (st.links||[]).length + (st.cards||[]).length;
        return `<button class="row" type="button" data-act="cur" data-id="${st.id}">
          <span class="row-main">
            <span class="row-top"><span class="row-name">${esc(st.title)}</span>${done?`<span class="badge badge-100">${I.check} 완료</span>`:""}</span>
            <span class="row-sub">${esc(st.memo.slice(0,52))}…</span>
            <span class="row-meta">${pill(n+"개 링크","badge-axis")}${st.note?pill("정리 노트","badge-otc"):""}${done?pill("완료","badge-out"):""}</span>
          </span>${I.chev}</button>`;
      }).join("")}
    `).join("")}

    <div class="list-head"><h3>처방 1:1 감별 매트릭스</h3><span>${PAIRS.length}쌍</span></div>
    ${PAIRS.map(p => {
      const an = pairName(p.a), bn = pairName(p.b);
      return `<button class="row" type="button" data-act="pair" data-id="${p.id}">
        <span class="row-main">
          <span class="row-top"><span class="row-name">${esc(an)} vs ${esc(bn)}</span></span>
          <span class="row-sub">${esc(p.one)}</span>
        </span>${I.chev}</button>`;
    }).join("")}
    <div class="list-head"><h3>축별 처방 바로가기</h3><span>30처방</span></div>
    ${AXES.map(a => `<button class="row" type="button" data-act="axis" data-id="${a.id}">
      <span class="row-main"><span class="row-top"><span class="row-name">${esc(a.label)} 축</span>${pill(FORMULAS_BY_AXIS[a.id].length+"처방","badge-axis")}</span>
      <span class="row-sub">${esc(a.def)}</span></span>${I.chev}</button>`).join("")}
  `;
}
function CUR_TOTAL(){ return CURRICULUM.reduce((n,t)=>n+t.steps.length,0); }
function CUR_DONE(){ return CURRICULUM.reduce((n,t)=>n+t.steps.filter(st=>S.cur[st.id]&&S.cur[st.id].done).length,0); }
function curStep(id){
  for(const t of CURRICULUM){ const st = t.steps.find(x=>x.id===id); if(st) return {track:t, step:st}; }
  return null;
}
function openCur(id){
  const hit = curStep(id); if(!hit) return;
  const {track, step} = hit, rec = S.cur[id] || {};
  const note = step.note && CUR_NOTES[step.note];
  const body = `
    <div class="f-hero">
      <div><span class="nm">${esc(step.title)}</span></div>
      <p class="sb">트랙 ${track.no} · ${esc(track.title)} — ${esc(track.sub)}</p>
      <div class="f-tags">${rec.done?pill("완료","badge-100"):""}${step.links?pill((step.links||[]).length+"개 링크","badge-axis"):""}${step.cards?pill((step.cards||[]).length+"개 처방","badge-axis"):""}</div>
    </div>
    <div class="f-sec"><h4><span class="n">1</span>핵심 요약</h4><p>${esc(step.memo)}</p></div>
    ${step.cards && step.cards.length ? `<div class="f-sec"><h4><span class="n">2</span>처방 카드</h4>
      ${step.cards.map(c => `<div class="cur-card">
        <div class="cc-top"><b>${esc(c.n)}</b>${c.u?`<a href="${c.u}" target="_blank" rel="noopener">영상${c.v?` · ${esc(c.v)}`:""} ${I.arrow}</a>`:""}</div>
        <p>${esc(c.d)}</p></div>`).join("")}
    </div>` : ""}
    ${step.links && step.links.length ? `<div class="f-sec"><h4><span class="n">${step.cards?3:2}</span>영상 · 노트 열기</h4>
      ${step.links.map(l => `<a class="cur-link" href="${l.u}" target="_blank" rel="noopener"><span>${esc(l.t)}${l.d?` <span class="hint">· ${esc(l.d)}</span>`:""}</span>${I.arrow}</a>`).join("")}
    </div>` : ""}
    ${note ? `<div class="f-sec"><h4><span class="n">${(step.cards?4:3)}</span>${esc(note.title)}</h4><div class="cur-note-body">${note.body}</div></div>` : ""}
    <p class="hint" style="margin-top:10px">영상 링크는 @acupunctureclass 채널의 실제 주소이며, 메모는 앱에서 정리한 학습 요약입니다.</p>
  `;
  openSheet(step.title, body, `<button class="btn ${rec.done?"btn-soft":"btn-primary"}" type="button" data-act="curdone" data-id="${id}">${rec.done?I.check+" 완료 표시됨":I.check+" 이 스텝 완료"}</button>`);
}
function pairName(x){ return typeof x === "string" ? (FB[x]?FB[x].name:x) : x.name; }

/* ══════════ 처방 ══════════ */
function matchFormula(f, q){
  if(!q) return true;
  const hay = norm([f.name, f.hanja, f.sub, f.path, f.signs.join(" "), f.herbs.map(h=>h[0]).join(" "), f.ask.join(" "), f.differ, f.caution, memoOf(f.id)].join(" "));
  return hay.includes(norm(q));
}
function worst(f){
  let out = null;
  S.safety.forEach(c => { const v = f.safety && f.safety[c]; if(v === "금기") out = "금기"; else if(v === "주의" && out !== "금기") out = "주의"; });
  return out;
}
function formulaList(){
  return F.filter(f => (ui.axis === "all" || f.axis === ui.axis)
    && (!ui.only100 || f.m100)
    && (!ui.memoOnly || memoOf(f.id).trim())
    && matchFormula(f, ui.q)
    && (!ui.hideBad || worst(f) !== "금기"));
}
function formulaListHtml(){
  const list = formulaList();
  return `<div class="list-head"><h3>${ui.axis==="all"?"30처방 전수":AXIS_BY_ID[ui.axis].label+" 축 "+FORMULAS_BY_AXIS[ui.axis].length+"처방"}</h3><span>${list.length}개</span></div>
    ${list.length ? list.map(f => {
      const w = worst(f), memo = memoOf(f.id).trim();
      return `<button class="row" type="button" data-act="formula" data-id="${f.id}">
        <span class="row-main">
          <span class="row-top"><span class="row-name">${esc(f.name)}</span><span class="row-han">${esc(f.hanja)}</span>${w?pill(w, w==="금기"?"badge-danger":"badge-warn"):""}</span>
          <span class="row-sub">${esc(f.signs[0])} · ${esc(f.signs[1]||"")}</span>
          <span class="row-meta">${axisBadge(f.axis)}${f100(f)}${memo?`<span class="badge badge-out">${I.note} 필기</span>`:""}${starOn(f.id)?`<span class="badge badge-out">${I.star} 저장</span>`:""}</span>
        </span>${I.chev}</button>`;
    }).join("") : `<div class="empty">${I.search}<div>조건에 맞는 처방이 없어요</div></div>`}`;
}
function renderFormulaList(){
  const el = document.getElementById("flist");
  if(el) el.innerHTML = formulaListHtml(); else renderFormulas();
}
function renderFormulas(){
  const badCount = S.safety.length ? F.filter(f => worst(f) === "금기").length : 0;
  view.innerHTML = `
    <div class="subbar">
      <div class="search-wrap">
        ${I.search}
        <input class="search" id="q" type="search" inputmode="search" placeholder="처방·약재·증상·내 필기 검색" value="${esc(ui.q)}" autocomplete="off">
        <button class="search-clear" id="qclear" type="button" data-act="clearq" style="${ui.q?"":"display:none"}">${I.x}</button>
      </div>
      <div class="chips">
        <button class="chip ${ui.axis==="all"&&!ui.only100&&!ui.memoOnly?"is-active":""}" type="button" data-act="axisf" data-id="all">전체 ${F.length}</button>
        ${AXES.map(a => `<button class="chip ${ui.axis===a.id?"is-active":""}" type="button" data-act="axisf" data-id="${a.id}">${esc(a.label)} ${FORMULAS_BY_AXIS[a.id].length}</button>`).join("")}
        <button class="chip ${ui.only100?"is-active":""}" type="button" data-act="only100">백처방만</button>
        <button class="chip ${ui.memoOnly?"is-active":""}" type="button" data-act="memoonly">내 필기</button>
      </div>
    </div>

    <button class="safe-toggle" type="button" data-act="safety">
      ${I.shield}<span>${S.safety.length ? S.safety.map(c=>COND[c]).join(" · ") : "양약·기저질환 안전 필터"}</span>
      ${badCount ? `<span class="cnt">금기 ${badCount}</span>` : `<span class="hint" style="margin-left:auto">${S.safety.length?"켜짐":"8가지"}</span>`}
    </button>

    <div id="flist">${formulaListHtml()}</div>
  `;
}

/* ══════════ 본초 ══════════ */
function herbList(){
  const q = ui.hq;
  return HERBS.filter(h => (ui.hcat==="all" || h.cat===ui.hcat) &&
    (!q || norm([h.name,h.hanja,h.jing,h.effect,h.meridian,h.cat].join(" ")).includes(norm(q))));
}
function herbListHtml(){
  const list = herbList();
  return `<div class="list-head"><h3>본초 약징 사전</h3><span>${list.length}종</span></div>
    ${list.map(h => {
      const n = herbFormulas(h.name).length;
      return `<button class="row" type="button" data-act="herb" data-id="${esc(h.name)}">
        <span class="row-main">
          <span class="row-top"><span class="row-name">${esc(h.name)}</span><span class="row-han">${esc(h.hanja)}</span>${pill(h.cat,"badge-axis")}${n?pill(n+"처방","badge-100"):""}</span>
          <span class="row-sub">${esc(h.jing)}</span>
          <span class="row-meta"><span class="hint">${esc(h.nature)} · ${esc(h.flavor)} · ${esc(h.meridian)}</span></span>
        </span>${I.chev}</button>`;
    }).join("") || `<div class="empty">${I.leaf}<div>찾는 본초가 없어요</div></div>`}`;
}
function renderHerbList(){
  const el = document.getElementById("hlist");
  if(el) el.innerHTML = herbListHtml(); else renderHerbs();
}
function renderHerbs(){
  const q = ui.hq;
  view.innerHTML = `
    <div class="subbar">
      <div class="search-wrap">
        ${I.search}
        <input class="search" id="hq" type="search" inputmode="search" placeholder="본초·약징 검색 (예: 자한, 담, 습)" value="${esc(q)}" autocomplete="off">
        <button class="search-clear" id="hqclear" type="button" data-act="clearhq" style="${q?"":"display:none"}">${I.x}</button>
      </div>
      <div class="chips">
        <button class="chip ${ui.hcat==="all"?"is-active":""}" type="button" data-act="hcat" data-id="all">전체 ${HERBS.length}</button>
        ${["보기","보혈","활혈","이수","화담","이기","청열","해표","온리","기타"].map(c =>
          `<button class="chip ${ui.hcat===c?"is-active":""}" type="button" data-act="hcat" data-id="${c}">${c}</button>`).join("")}
      </div>
    </div>
    <div id="hlist">${herbListHtml()}</div>
  `;
}

/* ══════════ 훈련 ══════════ */
function renderTrain(){
  if(ui.train === "menu"){
    const wrong = wrongIds().length, due = dueList().length;
    const weakCards = Object.keys(S.cards).filter(k => S.cards[k] && !S.cards[k].ok).length;
    view.innerHTML = `
      <div class="list-head" style="padding-top:6px"><h3>체화 훈련</h3><span>읽은 것을 꺼내 쓰는 연습</span></div>
      <div class="train-grid">
        <button class="train-card" type="button" data-act="tmode" data-id="sx">
          <span class="ti">${I.talk}</span><b>문진 역추적</b>
          <span>증상을 고르면 축과 후보 처방으로 좁혀져요</span>
        </button>
        <button class="train-card" type="button" data-act="tmode" data-id="reaction">
          <span class="ti">${I.pulse}</span><b>재진 반응</b>
          <span>복용 후 반응을 보고 계속·조정·중단을 판단</span>
        </button>
        <button class="train-card" type="button" data-act="tmode" data-id="card">
          <span class="ti">${I.cards}</span><b>플래시카드</b>
          <span>약재·구성·증상 세트를 뒤집어 외우기</span>
          ${weakCards?`<span class="n">헷갈림 ${weakCards}</span>`:""}
        </button>
        <button class="train-card" type="button" data-act="tmode" data-id="quiz">
          <span class="ti">${I.clip}</span><b>케이스 퀴즈</b>
          <span>병리 축 → 처방 → 기간 → 금기 4단계</span>
          <span class="n">${QUIZ.length}문항</span>
        </button>
        <button class="train-card train-wide" type="button" data-act="tmode" data-id="wrong">
          <span class="ti">${I.warn}</span>
          <span class="tw"><b>오답 노트</b><span>${wrong ? `틀린 ${wrong}문항 — 해설을 다시 보고 복습 큐에 넣어요` : "아직 틀린 문제가 없어요"}</span></span>
          ${wrong?`<span class="badge badge-danger">${wrong}</span>`:I.chev}
        </button>
        <button class="train-card train-wide" type="button" data-act="rev">
          <span class="ti">${I.today}</span>
          <span class="tw"><b>오늘의 복습</b><span>${due ? `${due}개 대기 — 1·3·7·21일 주기` : "대기 중인 복습이 없어요"}</span></span>
          ${due?`<span class="badge badge-dot">${due}</span>`:I.chev}
        </button>
      </div>
    `;
    return;
  }
  if(ui.train === "sx") return renderSX();
  if(ui.train === "reaction") return renderReaction();
  if(ui.train === "card") return renderCards();
  if(ui.train === "quiz") return renderQuiz();
  if(ui.train === "wrong") return renderWrong();
}
function trainBack(){
  ui.train = "menu"; ui.sx = new Set(); ui.rPicked = null; ui.deck = null; ui.qQueue = null; ui.qShow = null;
  renderTrain(); window.scrollTo({top:0});
}

function renderSX(){
  const sel = SYMPTOMS.filter(s => ui.sx.has(s.id));
  const axes = {}; sel.forEach(s => axes[s.axis] = (axes[s.axis]||0)+1);
  const scores = {}; const hit = {};
  sel.forEach(s => Object.entries(s.w).forEach(([fid,w]) => { scores[fid] = (scores[fid]||0)+w; if(!hit[fid]) hit[fid]=[]; hit[fid].push(s.t); }));
  const cands = Object.entries(scores).sort((a,b)=>b[1]-a[1]).slice(0,3);
  const maxAxis = Math.max(1, ...Object.values(axes));
  view.innerHTML = `
    <div class="list-head" style="padding-top:6px"><h3>문진 역추적</h3><span>${ui.sx.size}개 선택</span></div>
    <p class="hint" style="margin:0 4px 4px">환자가 말하는 증상을 2~5개 고르세요. 축과 후보 처방이 함께 좁혀집니다.</p>
    <div class="seg seg-sm"><button type="button" data-act="sxreset">선택 비우기</button><button type="button" data-act="back">훈련 목록</button></div>
    ${AXES.map(a => {
      const ss = SYMPTOMS.filter(s => s.axis === a.id);
      return `<div class="sym-group"><div class="gh">${esc(a.label)} <span style="font-weight:500">· ${esc(a.q)}</span></div>
        <div class="sym-chips">${ss.map(s => `<button class="sym ${ui.sx.has(s.id)?"on":""}" type="button" data-act="syt" data-id="${s.id}">${esc(s.t)}</button>`).join("")}</div></div>`;
    }).join("")}
    ${sel.length ? `<div class="sx-result">
      <div class="list-head" style="padding-top:16px"><h3>축 점수</h3><span>증상이 가리키는 축</span></div>
      ${AXES.filter(a=>axes[a.id]).sort((x,y)=>(axes[y.id]||0)-(axes[x.id]||0)).map(a =>
        `<div class="score-row"><span class="sl">${scrubLabel(a.label)}</span><span class="score-bar"><i style="width:${Math.round((axes[a.id]||0)/maxAxis*100)}%"></i></span><span class="sv">${axes[a.id]}</span></div>`).join("")}
      <div class="list-head" style="padding-top:16px"><h3>후보 처방</h3><span>가중치 순</span></div>
      ${cands.map(([fid,w]) => { const f = FB[fid]; if(!f) return ""; return `<button class="cand" type="button" data-act="formula" data-id="${fid}">
        <span class="ct"><span class="row-name">${esc(f.name)}</span>${axisBadge(f.axis)}<span class="badge badge-100">일치 ${hit[fid].length}</span></span>
        <p class="why"><b>${esc(f.axis==="form"?"형체":AXIS_BY_ID[f.axis].label)} 축</b> · ${esc(f.signs[0])}<br>맞은 증상 — ${esc(hit[fid].slice(0,3).join(" · "))}</p>
      </button>`; }).join("")}
      <p class="hint" style="margin-top:10px">후보는 '좁히기'용입니다. 마지막은 감별(문진 4단계)과 금기로 결정하세요.</p>
    </div>` : ""}
  `;
}
function scrubLabel(s){ return s.length > 3 ? s.slice(0,2)+"…" : s; }

function renderReaction(){
  const r = REACTIONS[ui.rIdx % REACTIONS.length];
  const f = FB[r.fid];
  const picked = ui.rPicked;
  const label = { keep:"계속", adjust:"감량·가감", stop:"중단·전환" };
  const ok = picked === r.answer;
  view.innerHTML = `
    <div class="list-head" style="padding-top:6px"><h3>재진 반응 시뮬레이션</h3><span>${ui.rIdx+1} / ${REACTIONS.length}</span></div>
    <div class="step-dots">${REACTIONS.map((x,i)=>`<i class="${i<=ui.rIdx?"on":""}"></i>`).join("")}</div>
    <div class="stem" style="margin-top:12px"><b>${esc(f.name)}</b> 복용 ${esc(r.day)}째 — ${esc(r.report)}</div>
    <p class="hint" style="margin:0 4px 10px">어떻게 판단하시겠어요?</p>
    ${["keep","adjust","stop"].map(k => {
      let cls = "opt"; let mark = "";
      if(picked){ if(k === r.answer) cls += " is-correct"; else if(k === picked) cls += " is-wrong"; }
      return `<button class="${cls}" type="button" data-act="react" data-id="${k}" ${picked?"disabled":""} style="margin-bottom:8px">
        <span class="opt-key">${String.fromCharCode(65+["keep","adjust","stop"].indexOf(k))}</span>
        <span class="opt-txt">${label[k]}</span><span class="opt-mark">${k===r.answer?I.check:I.x}</span></button>`;
    }).join("")}
    ${picked ? `<div class="explain"><div class="explain-head">${ok?I.check:I.warn} ${ok?"정답":"다시 볼 지점"} · 왜 그런가</div><p>${esc(r.why)}</p></div>
      <div style="display:flex;gap:8px;margin-top:12px">
        <button class="btn btn-ghost" type="button" data-act="back" style="flex:1">목록</button>
        <button class="btn btn-primary" type="button" data-act="rnext" style="flex:1">다음 상황 ${I.arrow}</button>
      </div>` : ""}
  `;
}
function renderCards(){
  if(!ui.deck) ui.deck = CARDS.slice();
  if(ui.dIdx >= ui.deck.length){ ui.dIdx = 0; }
  const c = ui.deck[ui.dIdx];
  view.innerHTML = `
    <div class="list-head" style="padding-top:6px"><h3>플래시카드</h3><span>${ui.dIdx+1} / ${ui.deck.length} · ${esc(c.tag)}</span></div>
    <button class="flash" type="button" data-act="flip" style="display:block;width:100%;border:0;background:none;padding:0;text-align:left">
      <span class="flash-in">
        <span class="flash-k">${esc(c.tag)}</span>
        <span class="flash-q">${esc(c.front)}</span>
        ${ui.flipped ? `<span class="flash-a">${esc(c.back)}</span>` : `<span class="flash-hint">눌러서 답 보기</span>`}
      </span>
    </button>
    ${ui.flipped ? `<div class="flash-foot">
      <button class="btn btn-ghost" type="button" data-act="card" data-id="no">${I.x} 헷갈려요</button>
      <button class="btn btn-primary" type="button" data-act="card" data-id="yes">${I.check} 알아요</button>
    </div>` : `<div class="flash-foot"><button class="btn btn-soft btn-block" type="button" data-act="flip">답 보기</button></div>`}
    <div style="display:flex;gap:8px;margin-top:10px">
      <button class="btn btn-ghost" type="button" data-act="back" style="flex:1">목록</button>
      <button class="btn btn-ghost" type="button" data-act="shuffle" style="flex:1">섞기</button>
    </div>
    <p class="hint" style="margin-top:12px">'헷갈려요'는 복습 큐에 넣어 1·3·7·21일 뒤 다시 만나게 해요.</p>
  `;
}
function quizQueue(){
  if(ui.qQueue) return ui.qQueue;
  if(ui.qFilter === "wrong") ui.qQueue = QUIZ.filter(q => S.quiz[q.id] && !S.quiz[q.id].ok);
  else if(ui.qFilter.startsWith("c:")) ui.qQueue = QUIZ.filter(q => q.caseId === ui.qFilter.slice(2));
  else ui.qQueue = QUIZ.slice();
  return ui.qQueue;
}
function renderQuiz(){
  const queue = quizQueue();
  if(!queue.length){
    view.innerHTML = `<div class="card qdone" style="margin-top:14px"><div>${I.check}</div><h3>해당 문제가 없어요</h3><p>오답이 없거나 조건에 맞는 문제가 없습니다.</p>
      <button class="btn btn-primary btn-block" type="button" data-act="qrestart">전체 문제 보기</button></div>`;
    return;
  }
  if(ui.qPos >= queue.length){
    const done = queue.filter(q => S.quiz[q.id]).length;
    const ok = queue.filter(q => S.quiz[q.id] && S.quiz[q.id].ok).length;
    view.innerHTML = `<div class="card qdone" style="margin-top:14px">
      <div>${I.check}</div><h3>${queue.length}문항 끝</h3>
      <p>정답 ${ok} / ${done}${done?` · ${Math.round(ok/done*100)}%`:""}</p>
      <div style="display:flex;gap:8px">
        <button class="btn btn-soft" type="button" data-act="qrestart" style="flex:1">처음부터</button>
        <button class="btn btn-primary" type="button" data-act="qwrong" style="flex:1" ${wrongIds().length?"":"disabled"}>오답 다시 풀기</button>
      </div>
      <button class="btn btn-ghost btn-block" type="button" data-act="back" style="margin-top:8px">훈련 목록</button>
    </div>`;
    return;
  }
  const q = queue[ui.qPos];
  const cs = q.caseId ? CASES.find(c => c.id === q.caseId) : null;
  const picked = ui.qPicked;
  const isLast = ui.qPos >= queue.length - 1;
  const answered = picked != null;
  view.innerHTML = `
    <div class="list-head" style="padding-top:6px"><h3>${cs?`케이스 ${cs.no}`:"문제"}</h3><span>${ui.qPos+1} / ${queue.length}</span></div>
    ${cs ? `<div class="stem" style="margin-top:12px"><b>${esc(cs.title)}</b><br>${esc(cs.stem)}</div>
      <div class="step-dots">${[1,2,3,4].map(n=>`<i class="${n<=(q.step||0)?"on":""}"></i>`).join("")}</div>
` : ""}
    <section class="card qcard">
      <div class="qhead"><span class="pill">${esc(q.cat || q.stepLabel || "문제")}</span><span class="qidx">${cs?"케이스 "+cs.no:"단독"}</span></div>
      <p class="qtext">${esc(q.q)}</p>
      <div class="opts${answered?" locked":""}">
        ${q.opts.map((o,i) => {
          let cls = "opt";
          if(answered){ if(i === q.ans) cls += " is-correct"; else if(i === picked) cls += " is-wrong"; }
          return `<button class="${cls}" type="button" data-act="qopt" data-id="${i}" ${answered?"disabled":""}>
            <span class="opt-key">${String.fromCharCode(65+i)}</span><span class="opt-txt">${esc(o)}</span>
            <span class="opt-mark">${i===q.ans?I.check:I.x}</span></button>`;
        }).join("")}
      </div>
      ${answered ? quizAnswerHtml(q, picked, isLast) : ""}
    </section>
    <button class="btn btn-ghost btn-block" type="button" data-act="back" style="margin-top:10px">훈련 목록</button>
  `;
}
function quizAnswerHtml(q, picked, isLast){
  const ok = picked === q.ans;
  return `<div class="explain"><div class="explain-head">${ok?I.check:I.warn} ${ok?"정답":"오답"} · 해설</div>
      <p>${esc(q.why)}</p>
      ${q.ref && FB[q.ref] ? `<button class="btn-link" type="button" data-act="formula" data-id="${q.ref}">${esc(FB[q.ref].name)} 노트 열기 ${I.arrow}</button>` : ""}
    </div>
    <div class="qfoot"><button class="btn btn-primary" type="button" data-act="qnext">${isLast?"결과 보기":"다음 문제"} ${I.arrow}</button></div>`;
}
/* 답을 고르면 화면을 다시 그리지 않고 그 자리에서 채점·해설만 붙인다 (스크롤 유지) */
function applyQuizAnswer(q, picked, isLast){
  const card = document.querySelector(".qcard");
  if(!card){ renderKeepingScroll(renderQuiz); return; }
  const y = window.scrollY;
  const opts = card.querySelector(".opts");
  if(opts){
    opts.classList.add("locked");
    Array.prototype.forEach.call(opts.querySelectorAll(".opt"), (b, i) => {
      b.disabled = true;
      if(i === q.ans) b.classList.add("is-correct");
      else if(i === picked) b.classList.add("is-wrong");
    });
  }
  const tpl = document.createElement("div");
  tpl.innerHTML = quizAnswerHtml(q, picked, isLast);
  while(tpl.firstChild) card.appendChild(tpl.firstChild);
  restoreScroll(y);
  revealQuizAnswer();
}
function renderWrong(){
  const ids = wrongIds(); const qs = QUIZ.filter(q => ids.includes(q.id));
  view.innerHTML = `<div class="list-head" style="padding-top:6px"><h3>오답 노트</h3><span>${qs.length}문항</span></div>
    ${qs.length ? qs.map(q => `<div class="card" style="padding:13px 14px;margin-bottom:9px">
      <div class="row-top">${pill(q.cat||q.stepLabel,"badge-danger")}${q.caseId?pill("케이스 "+(CASES.find(c=>c.id===q.caseId)||{}).no,"badge-axis"):""}</div>
      <p style="margin:7px 0 0;font-size:13.5px;font-weight:650;line-height:1.5">${esc(q.q)}</p>
      <p class="hint" style="margin-top:6px"><b>정답</b> ${esc(q.opts[q.ans])}</p>
      <p class="hint" style="margin-top:4px">${esc(q.why)}</p>
      <div style="display:flex;gap:7px;margin-top:9px">
        <button class="btn btn-ghost" type="button" data-act="retry" data-id="${q.id}" style="flex:1;min-height:38px;font-size:12.5px">다시 풀기</button>
        <button class="btn btn-soft" type="button" data-act="addrev" data-id="q:${q.id}" style="flex:1;min-height:38px;font-size:12.5px">복습 큐에 넣기</button>
      </div></div>`).join("")
    : `<div class="empty">${I.check}<div>틀린 문제가 없어요</div></div>`}
    <button class="btn btn-ghost btn-block" type="button" data-act="back" style="margin-top:8px">훈련 목록</button>`;
}

/* ══════════ 복습 화면 ══════════ */
function renderReview(){
  const due = dueList();
  if(!due.length){
    view.innerHTML = `<div class="list-head" style="padding-top:6px"><h3>오늘의 복습</h3><span>0개</span></div>
      <div class="due-empty">${I.check}<p><b>복습할 것이 없어요.</b><br>${esc(nextDueText())}</p></div>
      <button class="btn btn-ghost btn-block" type="button" data-act="revback" style="margin-top:12px">오늘로 돌아가기</button>`;
    return;
  }
  const key = due[0]; const r = reviewCard(key);
  if(!r){ delete S.review[key]; save(); return renderReview(); }
  view.innerHTML = `
    <div class="list-head" style="padding-top:6px"><h3>오늘의 복습</h3><span>남은 ${due.length}개</span></div>
    <div class="rev-card">
      <span class="rev-kind">${esc(r.kind)} · ${(S.review[key].stage||0)+1}단계</span>
      <p class="rev-q">${esc(r.q)}</p>
      ${ui.revShown ? `<p class="rev-a">${r.a}</p>` : `<p class="hint" style="margin-top:12px">먼저 머릿속으로 답해 보세요 — 축, 표지, 구성 약재.</p>`}
    </div>
    ${ui.revShown ? `<div class="flash-foot">
      <button class="btn btn-ghost" type="button" data-act="revno">${I.x} 헷갈려요</button>
      <button class="btn btn-primary" type="button" data-act="revyes">${I.check} 기억났어요</button>
    </div>` : `<button class="btn btn-primary btn-block" type="button" data-act="revshow" style="margin-top:12px">답 보기</button>`}
    <div class="stage-note"><span class="${(S.review[key].stage||0)===0?"on":""}">1일</span><span class="${(S.review[key].stage||0)===1?"on":""}">3일</span><span class="${(S.review[key].stage||0)===2?"on":""}">7일</span><span class="${(S.review[key].stage||0)===3?"on":""}">21일</span><span class="${(S.review[key].stage||0)>=4?"on":""}">45일</span></div>
    <button class="btn btn-ghost btn-block" type="button" data-act="revback" style="margin-top:12px">나중에 하기</button>
  `;
}

/* ══════════ 시트: 강의 ══════════ */
function openLesson(id){
  const l = LESSONS.find(x => x.id === id); if(!l) return;
  S.visited["lesson:"+id] = today(); save();
  const rec = S.lessons[id] || {};
  const body = `
    <div class="l-hero">
      <div class="l-kicker">${l.axis?axisBadge(l.axis):pill("개론","badge-axis")}${pill("약 "+l.min+"분","badge-out")}</div>
      <h2 class="l-title">${esc(l.no)} · ${esc(l.title)}</h2>
      <p class="l-lead">${esc(l.lead)}</p>
    </div>
    ${l.blocks.map(b => blockHtml(b)).join("")}
    <div class="block"><h3 class="block-title">${I.target} 체화 포인트</h3>
      <ul class="points">${l.points.map((p,i)=>`<li><span class="dot">${i+1}</span>${p}</li>`).join("")}</ul></div>
    ${l.axis ? `<div class="block"><h3 class="block-title">${I.jar} 이 축의 처방</h3>
      <div class="herb-chips">${FORMULAS_BY_AXIS[l.axis].map(f=>`<button class="herb-chip" type="button" data-act="formula" data-id="${f.id}"><b>${esc(f.name)}</b><i>${esc(f.sub)}</i></button>`).join("")}</div></div>` : ""}
    <div class="block memo"><h3 class="block-title">${I.note} 내 메모</h3>
      <textarea id="lessonMemo" placeholder="강의를 읽고 남길 한 줄 — 예: 승양약은 처짐이 있을 때만">${esc(rec.note||"")}</textarea>
      <div class="memo-foot"><span id="memoCount">${(rec.note||"").length}자</span><span class="saved-flag" id="memoSaved">저장됨</span></div>
    </div>`;
  openSheet(l.title, body, `<button class="btn ${rec.done?"btn-soft":"btn-primary"}" type="button" data-act="lessondone" data-id="${id}">${rec.done?I.check+" 읽음 표시됨":I.check+" 이 강의 읽음으로 표시"}</button>`);
  const memo = document.getElementById("lessonMemo");
  memo.addEventListener("input", () => {
    S.lessons[id] = Object.assign({}, S.lessons[id], { note: memo.value });
    document.getElementById("memoCount").textContent = memo.value.length + "자";
    const f = document.getElementById("memoSaved"); f.classList.add("on"); setTimeout(()=>f.classList.remove("on"), 1200);
    if(memo.value.trim()) markStudy();
    save();
  });
}
function blockHtml(b){
  if(b.t === "p") return `<div class="block">${b.h?`<h3 class="block-title">${esc(b.h)}</h3>`:""}<p style="margin:0;font-size:13.5px;line-height:1.7;color:var(--ink-2)">${esc(b.x)}</p></div>`;
  if(b.t === "list") return `<div class="block">${b.h?`<h3 class="block-title">${esc(b.h)}</h3>`:""}<ul class="points">${b.items.map((it,i)=>`<li><span class="dot">${i+1}</span>${it}</li>`).join("")}</ul></div>`;
  if(b.t === "callout") return `<div class="block"><div class="callout ${b.kind==="warn"?"warn":""}"><strong>${esc(b.h)}</strong>${b.x}</div></div>`;
  if(b.t === "table") return `<div class="block">${b.h?`<h3 class="block-title">${I.table} ${esc(b.h)}</h3>`:""}
    <div class="table-wrap"><table class="t4"><thead><tr>${b.head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead>
    <tbody>${b.rows.map(r=>`<tr>${r.map((c,i)=>i===0?`<th>${esc(c)}</th>`:`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
  return "";
}

/* ══════════ 시트: 감별 ══════════ */
function openPair(id){
  const p = PAIRS.find(x => x.id === id); if(!p) return;
  const a = typeof p.a === "string" ? FB[p.a] : null;
  const b = typeof p.b === "string" ? FB[p.b] : null;
  const an = typeof p.a === "string" ? (a?a.name:"") : p.a.name;
  const bn = typeof p.b === "string" ? (b?b.name:"") : p.b.name;
  const body = `
    <div class="pair-vs"><b>${esc(an)}</b><i>vs</i><b>${esc(bn)}</b></div>
    <div class="matrix-one">${esc(p.one)}</div>
    <div class="table-wrap" style="margin-top:12px"><table class="matrix-table">
      <thead><tr><th></th><th>${esc(an)}</th><th>${esc(bn)}</th></tr></thead>
      <tbody>${p.rows.map(r=>`<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}</tbody>
    </table></div>
    <div class="block"><h3 class="block-title">${I.clip} 처방 노트로 이어가기</h3>
      <div class="herb-chips">
        ${a?`<button class="herb-chip" type="button" data-act="formula" data-id="${a.id}"><b>${esc(a.name)}</b><i>노트</i></button>`:`<span class="herb-chip">${esc(an)} <i>${esc((p.a.note||""))}</i></span>`}
        ${b?`<button class="herb-chip" type="button" data-act="formula" data-id="${b.id}"><b>${esc(b.name)}</b><i>노트</i></button>`:`<span class="herb-chip">${esc(bn)} <i>${esc((p.b.note||""))}</i></span>`}
      </div>
      ${(!a||!b)?`<p class="hint" style="margin-top:8px">30처방 밖의 비교 처방은 빈용 101처방 기준 구성으로 적었습니다. 감별의 축만 가져가면 됩니다.</p>`:""}
    </div>`;
  openSheet(an + " vs " + bn, body, "");
}

/* ══════════ 시트: 처방 ══════════ */
function openFormula(id){
  const f = FB[id]; if(!f) return;
  S.visited[id] = today(); markStudy(); save();
  const memo = memoOf(id);
  const safes = Object.keys(COND).filter(c => f.safety && f.safety[c]);
  const body = `
    <div class="f-hero">
      <div><span class="nm">${esc(f.name)}</span><span class="hj">${esc(f.hanja)}</span></div>
      <p class="sb">${esc(f.sub)} — ${esc(AXIS_BY_ID[f.axis].short)}</p>
      <p class="src">${esc(f.src)}</p>
      <div class="f-tags">${axisBadge(f.axis)}${f100(f)}${starOn(id)?pill("북마크","badge-out"):""}${S.review["f:"+id]?pill("복습 "+((S.review["f:"+id].stage||0)+1)+"단계","badge-100"):""}</div>
    </div>

    <div class="f-sec"><h4><span class="n">1</span>병리 축 & 한방병리 원리</h4><p>${esc(f.path)}</p></div>

    <div class="f-sec"><h4><span class="n">2</span>구성 약재 & 각 약재의 역할(약징)</h4>
      <div class="herb-role">${f.herbs.map(h=>`<button class="herb-line" type="button" data-act="herb" data-id="${esc(h[0])}">
        <span class="hn">${esc(h[0])}${h[1]?`<span class="hg">${h[1]}g</span>`:""}</span>
        <span class="hr">${esc(h[2]||"")}</span></button>`).join("")}</div>
      <p class="hint" style="margin-top:8px">약재를 누르면 약징과 다른 처방에서의 역할을 볼 수 있어요.</p>
    </div>

    <div class="f-sec"><h4><span class="n">3</span>핵심 문진 질문</h4>
      <ul class="qa">${f.ask.map(a=>`<li>${esc(a)}</li>`).join("")}</ul>
      <p class="hint" style="margin-top:9px">표지 — ${f.signs.map(esc).join(" · ")}</p>
    </div>

    <div class="f-sec"><h4><span class="n">4</span>투약 기간 & 중단·전환 신호</h4>
      <p><b>기간</b> — ${esc(f.period)}</p>
      <p style="margin-top:7px"><b>중단·전환</b> — ${esc(f.stop)}</p>
    </div>

    <div class="f-sec"><h4><span class="n">5</span>가감·합방의 원리</h4><p>${esc(f.modify)}</p></div>

    <div class="f-sec caution"><h4><span class="n">6</span>금기 · 양약·기저질환 주의</h4>
      <p>${esc(f.caution)}</p>
      ${safes.length?`<table class="safe-table" style="margin-top:10px"><thead><tr><th>상태</th><th>판정</th></tr></thead>
        <tbody>${safes.map(c=>`<tr><td>${esc(COND[c])}</td><td class="v v-${esc(f.safety[c])}">${esc(f.safety[c])}</td></tr>`).join("")}</tbody></table>
        <p class="hint" style="margin-top:8px">${esc(f.safenote||"")}</p>`:`<p class="hint" style="margin-top:6px">${esc(f.safenote||"등록된 특별 주의는 없지만, 임신·간신장 질환·복용 중인 양약은 항상 확인하세요.")}</p>`}
    </div>

    <div class="f-sec"><h4><span class="n">7</span>백처방 수재 · 일반의약품(OTC) 여부</h4>
      <p>${f.m100?`<b>수재</b> — 별표2 수재명 «${esc(f.m100)}»${f.m100!==f.name?` · 앱 표기와 이름이 다를 수 있습니다`:""}. 조제 범위일 뿐 안전성·효능 판단이 아닙니다.`:`<b>백처방 외</b> — 조제지침서 별표2 목록에 없는 처방입니다. 임상 사용 시 조제 범위와 안전성을 따로 확인하세요.`}</p>
      <p style="margin-top:8px">${f.otc
        ? `<b>일반의약품(OTC)</b> — 일반의약품 완제품이 나와 있습니다${f.otcEx?` (예: ${f.otcEx.map(esc).join(" · ")})`:""}. 약국에서 처방전 없이 살 수 있다는 뜻이며, 복용 전 금기·상호작용 확인은 그대로 필요합니다.`
        : f.otcMod
          ? `<b>가미·변방으로 일반의약품 있음</b> — 원방 «${esc(f.name)}» 그대로의 완제품은 없고, 가미·변방(${f.otcMod.map(esc).join(" · ")})으로 나와 있습니다. 가미·변방은 구성이 달라 원방과 같은 처방으로 보지 않습니다.`
          : f.otcSame
            ? `<b>동일 구성 OTC</b> — 구성이 같은 완제품이 다른 이름·제형(${f.otcSame.map(esc).join(" · ")})으로 일반의약품에 나와 있습니다.`
            : `<b>일반의약품(OTC)</b> — 일반의약품 완제품 허가가 확인되지 않았습니다(전문의약품이거나 조제만 하는 처방).`}${f.otcNote?`<br><span class="hint">${esc(f.otcNote)}</span>`:""}</p>
    </div>

    <div class="f-sec"><h4><span class="n">8</span>내 필기장</h4>
      <div class="memo"><textarea id="fmemo" placeholder="내 환자에서 본 반응, 헷갈린 점, 다음에 확인할 것">${esc(memo)}</textarea>
      <div class="memo-foot"><span id="fmemoCount">${memo.length}자</span><span class="saved-flag" id="fmemoSaved">자동 저장됨</span></div></div>
    </div>

    <div style="display:flex;gap:8px;margin-top:14px">
      <button class="btn btn-ghost" type="button" data-act="bookmark" data-id="${id}" style="flex:1">${I.star} ${starOn(id)?"북마크 해제":"북마크"}</button>
      <button class="btn btn-soft" type="button" data-act="addrev" data-id="f:${id}" style="flex:1">${I.today} 어렵다 · 복습</button>
    </div>
    <p class="hint" style="margin-top:10px">감별이 헷갈리면 <b>학습 → 감별 매트릭스</b>에서 짝을 나란히 보세요.</p>
  `;
  openSheet(f.name, body, `<button class="btn btn-primary" type="button" data-act="close">닫기</button>`);
  const ta = document.getElementById("fmemo");
  ta.addEventListener("input", () => {
    S.memos[id] = ta.value;
    document.getElementById("fmemoCount").textContent = ta.value.length + "자";
    const fl = document.getElementById("fmemoSaved"); fl.classList.add("on"); setTimeout(()=>fl.classList.remove("on"), 1200);
    if(ta.value.trim()) markStudy();
    save();
  });
  document.getElementById("sheetStar").style.display = "grid";
  syncStar(id);
}
function syncStar(id){
  const el = document.getElementById("sheetStar");
  el.style.color = starOn(id) ? "#D9A227" : "";
  el.querySelector("svg").style.fill = starOn(id) ? "#F6D57E" : "none";
  el.onclick = () => { toggleBookmark(id); syncStar(id); };
}
function toggleBookmark(id){
  const i = S.bookmarks.indexOf(id);
  if(i >= 0) S.bookmarks.splice(i,1); else S.bookmarks.push(id);
  save(); toast(i>=0 ? "북마크에서 뺐어요" : "북마크에 담았어요");
  if(tab === "form") renderFormulas();
}

/* ══════════ 시트: 본초 ══════════ */
function openHerb(name){
  const h = H_BY_NAME[name]; if(!h) return;
  const links = herbFormulas(name);
  const body = `
    <div class="f-hero">
      <div><span class="nm">${esc(h.name)}</span><span class="hj">${esc(h.hanja)}</span></div>
      <p class="sb">${esc(h.cat)} · ${esc(h.effect)}</p>
      <div class="h-meta"><div><b>${esc(h.nature)}</b><span>성(性)</span></div><div><b>${esc(h.flavor)}</b><span>미(味)</span></div><div><b>${esc(h.meridian)}</b><span>귀경</span></div></div>
    </div>
    <div class="block"><h3 class="block-title">${I.leaf} 약징 — 언제 이 약을 쓰나</h3>
      <div class="h-jing">${esc(h.jing)}</div>
    </div>
    <div class="block"><h3 class="block-title">${I.jar} 들어가는 처방 ${links.length}개</h3>
      <div class="herb-role">${links.map(x=>`<button class="herb-line" type="button" data-act="formula" data-id="${x.f.id}">
        <span class="hn">${esc(x.f.name)}<span class="hg">${x.g?x.g+"g":""}</span></span>
        <span class="hr">${esc(x.role)}</span></button>`).join("")}</div>
      <p class="hint" style="margin-top:8px">처방을 누르면 그 처방 노트로 이동해요.</p>
    </div>
    <div class="block"><h3 class="block-title">${I.note} 용량·주의</h3>
      <div class="f-sec" style="margin-top:0"><p><b>용량</b> — ${esc(h.dose)}</p><p style="margin-top:6px">${esc(h.caution)}</p></div>
    </div>`;
  openSheet(h.name, body, `<button class="btn btn-primary" type="button" data-act="close">닫기</button>`);
}

/* ══════════ 안전 필터 · 기능 · 기록 ══════════ */
function openSafety(){
  const body = `
    <p class="hint" style="margin-bottom:12px">해당되는 상태를 켜면 30처방 목록에 <b>금기·주의</b>가 표시되고, '금기 숨기기'로 걸러 볼 수 있어요. 판정은 처방 노트의 금기·양약 주의에서 옮긴 요약입니다 — 최종 판단은 원문과 환자 상태로 합니다.</p>
    <div class="cond-grid">
      ${Object.keys(COND).map(c => `<button class="cond ${S.safety.includes(c)?"on":""}" type="button" data-act="cond" data-id="${c}">
        <span>${esc(COND[c])}</span><span class="mk">${I.check}</span></button>`).join("")}
    </div>
    <div class="safe-line">
      ${S.safety.length ? `현재 <b>${S.safety.map(c=>COND[c]).join(" · ")}</b> 기준 — 금기 ${F.filter(f=>worst(f)==="금기").length}방, 주의 ${F.filter(f=>worst(f)==="주의").length}방` : "아직 선택한 상태가 없어요."}
    </div>
    <div class="block"><h3 class="block-title">${I.warn} 자주 놓치는 조합</h3>
      <ul class="points">
        <li><span class="dot">1</span><b>마황</b>(마황탕·태음조위탕) — 고혈압·부정맥·갑상선 항진·임신 금기</li>
        <li><span class="dot">2</span><b>부자</b>(부자이중탕) — 심장약 병용 금기, 입·혀 저림 시 즉시 중단</li>
        <li><span class="dot">3</span><b>감초·황기</b>(보중익기탕·귀비탕·소건중탕) — 고혈압·부종·저칼륨</li>
        <li><span class="dot">4</span><b>활혈</b>(당귀수산·서각지황탕·사위탕) — 항응고제·임신·수술 전</li>
        <li><span class="dot">5</span><b>대황</b>(소승기탕) — 임신·수유·허증·장폐색 금기</li>
      </ul>
    </div>`;
  openSheet("안전 필터", body, `<button class="btn btn-primary" type="button" data-act="close">적용하고 닫기</button>`);
}
function openFeatures(){
  const items = [
    ["5대 병리 축 심화 강의","개론 + 에너지·체열·체액·순환·형체 — 원리·비교표·문진법까지"],
    ["30처방 전수 1:1 노트","병리 축 · 구성 약재와 역할 · 문진 · 투약 기간 · 가감 · 금기 · 100처방"],
    ["처방 1:1 감별 비교 매트릭스","평위산/대화중음부터 서각지황탕/황련해독탕까지 10쌍"],
    ["문진 역추적 시뮬레이터","증상 조합 → 축 점수와 후보 처방"],
    ["단계별 케이스 & 퀴즈","병리 축 → 처방 → 투약일수 → 금기 4단계, 오답 노트"],
    ["본초 약징 & 처방 연결","본초 검색 · 약징 · 그 약재가 들어가는 처방과 역할"],
    ["재진 반응·중단 시뮬레이션","복용 후 반응 12상황 — 계속/감량/중단 판단"],
    ["양약·기저질환 안전 필터","고혈압·당뇨·항응고제·임신수유·간·신장 등 8가지"],
    ["망각곡선 자동 복습 큐","어렵다·헷갈림·오답을 1·3·7·21·45일 주기로"],
    ["처방별 내 필기장","자동 저장 + 필기 검색, 백업·복원"]
  ];
  const body = `<p class="hint">이 앱은 《30처방으로 보는 한방병리》 한 권을 중심으로 만들었습니다. 10가지 장치가 서로 물려 돌아갑니다.</p>
    ${items.map((it,i)=>`<div class="feat"><span class="fn">${i+1}</span><div class="ft"><b>${esc(it[0])}</b>${esc(it[1])}</div></div>`).join("")}
    <div class="disclaimer">학습·복습용 정리입니다. 처방의 선택·용량·금기는 원문과 환자 상태(임신·간신장·복용 양약)를 확인해 결정해야 하며, 이 앱은 진료 판단을 대신하지 않습니다.</div>`;
  openSheet("학습 설계 10", body, `<button class="btn btn-primary" type="button" data-act="close">닫기</button>`);
}

/* ══════════ 기록 · 백업 ══════════ */
function openRecords(){
  const answered = Object.keys(S.quiz).length;
  const ok = QUIZ.filter(q => S.quiz[q.id] && S.quiz[q.id].ok).length;
  const body = `
    <div class="rec-grid">
      <div class="rec-cell"><b>${totalProgress()}%</b><span>체화 진도</span></div>
      <div class="rec-cell"><b>${streak()}일</b><span>연속 학습</span></div>
      <div class="rec-cell"><b>${answered?Math.round(ok/answered*100):0}%</b><span>퀴즈 정답률</span></div>
    </div>
    <div class="rec-grid">
      <div class="rec-cell"><b>${formulasSeen()}/30</b><span>읽은 처방</span></div>
      <div class="rec-cell"><b>${memoCount()}</b><span>처방 필기</span></div>
      <div class="rec-cell"><b>${Object.keys(S.review).length}</b><span>복습 등록</span></div>
    </div>

    <div class="block"><h3 class="block-title">${I.down} 백업 · 복원</h3>
      <p class="hint" style="margin-bottom:10px">기록은 이 기기 브라우저에만 저장됩니다. 아래 코드를 복사해 두면 폰을 바꾸거나 기록이 지워져도 되살릴 수 있어요.</p>
      <textarea class="ta" id="ioText" placeholder="백업 코드를 여기에 붙여넣고 '가져오기'를 누르세요."></textarea>
      <div class="io-row"><button class="btn btn-soft" type="button" data-act="io" data-id="export">${I.copy} 내보내기</button>
        <button class="btn btn-ghost" type="button" data-act="io" data-id="copy">${I.copy} 코드 복사</button></div>
      <div class="io-row"><button class="btn btn-ghost" type="button" data-act="io" data-id="json">${I.down} JSON 파일</button>
        <button class="btn btn-primary" type="button" data-act="io" data-id="import">${I.up} 가져오기</button></div>
      <p class="io-note">가져오기는 기존 기록에 <b>병합</b>됩니다(필기·복습·퀴즈·북마크).</p>
    </div>

    <div class="block"><h3 class="block-title">${I.note} 앱 정보</h3>
      <div class="card" style="padding:14px"><p class="hint">공부 기준 — 《30처방으로 보는 한방병리》(이종대) 30처방: 에너지 4 · 체열 5 · 체액 4 · 순환 6 · 형체 11.<br>백처방·OTC 뱃지 — 백처방은 보건복지부 고시 별표2 한약조제지침서 목록 대조, OTC는 식약처 의약품안전나라 일반의약품 완제품 조회(2026-12). 백처방과 OTC는 따로 표시하고, 원방 그대로는 없고 가미·변방으로만 나온 처방은 「가미·변방 OTC」로 적습니다.<br>${S.migrated?"이전 버전(herb-study-v1)의 북마크·퀴즈·학습일을 옮겨 왔습니다.":""}</p></div>
      <button class="btn btn-ghost btn-block" type="button" data-act="features" style="margin-top:10px">학습 설계 10 보기</button>
      <button class="btn btn-ghost btn-block" type="button" data-act="reset" style="margin-top:8px;color:var(--danger)">기록 초기화</button>
    </div>
    <div class="disclaimer">학습용 노트입니다. 임신·수유, 간·신장 질환, 항응고제·심장약 복용, 고혈압·당뇨가 있으면 어떤 처방이든 원문 금기와 환자 상태를 먼저 확인하세요.</div>`;
  openSheet("내 기록", body, `<button class="btn btn-primary" type="button" data-act="close">닫기</button>`);
}
function toB64(str){ const bytes = new TextEncoder().encode(str); let bin = ""; bytes.forEach(b => bin += String.fromCharCode(b)); return btoa(bin); }
function fromB64(b64){ const bin = atob(String(b64).replace(/\s+/g,"")); const bytes = Uint8Array.from(bin, c => c.charCodeAt(0)); return new TextDecoder().decode(bytes); }
function exportCode(){ markStudy(); save(); return toB64(JSON.stringify({ app:"herb-study", version:2, exportedAt:new Date().toISOString(), data:S })); }
function mergeState(obj){
  if(!obj || typeof obj !== "object") return false;
  const copy = JSON.parse(JSON.stringify(obj));
  ["memos","lessons","quiz","cards","review","reactions","visited"].forEach(k => {
    if(copy[k] && typeof copy[k] === "object") S[k] = Object.assign({}, copy[k], S[k]);
  });
  ["bookmarks","studyDates"].forEach(k => { if(Array.isArray(copy[k])) S[k] = Array.from(new Set(S[k].concat(copy[k]))); });
  save(); return true;
}

/* ══════════ 이벤트 ══════════ */
document.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => {
  tab = b.dataset.tab; ui.train = "menu";
  document.querySelectorAll(".tab").forEach(x => x.classList.toggle("is-active", x === b));
  window.scrollTo({top:0}); render();
}));

document.addEventListener("click", e => {
  const t = e.target.closest("[data-act]");
  if(!t) return;
  const act = t.dataset.act, id = t.dataset.id;
  if(act === "close"){ closeSheet(); if(tab==="form") renderFormulaList(); if(tab==="herb") renderHerbList(); return; }
  if(act === "formula"){ openFormula(id); return; }
  if(act === "herb"){ openHerb(id); return; }
  if(act === "lesson"){ openLesson(id); return; }
  if(act === "pair"){ openPair(id); return; }
  if(act === "back"){ closeSheet(); trainBack(); return; }
  if(act === "home"){ tab = "today"; document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("is-active", x.dataset.tab==="today")); renderToday(); return; }
  if(act === "features"){ openFeatures(); return; }
  if(act === "safety"){ openSafety(); return; }
  if(act === "cond"){ const c = S.safety.indexOf(id); if(c>=0) S.safety.splice(c,1); else S.safety.push(id); save();
    if(document.getElementById("sheet").classList.contains("on")) openSafety(); renderFormulas(); return; }
  if(act === "only100"){ ui.only100 = !ui.only100; renderFormulas(); return; }
  if(act === "memoonly"){ ui.memoOnly = !ui.memoOnly; renderFormulas(); return; }
  if(act === "axisf"){ ui.axis = id; renderFormulas(); return; }
  if(act === "hcat"){ ui.hcat = id; renderHerbs(); return; }
  if(act === "clearq"){ ui.q = ""; renderFormulas(); return; }
  if(act === "clearhq"){ ui.hq = ""; renderHerbs(); return; }
  if(act === "axis"){ ui.axis = id; ui.q=""; tab = "form";
    document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("is-active", x.dataset.tab==="form")); window.scrollTo({top:0}); render(); return; }
  if(act === "bookmark"){ toggleBookmark(id); openFormula(id); return; }
  if(act === "addrev"){ enqueue(id); toast("복습 큐에 넣었어요 · 내일부터 다시 만나요"); return; }
  if(act === "rev"){ tab = "review"; ui.revShown = false; renderReview(); return; }
  if(act === "revshow"){ ui.revShown = true; renderKeepingScroll(renderReview); return; }
  if(act === "revyes" || act === "revno"){ const k = dueList()[0]; if(k) reviewDone(k, act==="revyes"); ui.revShown = false; renderKeepingScroll(renderReview); return; }
  if(act === "revback"){ tab = "today"; document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("is-active", x.dataset.tab==="today")); renderToday(); window.scrollTo({top:0}); return; }
  if(act === "cur"){ openCur(id); return; }
  if(act === "curdone"){ S.cur[id] = Object.assign({}, S.cur[id], { done:!(S.cur[id]&&S.cur[id].done), at: today() }); markStudy(); save(); renderStudy(); openCur(id); toast(S.cur[id].done?"완료로 표시했어요":"표시를 해제했어요"); return; }
  if(act === "lessondone"){ S.lessons[id] = Object.assign({}, S.lessons[id], { done:!(S.lessons[id]&&S.lessons[id].done) }); markStudy(); save(); closeSheet(); renderStudy(); toast(S.lessons[id].done?"읽음으로 표시했어요":"표시를 해제했어요"); return; }
  if(act === "tmode"){ ui.train = id; ui.sx = new Set(); ui.rIdx = 0; ui.rPicked = null; ui.dIdx = 0; ui.flipped = false; ui.qPos = 0; ui.qPicked = null; ui.qQueue = null; ui.qFilter = id==="wrong"?"wrong":"all"; window.scrollTo({top:0}); renderTrain(); return; }
  if(act === "syt"){ if(ui.sx.has(id)) ui.sx.delete(id); else ui.sx.add(id); renderSX(); return; }
  if(act === "sxreset"){ ui.sx = new Set(); renderSX(); return; }
  if(act === "react"){ const r = REACTIONS[ui.rIdx % REACTIONS.length]; ui.rPicked = id; S.reactions[r.id] = { pick:id, ok:id===r.answer, at:today() };
    if(id !== r.answer) enqueue("f:"+r.fid); save(); renderKeepingScroll(renderReaction); return; }
  if(act === "rnext"){ const y = window.scrollY; ui.rIdx = (ui.rIdx+1) % REACTIONS.length; ui.rPicked = null; renderReaction(); restoreScroll(y); return; }
  if(act === "flip"){ ui.flipped = !ui.flipped; renderKeepingScroll(renderCards); return; }
  if(act === "shuffle"){ ui.deck = CARDS.slice().sort(()=>Math.random()-0.5); ui.dIdx = 0; ui.flipped = false; renderCards(); return; }
  if(act === "card"){ const c = ui.deck[ui.dIdx];
    S.cards[c.id] = { ok:id==="yes", at:today() };
    if(id==="yes"){ if(S.review["c:"+c.id]) reviewDone("c:"+c.id, true); }
    else enqueue("c:"+c.id);
    save(); ui.dIdx++; ui.flipped = false;
    if(ui.dIdx >= ui.deck.length){ toast("한 바퀴 다 봤어요"); ui.dIdx = 0; }
    renderKeepingScroll(renderCards); return; }
  if(act === "qopt"){ const queue = quizQueue(); const q = queue[ui.qPos]; if(!q) return;
    if(ui.qPicked != null) return; /* 이미 채점된 문제는 한 번만 */
    ui.qPicked = Number(id);
    S.quiz[q.id] = { pick:Number(id), ok:Number(id)===q.ans, at:today() };
    if(Number(id)!==q.ans) enqueue("q:"+q.id);
    markStudy(); save(); applyQuizAnswer(q, ui.qPicked, ui.qPos >= queue.length-1); return; }
  if(act === "qnext"){ const card = document.querySelector(".qcard") || document.querySelector(".qdone");
    const prevTop = card ? card.getBoundingClientRect().top : null;
    ui.qPos++; ui.qPicked = null; renderQuiz(); alignCardTop(prevTop); return; }
  if(act === "qrestart"){ ui.qQueue = null; ui.qFilter = "all"; ui.qPos = 0; ui.qPicked = null; renderQuiz(); alignCardTop(null); return; }
  if(act === "qwrong"){ ui.qQueue = null; ui.qFilter = "wrong"; ui.qPos = 0; ui.qPicked = null; renderQuiz(); alignCardTop(null); return; }
  if(act === "retry"){ ui.qQueue = QUIZ.filter(q=>q.id===id); ui.qPos = 0; ui.qPicked = null; renderQuiz(); alignCardTop(null); return; }
  if(act === "io"){ handleIO(id); return; }
  if(act === "reset"){ if(confirm("학습 기록을 모두 지울까요? 되돌릴 수 없어요.")){ S = DEFAULT_STATE(); save(); closeSheet(); tab="today"; render(); toast("기록을 초기화했어요"); } return; }
});
document.addEventListener("input", e => {
  if(e.target.id === "q"){ ui.q = e.target.value; renderFormulaList(); const c = document.getElementById("qclear"); if(c) c.style.display = ui.q ? "grid" : "none"; }
  if(e.target.id === "hq"){ ui.hq = e.target.value; renderHerbList(); const c = document.getElementById("hqclear"); if(c) c.style.display = ui.hq ? "grid" : "none"; }
});
document.getElementById("scrim").addEventListener("click", closeSheet);
document.getElementById("sheetClose").addEventListener("click", () => { closeSheet(); if(tab==="form") renderFormulas(); });
document.addEventListener("keydown", e => { if(e.key === "Escape") closeSheet(); });
document.getElementById("btnRecords").addEventListener("click", openRecords);

function handleIO(kind){
  if(kind === "export" || kind === "copy"){
    const code = exportCode();
    const ta = document.getElementById("ioText"); if(ta) ta.value = code;
    if(navigator.clipboard && kind === "copy"){ navigator.clipboard.writeText(code).then(()=>toast("백업 코드를 복사했어요")).catch(()=>toast("코드를 길게 눌러 복사하세요")); }
    else toast("백업 코드를 만들었어요 — 복사해 두세요");
    return;
  }
  if(kind === "json"){
    const blob = new Blob([JSON.stringify({ app:"herb-study", version:2, data:S }, null, 2)], { type:"application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = "herb-study-backup-" + dayKey() + ".json"; a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href), 3000); toast("JSON 파일로 내보냈어요"); return;
  }
  if(kind === "import"){
    const ta = document.getElementById("ioText");
    const raw = (ta && ta.value || "").trim();
    if(!raw){ toast("먼저 백업 코드를 붙여넣어 주세요"); return; }
    try {
      let obj;
      if(raw.startsWith("{")) obj = JSON.parse(raw);
      else obj = JSON.parse(fromB64(raw));
      const data = obj.data || obj;
      if(mergeState(data)){ toast("기록을 가져왔어요"); openRecords(); }
      else toast("코드를 읽지 못했어요");
    } catch(err){ toast("백업 코드 형식이 아니에요"); }
  }
}

/* ══════════ 시작 ══════════ */
function today(){ return dayKey(); }
function render(){
  if(tab === "today") renderToday();
  else if(tab === "study") renderStudy();
  else if(tab === "form") renderFormulas();
  else if(tab === "herb") renderHerbs();
  else if(tab === "train") renderTrain();
  else if(tab === "review") renderReview();
}
render();
if(S.migrated){ setTimeout(()=>toast("이전 기록(북마크·퀴즈·학습일)을 옮겼어요"), 600); S.migrated = false; save(); }
