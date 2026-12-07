/* ===== 한약 공부방 v2 preview · 홈 (두 기둥 진도 + 오늘 완료) ===== */

function nextFormula(){ return F.find(f=>!S.visited[f.id]) || F[Math.max(0, daySeed()%F.length)]; }
function nextLesson(){ return LECTURES.find(l=>!(S.lessons[l.id]&&S.lessons[l.id].done)) || LECTURES[LECTURES.length-1]; }
function nextYtStep(){
  for(const t of CURRICULUM){ for(const st of t.steps){ if(!(S.cur[st.id]&&S.cur[st.id].done)) return {track:t, step:st}; } }
  return {track:CURRICULUM[0], step:CURRICULUM[0].steps[0]};
}
function ytMins(st){
  let m=0;
  (st.links||[]).forEach(l=>{
    const p=String(l.d||'').split(':').map(Number);
    if(p.some(isNaN)) return;
    if(p.length===3) m+=p[0]*60+p[1]+p[2]/60;
    else if(p.length===2) m+=p[0]+p[1]/60;
  });
  return Math.max(1, Math.round(m));
}

/* ---------- 오늘의 배정 (하루 고정) ---------- */
/* 사례 강의를 먼저 고르고, 그 사례가 다루는 처방 중 아직 안 본 것을 오늘의 처방으로 */
function pickRxPair(){
  const l=nextLesson();
  const cand=(l.reps||[]).map(r=>F_NAME[r.name]).filter(Boolean);
  const f=cand.find(x=>!S.visited[x.id]) || cand[0] || nextFormula();
  return {f:f, l:l};
}
function dailyPlan(){
  const t=todayISO();
  if(!S.daily||typeof S.daily!=='object') S.daily={};
  let p=S.daily[t];
  if(!p||!p.f||!p.yt){
    const pair=pickRxPair(), f=pair.f, l=pair.l, y=nextYtStep();
    p={ f:f.id, l:l.id, yt:y.step.id, rev:dueList().slice(0,10), done:{} };
    S.daily[t]=p;
    const ks=Object.keys(S.daily).sort();
    if(ks.length>21) ks.slice(0,ks.length-21).forEach(k=>{ delete S.daily[k]; });
    save();
  }
  return p;
}
function planItems(){
  const p=dailyPlan(), t=todayISO();
  const f=FB[p.f]||F[0];
  const l=LECTURES.find(x=>x.id===p.l)||LECTURES[0];
  const hit=ytStepById(p.yt)||nextYtStep();
  const due=dueList();
  const revAll=Array.isArray(p.rev)?p.rev:[];
  const revLeft=revAll.filter(k=>due.includes(k));
  const auto={ rx:!!(S.visited[f.id]===t || (S.lessons[l.id]&&S.lessons[l.id].done)),
               yt:!!(S.cur[hit.step.id]&&S.cur[hit.step.id].done),
               train:false,
               rev:revAll.length>0 && revLeft.length===0 };
  const mark=(k)=> (p.done&&typeof p.done[k]==='boolean') ? !!p.done[k] : auto[k];
  return {
    f, l, hit, due, revAll, revLeft, rec:trainRec(),
    rx:{ done:mark('rx'), mins:15 },
    yt:{ done:mark('yt'), mins:ytMins(hit.step), n:(hit.step.links||[]).length },
    train:{ done:mark('train'), mins:(trainRec().mins||4) },
    rev:{ done:mark('rev'), mins:Math.max(1, revAll.length), has:revAll.length>0, n:revLeft.length }
  };
}

/* ---------- 두 기둥 요약 (홈 두 안이 함께 씀) ---------- */
function todayLine(it, key){
  const due=pillarDue(key);
  const tail = due.length? ' + 복습 '+due.length+'건' : '';
  if(key==='rx') return it.f.name + tail;
  const no=stepNo(it.hit.step.title);
  return (no? 'Step '+no+' ' : '') + stepShort(it.hit.step.title) + tail;
}
function pillars(){
  const it=planItems();
  const seen=rxSeen(), ld=lessonsDone(), yp=ytProgress();
  const rxDue=pillarDue('rx'), ytDue=pillarDue('yt');
  const rx={ key:'rx', no:1, name:'30처방', title:'30처방으로 보는 한방병리',
    pct:pctOf(seen+ld, F.length+LECTURES.length), done:it.rx.done, mins:15,
    due:rxDue.length, today:todayLine(it,'rx'),
    nums:[['30처방', seen+'/'+F.length],['사례', ld+'/'+LECTURES.length]] };
  const yt={ key:'yt', no:2, name:'한의학 강의', title:'한의학 강의 · @acupunctureclass',
    pct:pctOf(yp.done,yp.total), done:it.yt.done, mins:it.yt.mins,
    due:ytDue.length, today:todayLine(it,'yt'),
    nums:[['스텝', yp.done+'/'+yp.total],['영상', ytVideos()+'편']] };
  const done=(rx.done?1:0)+(yt.done?1:0);
  return { it, rx, yt, done, all:done===2 };
}

/* ---------- HOME ---------- */
function viewHome(){
  const v=(S.ui&&S.ui.variant)||1;
  return topbar('한약 공부방', false)+
    (v===2 ? viewHomeBoard() : viewHomeDual())+
    '<p class="hint" style="margin:14px 4px 2px">학습·복습용 정리입니다. 처방의 선택·용량·금기는 원문과 환자 상태로 확인하세요.</p>'+
    '<div style="height:6px"></div>';
}

/* ---------- 기둥 안쪽 · 오늘 복습 목록 (30처방 / 한의학강의 각각) ---------- */
function revRows(pillar, max){
  const list=pillarDue(pillar);
  if(!list.length){
    return '<div class="revnone">'+ic('check',15)+'<div><b>오늘 복습은 없어요</b><span>'+esc(nextDueText())+'</span></div></div>';
  }
  const show=list.slice(0, max||6);
  return '<div class="revlist">'+show.map(key=>{
    const r=reviewCard(key); if(!r) return '';
    const tag=reviewTag(key);
    const open=ui.revOpen.has(key);
    const id=esc(key);
    return '<div class="revitem'+(open?' open':'')+'">'+
      '<button class="ri-head" data-act="reveal" data-id="'+id+'">'+
        '<span class="rtag '+tag.cls+'">'+esc(tag.t)+'</span>'+
        '<span class="ri-name">'+esc(r.q)+'</span>'+
        '<span class="ri-kind">'+esc(KIND_SHORT[r.kind]||r.kind)+'</span>'+
        '<span class="ri-chev">'+ic('down',13)+'</span>'+
      '</button>'+
      (open? '<div class="ri-ans">'+r.a+'</div>'+
        '<div class="ri-act">'+
          '<button class="ri-b no" data-act="revq" data-id="'+id+'" data-ok="0">'+ic('x',12)+'다시 볼래요</button>'+
          '<button class="ri-b yes" data-act="revq" data-id="'+id+'" data-ok="1">'+ic('check',12)+'기억함</button>'+
        '</div>' : '')+
    '</div>';
  }).join('')+'</div>'+
  (list.length>show.length? '<p class="hint" style="margin:8px 2px 0">외 '+(list.length-show.length)+'건은 복습 탭에서 이어서</p>':'')+
  '<p class="hint" style="margin:8px 2px 0">이름을 누르면 답이 펼쳐지고, 거기서 기억함·다시 볼래요를 고릅니다.</p>';
}
function revGoBtn(pillar, n){
  return '<button class="btn '+(n?'btn-pri':'btn-ghost')+' btn-block" style="margin-top:9px" data-act="go" data-to="review/'+pillar+'">'+
    ic('calendar',15)+(n? '바로 복습 · '+n+'건' : '복습 노트 열기')+ic('chev',14)+'</button>';
}

/* ===== 1안 · 클린 듀얼 카드 ===== */
function homeHead(){
  const p=pillars();
  const pct=Math.round(p.done/2*100);
  const left=[p.rx,p.yt].filter(x=>!x.done);
  const leftM=left.reduce((a,x)=>a+x.mins,0);
  return '<div class="dayhead">'+
    '<p class="eyebrow">'+fmtDate()+' · 연속 '+streak()+'일</p>'+
    '<div class="dh-row"><h1 class="h1">오늘의 두 기둥</h1>'+
      '<span class="dh-count'+(p.all?' on':'')+'">'+p.done+'<i>/2</i></span></div>'+
    '<div class="dh-meta"><div class="ds-bar"><i style="width:'+pct+'%"></i></div>'+
      '<p class="dh-cap">'+(p.all? '<b>오늘 몫은 끝냈어요</b>' : '남은 '+left.length+'개 · 약 '+leftM+'분')+'</p></div>'+
  '</div>';
}
function pillarCard(d){
  const k=d.key;
  return '<article class="pc '+k+(d.done?' done':'')+'" data-act="go" data-to="'+k+'" role="button" tabindex="0">'+
    '<div class="pc-top"><span class="pc-no">'+d.no+'</span><span class="pc-kick">'+esc(d.name)+'</span>'+
      '<span class="pc-state'+(d.done?' on':'')+'">'+(d.done? ic('check',10)+'오늘 완료' : '오늘 미완료 · '+d.mins+'분 남음')+'</span></div>'+
    '<h2 class="pc-title">'+esc(d.title)+'</h2>'+
    '<div class="pc-meter"><span class="pc-bar"><i style="width:'+d.pct+'%"></i></span><span class="pc-pct">'+d.pct+'%</span></div>'+
    '<p class="pc-nums">'+d.nums.map(x=>'<b>'+esc(x[0])+'</b> '+esc(x[1])).join(' · ')+'</p>'+
    '<div class="pc-today"><span class="lbl">오늘</span><span class="txt">'+esc(d.today)+'</span></div>'+
    '<div class="pc-foot"><span class="pc-min">'+ic('clock',11)+'약 '+d.mins+'분</span>'+
      '<span class="pc-go">들어가기 '+ic('chev',13)+'</span></div>'+
  '</article>';
}
function viewHomeDual(){
  const p=pillars();
  return '<div class="main">'+homeHead()+
    '<div class="tpill">'+pillarCard(p.rx)+pillarCard(p.yt)+'</div>'+
    '<p class="hint" style="margin:12px 4px 0">카드를 누르면 그 기둥의 오늘 분량·복습과 커리큘럼·전용 실전이 열립니다.</p>'+
  '</div>';
}

/* ===== 2안 · 다크 요약 + 듀얼 보드 ===== */
function ringHtml(done){
  return '<span class="ring'+(done?'':' off')+'"><i>'+ic(done?'check':'clock',14)+'</i></span>';
}
function boardCard(d){
  return '<article class="bc '+d.key+'" data-act="go" data-to="'+d.key+'" role="button" tabindex="0">'+
    '<div class="bc-h"><span class="bc-k">기둥 '+d.no+'</span><span class="bc-t">'+esc(d.name)+'</span>'+
      '<span class="bc-pct">'+d.pct+'%</span></div>'+
    '<div class="bc-bar"><i style="width:'+d.pct+'%"></i></div>'+
    '<div class="bc-grid">'+
      '<div class="bc-cell"><b>'+d.nums[0][1]+'</b><span>'+esc(d.nums[0][0])+'</span></div>'+
      '<div class="bc-cell"><b>'+d.due+'건</b><span>오늘 복습</span></div>'+
      '<div class="bc-cell"><b>'+(d.done? '완료' : '약 '+d.mins+'분')+'</b><span>오늘 분량</span></div>'+
    '</div>'+
    '<div class="bc-today"><span class="lbl">오늘</span><span class="txt">'+esc(d.today)+'</span>'+
      '<span class="bc-done'+(d.done?'':' off')+'">'+(d.done? '완료' : '미완료')+'</span></div>'+
  '</article>';
}
function viewHomeBoard(){
  const p=pillars();
  const left=[p.rx,p.yt].filter(x=>!x.done);
  const leftM=left.reduce((a,x)=>a+x.mins,0);
  return '<div class="main">'+
    '<section class="ph">'+
      '<div class="ph-top"><span class="ph-date">'+fmtDate()+'</span>'+
        '<span class="ph-streak">'+ic('flame',11)+'연속 '+streak()+'일</span></div>'+
      '<p class="ph-title">오늘의 두 기둥</p>'+
      '<div class="ph-two">'+
        '<div class="ph-p'+(p.rx.done?' on':'')+'">'+ringHtml(p.rx.done)+
          '<div><b>30처방</b><span>'+(p.rx.done?'완료':'미완료')+' · '+p.rx.pct+'%</span></div></div>'+
        '<div class="ph-p'+(p.yt.done?' on':'')+'">'+ringHtml(p.yt.done)+
          '<div><b>한의학 강의</b><span>'+(p.yt.done?'완료':'미완료')+' · '+p.yt.pct+'%</span></div></div>'+
      '</div>'+
      '<p class="ph-sum">'+(p.all? '두 기둥 모두 <b>오늘 완료</b>' : '<b>'+p.done+'/2</b> 완료 · 남은 '+left.length+'개 · 약 '+leftM+'분')+'</p>'+
    '</section>'+
    boardCard(p.rx)+boardCard(p.yt)+
    '<p class="hint" style="margin:12px 4px 0">카드를 누르면 그 기둥의 오늘 분량·복습과 커리큘럼·전용 실전이 열립니다.</p>'+
  '</div>';
}
