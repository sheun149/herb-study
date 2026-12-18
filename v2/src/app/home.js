/* ===== 한약 공부방 v2 · 홈 — 두 공부방(30처방으로 보는 한방병리 · 한의학 강의) =====
   718c981의 두 기둥 홈(글래스 카드) 그대로. ① 30처방은 52d5b6b 교재판(#/b), ② 한의학 강의는 유튜브 232편·7트랙(#/yt). */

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

/* ---------- 오늘의 배정 (하루 고정, 한의학 강의) ---------- */
function dailyPlan(){
  const t=todayISO();
  if(!S.daily||typeof S.daily!=='object') S.daily={};
  let p=S.daily[t];
  if(!p||!p.yt){
    const y=nextYtStep();
    p=Object.assign({}, p||{}, { yt:y.step.id, done:(p&&p.done)||{} });
    S.daily[t]=p;
    const ks=Object.keys(S.daily).sort();
    if(ks.length>21) ks.slice(0,ks.length-21).forEach(k=>{ delete S.daily[k]; });
    save();
  }
  return p;
}
function planItems(){
  const p=dailyPlan();
  const hit=ytStepById(p.yt)||nextYtStep();
  const due=pillarDue('yt');
  const auto={ yt:!!(S.cur[hit.step.id]&&S.cur[hit.step.id].done) };
  const mark=(k)=> (p.done&&typeof p.done[k]==='boolean') ? !!p.done[k] : auto[k];
  return {
    hit, due,
    yt:{ done:mark('yt'), mins:ytMins(hit.step), n:(hit.step.vids||0) }
  };
}

/* ---------- 두 공부방 요약 ---------- */
function todayLineYt(it){
  const due=pillarDue('yt');
  const tail = due.length? ' + 복습 '+due.length+'건' : '';
  const no=stepNo(it.hit.step.title);
  return (no? 'Step '+no+' ' : '') + stepShort(it.hit.step.title) + tail;
}
function pillars(){
  const it=planItems();
  const st=bkNext();
  const g=bkGate(st.id);
  const ready=bkReadyN(), doneN=bkDoneN();
  const rxDue=pillarDue('rx'), ytDue=pillarDue('yt');
  const rx={ key:'rx', to:'b', no:'01', name:'30처방', title:'30처방으로 보는 한방병리',
    sub:'교재 · 이종대 · 1권 한약의 경험 ~ 3권 처방해설',
    pct:pctOf(doneN, ready), done:bkDone(st), mins:15,
    due:rxDue.length, today:st.title+(g.pass? ' · 확인 통과' : ' · 확인 '+g.n+'/'+g.qs.length),
    nums:[['본문', doneN+'/'+ready],['대기', (BOOK_STEPS.length-ready)+'자리']] };
  const yp=ytProgress();
  const yt={ key:'yt', to:'yt', no:'02', name:'한의학 강의', title:'한의학 강의',
    sub:'@acupunctureclass · 7트랙 '+yp.total+'스텝',
    pct:pctOf(yp.done,yp.total), done:it.yt.done, mins:it.yt.mins,
    due:ytDue.length, today:todayLineYt(it),
    nums:[['스텝', yp.done+'/'+yp.total],['영상', ytVideos()+'편']] };
  const done=(rx.done?1:0)+(yt.done?1:0);
  return { it, rx, yt, done, all:done===2 };
}

/* ---------- HOME ---------- */
function viewHome(){
  return topbar('한약 공부방', false)+viewHomeGlass()+homeBookProgress()+
    '<p class="hg-legal">학습·복습용 정리 · 처방 선택·용량·금기는 교재 원문과 환자 상태로 확인</p>'+
    '<div style="height:6px"></div>';
}
function homeBookProgress(){
  const s1=bkVolStat(1), s2=bkVolStat(2), s3=bkVolStat(3);
  return '<div class="sect-t" style="margin-top:16px"><h2>30처방 교재 진도</h2><span>본문 '+bkReadyN()+'강 · 완료 '+bkDoneN()+'</span></div>'+
    '<div class="bk-prog">'+
      '<div class="bk-prog-i"><div class="bk-prog-h"><b>1권 한약의 경험</b><span>'+s1.ready+'/'+s1.all+' 처방</span></div>'+
        '<div class="bk-prog-bar"><i style="width:'+pctOf(s1.ready,s1.all)+'%"></i></div>'+
        '<p>30처방 중 본문이 들어온 처방 '+s1.ready+' · 학습 완료 '+s1.done+'</p></div>'+
      '<div class="bk-prog-i"><div class="bk-prog-h"><b>2권 기초한방병리</b><span>'+s2.all+'단원</span></div>'+
        '<div class="bk-prog-bar wait"><i style="width:0%"></i></div>'+
        '<p>목차만 잡아 둠 · 사진 대기</p></div>'+
      '<div class="bk-prog-i"><div class="bk-prog-h"><b>3권 처방해설</b><span>'+s3.all+'처방</span></div>'+
        '<div class="bk-prog-bar wait"><i style="width:0%"></i></div>'+
        '<p>목차만 잡아 둠 · 사진 대기</p></div>'+
    '</div>'+
    '<div class="bk-links">'+
      '<button class="bk-link" data-act="go" data-to="b/cur">'+ic('layers',16)+'<b>커리큘럼</b><span>1~3권 목차</span></button>'+
      '<button class="bk-link" data-act="go" data-to="formulas">'+ic('book',16)+'<b>처방 사전</b><span>218방</span></button>'+
      '<button class="bk-link" data-act="go" data-to="herbs">'+ic('leaf',16)+'<b>본초 사전</b><span>'+HERBS_ALL.length+'종</span></button>'+
    '</div>';
}

/* =========================================================
   2안 · 모던 네이티브 글래스 (토스형) — 두 공부방 카드
   ========================================================= */
function hgCard(d){
  return '<article class="hg-card '+d.key+(d.done?' done':'')+'" data-act="go" data-to="'+(d.to||d.key)+'" role="button" tabindex="0">'+
    '<div class="hg-h">'+
      '<span class="hg-ico">'+ic(d.key==='rx'?'book':'play',17)+'</span>'+
      '<div class="hg-t"><b>'+esc(d.title||d.name)+'</b><span>'+esc(d.sub)+'</span></div>'+
      '<span class="hg-pct">'+d.pct+'<em>%</em></span>'+
    '</div>'+
    '<div class="hg-bar"><i style="width:'+Math.max(0,Math.min(100,d.pct))+'%"></i></div>'+
    '<div class="hg-stats">'+
      d.nums.map(x=>'<div><b>'+esc(x[1])+'</b><span>'+esc(x[0])+'</span></div>').join('')+
      '<div><b>'+(d.due? d.due+'건':'0건')+'</b><span>오늘 복습</span></div>'+
    '</div>'+
    '<div class="hg-today"><span class="hg-chip">오늘</span><span class="hg-tx">'+esc(d.today)+'</span></div>'+
    '<span class="hg-cta'+(d.done?' on':'')+'">'+(d.done? '오늘 완료 · 다시 보기' : '이어서 공부')+ic('chev',13)+'</span>'+
  '</article>';
}
function viewHomeGlass(){
  const p=pillars();
  const left=[p.rx,p.yt].filter(x=>!x.done);
  const leftM=left.reduce((a,x)=>a+x.mins,0);
  return '<div class="main hg-main">'+
    '<header class="hg-head">'+
      '<div class="hg-top"><span class="hg-date">'+fmtDate()+'</span>'+
        (streak()>0? '<span class="hg-streak">'+ic('flame',10)+'연속 '+streak()+'일</span>' : '')+'</div>'+
      '<div class="hg-row"><h1 class="hg-title">오늘의 공부</h1>'+
        '<div class="hg-chips">'+
          [p.rx,p.yt].map(x=>'<span class="hg-pill'+(x.done?' on':'')+'">'+ic(x.done?'check':'clock',10)+esc(x.name)+'</span>').join('')+
        '</div>'+
        '<div class="hg-side">'+
          '<span class="hg-count'+(p.all?' on':'')+'">'+p.done+'<i>/2</i></span>'+
          '<span class="hg-left">'+(p.all? '두 공부방 완료' : '약 '+leftM+'분 남음')+'</span>'+
        '</div></div>'+
    '</header>'+
    homeTodayStrip()+
    hgCard(p.rx)+hgCard(p.yt)+
  '</div>';
}

/* ---------- 오늘 복습 목록 (30처방 / 한의학강의 각각) ---------- */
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
  (list.length>show.length? '<p class="hint" style="margin:8px 2px 0">외 '+(list.length-show.length)+'건은 복습에서 이어서</p>':'')+
  '<p class="hint" style="margin:8px 2px 0">이름을 누르면 답이 펼쳐지고, 거기서 기억함·다시 볼래요를 고릅니다.</p>';
}
function revGoBtn(pillar, n){
  return '<button class="btn '+(n?'btn-pri':'btn-ghost')+' btn-block" style="margin-top:9px" data-act="go" data-to="review'+(pillar?'/'+pillar:'')+'">'+
    ic('calendar',15)+(n? '바로 복습 · '+n+'건' : '복습 노트 열기')+ic('chev',14)+'</button>';
}

/* ---------- 오늘의 복습 ---------- */
function revQueue(){
  const all=dueList();
  if(!ui.revPillar) return all;
  return all.filter(k=>pillarOf(k)===ui.revPillar);
}
function viewReview(){
  const due=revQueue();
  const pill=ui.revPillar;
  const pName = pill==='rx'? '30처방' : pill==='yt'? '한의학강의' : '';
  const homeTo = pill==='yt'? 'yt' : pill==='rx'? 'b' : 'home';
  if(!due.length){
    return topbar(pName? pName+' 복습':'오늘의 복습', false)+'<div class="main"><div class="card done-card"><div class="d-ico">'+ic('check',26)+'</div>'+
      '<h3>'+(pName? pName+' 복습은 비어 있어요' : '복습할 것이 없어요')+'</h3><p>'+esc(nextDueText())+'</p>'+
      '<button class="btn btn-ghost btn-block" style="margin-top:14px" data-act="go" data-to="'+homeTo+'">'+(pName? '공부방으로 돌아가기':'홈으로')+'</button></div></div>';
  }
  const key=due[0]; const r=reviewCard(key);
  if(!r){ delete S.review[key]; save(); return viewReview(); }
  const st=(S.review[key].stage||0);
  const tag=reviewTag(key);
  return topbar(pName? pName+' 복습':'오늘의 복습', false)+'<div class="main">'+
    (pName? '<span class="badge gray" style="margin:2px 2px 0">'+esc(pName)+' 복습</span>':'')+
    '<div class="listcount"><h3>남은 복습</h3><span>'+due.length+'개</span></div>'+
    '<div class="rev-card"><span class="rev-kind">'+esc(r.kind)+' · '+(st+1)+'단계</span>'+
      '<span class="rtag '+tag.cls+'" style="margin-left:5px">'+esc(tag.t)+'</span>'+
      '<p class="rev-q">'+esc(r.q)+'</p>'+
      (ui.revShown? '<p class="rev-a">'+r.a+'</p>' : '<p class="hint" style="margin-top:10px">먼저 머릿속으로 답해 보세요 — 기전과 증상.</p>')+
    '</div>'+
    (ui.revShown? '<div class="flash-foot"><button class="btn btn-ghost" data-act="revno">'+ic('x',15)+' 헷갈려요</button><button class="btn btn-pri" data-act="revyes">'+ic('check',15)+' 기억났어요</button></div>'
      : '<button class="btn btn-pri btn-block" style="margin-top:11px" data-act="revshow">답 보기</button>')+
    '<div class="stage-note">'+['1일','3일','7일','21일','45일'].map((t,i)=>'<span class="'+(i===st?'on':'')+'">'+t+'</span>').join('')+'</div>'+
    '<button class="btn btn-ghost btn-block" style="margin-top:12px" data-act="go" data-to="'+homeTo+'">'+(pName? '공부방으로 돌아가기':'나중에 하기')+'</button></div>';
}
