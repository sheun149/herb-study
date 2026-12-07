/* ===== 한약 공부방 v2 preview · 홈 (오늘 해야 하는 공부 · 4축) ===== */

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

/* ---------- HOME ---------- */
function viewHome(){
  const v=(S.ui&&S.ui.variant)||1;
  return topbar('한약 공부방', false)+
    (v===2 ? viewHomeBoard() : viewHomeFeed())+
    '<p class="hint" style="margin:14px 4px 2px">학습·복습용 정리입니다. 처방의 선택·용량·금기는 원문과 환자 상태로 확인하세요.</p>'+
    '<div style="height:6px"></div>';
}

/* ===== 1안 · 오늘 할 일 체크리스트 ===== */
function homeRevRows(){
  const due=dueList();
  if(!due.length) return '<div class="act-empty">'+ic('check',14)+'<span>오늘 복습할 것이 없어요 · '+esc(nextDueText())+'</span></div>';
  return '<div class="act-revs">'+due.slice(0,2).map(key=>{
    const r=reviewCard(key); if(!r) return '';
    const tag=reviewTag(key);
    return '<div class="rv"><span class="rtag '+tag.cls+'">'+esc(tag.t)+'</span>'+
      '<span class="rv-name">'+esc(r.q)+'</span>'+
      '<span class="rv-kind">'+esc(KIND_SHORT[r.kind]||r.kind)+'</span></div>';
  }).join('')+(due.length>2?'<div class="rv-more">외 '+(due.length-2)+'건은 복습에서</div>':'')+'</div>';
}
function viewHomeFeed(){
  const it=planItems();
  const items=[it.rx, it.yt, it.train, it.rev];
  const total=items.length, doneN=items.filter(x=>x.done).length;
  const leftM=items.filter(x=>!x.done).reduce((a,x)=>a+x.mins,0);
  const pct=total?Math.round(doneN/total*100):0;
  const seen=rxSeen(), ld=lessonsDone();
  const rxPct=Math.round((seen+ld)/(F.length+LECTURES.length)*100);
  const yp=ytProgress(), ypct=pctOf(yp.done,yp.total);
  const allDone=doneN===total;
  const rec=it.rec;

  const head='<div class="dayhead">'+
    '<p class="eyebrow">'+fmtDate()+' · 연속 '+streak()+'일</p>'+
    '<div class="dh-row"><h1 class="h1">오늘 공부할 것</h1>'+
      '<span class="dh-count'+(allDone?' on':'')+'">'+doneN+'<i>/'+total+'</i></span></div>'+
    '<div class="dh-meta"><div class="ds-bar"><i style="width:'+pct+'%"></i></div>'+
      '<p class="dh-cap">'+(allDone? '<b>오늘 몫은 끝냈어요</b>' : '남은 '+Math.max(0,total-doneN)+'건 · 약 '+leftM+'분')+'</p></div>'+
  '</div>';

  const c1='<article class="act rx'+(it.rx.done?' done':'')+'">'+
    '<div class="act-top"><span class="act-no">1</span><span class="act-kick">오늘의 30처방</span>'+
      '<span class="act-time">'+ic('clock',11)+'15분</span>'+
      '<button class="act-check'+(it.rx.done?' on':'')+'" data-act="daycheck" data-id="rx" aria-label="오늘의 30처방 완료 표시">'+ic('check',13)+'</button></div>'+
    '<div class="act-title">'+esc(it.f.name)+'<span class="han">'+esc(it.f.hanja)+'</span></div>'+
    '<div class="act-sub">'+esc(it.f.signs[0])+' · 사례 '+it.l.no+' '+esc(String(it.l.title).split(':')[0])+'</div>'+
    '<div class="act-foot">'+
      '<button class="btn btn-pri btn-sm" data-act="go" data-to="f/'+it.f.id+'">공부하기'+ic('chev',13)+'</button>'+
      '<button class="act-link" data-act="go" data-to="l/'+it.l.id+'">사례 강의</button>'+
    '</div></article>';

  const gs=gateState(it.hit.step);
  const c2='<article class="act yt'+(it.yt.done?' done':'')+'">'+
    '<div class="act-top"><span class="act-no">2</span><span class="act-kick">오늘의 한의학 강의</span>'+
      '<span class="act-time">'+ic('clock',11)+it.yt.mins+'분</span>'+
      '<button class="act-check'+(it.yt.done?' on':'')+'" data-act="daycheck" data-id="yt" aria-label="오늘의 한의학 강의 완료 표시">'+ic('check',13)+'</button></div>'+
    '<div class="act-title">'+esc(it.hit.step.title)+'</div>'+
    '<div class="act-sub">트랙 '+(it.hit.track.no+1)+' · '+esc(it.hit.track.title)+' · 영상 '+it.yt.n+'편 · '+
      (gs.pass?'3문항 통과':'3문항 '+gs.n+'/'+gs.qs.length)+'</div>'+
    '<div class="act-foot">'+
      '<button class="btn btn-sm" style="background:#b91c1c;border-color:#b91c1c;color:#fff" data-act="go" data-to="y/'+it.hit.step.id+'">강의 보기'+ic('chev',13)+'</button>'+
      '<button class="act-link" data-act="go" data-to="yt">커리큘럼</button>'+
    '</div></article>';

  const c3='<article class="act trn'+(it.train.done?' done':'')+'">'+
    '<div class="act-top"><span class="act-no">3</span><span class="act-kick">오늘의 실전</span>'+
      '<span class="act-time">'+ic('clock',11)+rec.mins+'분</span>'+
      '<button class="act-check'+(it.train.done?' on':'')+'" data-act="daycheck" data-id="train" aria-label="오늘의 실전 완료 표시">'+ic('check',13)+'</button></div>'+
    '<div class="act-title">'+esc(rec.name)+'</div>'+
    '<div class="act-sub">'+esc(rec.desc)+'</div>'+
    '<div class="act-foot">'+
      '<button class="btn btn-sm" style="background:#7c3aed;border-color:#7c3aed;color:#fff" data-act="go" data-to="'+rec.to+'">시작하기'+ic('chev',13)+'</button>'+
      '<button class="act-link" data-act="go" data-to="rx/t">전체 훈련</button>'+
    '</div></article>';

  const c4='<article class="act rev'+(it.rev.done?' done':'')+'">'+
    '<div class="act-top"><span class="act-no">4</span><span class="act-kick">오늘의 복습</span>'+
      '<span class="act-time">'+ic('clock',11)+(it.due.length? it.due.length+'건' : '없음')+'</span>'+
      '<button class="act-check'+(it.rev.done?' on':'')+'" data-act="daycheck" data-id="rev" aria-label="오늘의 복습 완료 표시">'+ic('check',13)+'</button></div>'+
    '<div class="act-title">'+(it.due.length? '기억 되살리기 '+it.due.length+'건' : '복습은 비어 있어요')+'</div>'+
    homeRevRows()+
    '<div class="act-foot">'+
      '<button class="btn btn-sm" style="background:#1d4ed8;border-color:#1d4ed8;color:#fff" data-act="go" data-to="review">'+(it.due.length?'바로 복습':'복습 노트')+ic('chev',13)+'</button>'+
      '<button class="act-link" data-act="go" data-to="t/quiz">1분 체크</button>'+
    '</div></article>';

  return '<div class="main">'+head+c1+c2+c3+c4+
    '<div class="section-t"><h2>두 기둥 진도</h2><span class="tiny muted">전체</span></div>'+
    '<div class="miniprog">'+
      '<div class="mp-row"><span class="mp-lab">30처방</span><span class="mp-bar"><i style="width:'+rxPct+'%"></i></span>'+
        '<span class="mp-num">'+seen+'/'+F.length+' · 강의 '+ld+'/'+LECTURES.length+'</span><span class="mp-pct">'+rxPct+'%</span></div>'+
      '<div class="mp-row yt"><span class="mp-lab">한의학 강의</span><span class="mp-bar"><i style="width:'+ypct+'%"></i></span>'+
        '<span class="mp-num">'+yp.done+'/'+yp.total+' 스텝</span><span class="mp-pct">'+ypct+'%</span></div>'+
    '</div>'+
    '<div class="quick">'+
      '<button class="qk" data-act="go" data-to="rx">30처방 전체</button>'+
      '<button class="qk" data-act="go" data-to="rx/h">약징 사전</button>'+
      '<button class="qk" data-act="go" data-to="rx/t">훈련</button>'+
      '<button class="qk" data-act="go" data-to="yt">커리큘럼</button>'+
    '</div>'+
  '</div>';
}

/* ===== 2안 · 오늘의 블록 보드 ===== */
function boardRevList(){
  const due=dueList();
  if(!due.length){
    return '<div class="revnone">'+ic('check',15)+'<div><b>오늘 복습은 없어요</b><span>'+esc(nextDueText())+'</span></div></div>';
  }
  return '<div class="revlist">'+due.slice(0,6).map(key=>{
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
      (open? '<div class="ri-ans">'+r.a+'</div>' : '')+
      '<div class="ri-act">'+
        '<button class="ri-b no" data-act="revq" data-id="'+id+'" data-ok="0">'+ic('x',12)+'다시 볼래요</button>'+
        '<button class="ri-b yes" data-act="revq" data-id="'+id+'" data-ok="1">'+ic('check',12)+'기억함</button>'+
      '</div>'+
    '</div>';
  }).join('')+'</div>'+
  (due.length>6?'<p class="hint" style="margin:8px 2px 0">외 '+(due.length-6)+'건은 복습 탭에서 이어서</p>':'')+
  '<p class="hint" style="margin:8px 2px 0">이름을 누르면 답이 펼쳐져요. 기억함은 1·3·7·21·45일 뒤로 넘어갑니다.</p>';
}

function miniQ(){
  const mode=(S.ui&&S.ui.mini)||'case';
  const seed=daySeed();
  if(mode==='herb'){
    const h=HERBS[seed%HERBS.length];
    const others=seededShuffle(HERBS.filter(x=>x.name!==h.name), seed+31).slice(0,3).map(x=>x.name);
    const opts=seededShuffle([h.name].concat(others), seed+77);
    return { mode:'herb', q:h.jing.split('. ')[0], stem:'약징 — 이 설명에 해당하는 본초는?', opts:opts, ans:opts.indexOf(h.name),
             why:h.effect+' · '+h.nature+' '+h.flavor+' · '+h.meridian, to:'h/'+encodeURIComponent(h.name), toLabel:'약징 카드' };
  }
  const q=QUIZ[seed%QUIZ.length];
  const cs=q.caseId?CASES.find(c=>c.id===q.caseId):null;
  return { mode:'case', q:q.q, stem:cs?('케이스 '+cs.no+' · '+cs.title+' — '+cs.stem):'', opts:q.opts, ans:q.ans, why:q.why,
           to:(q.ref&&FB[q.ref])?'f/'+q.ref:'', toLabel:'처방 노트' };
}
function miniCard(){
  const mq=miniQ();
  const rec=(S.mini&&S.mini.date===todayISO()&&S.mini.mode===mq.mode)?S.mini:null;
  const picked=rec?rec.pick:null;
  const ok=picked===mq.ans;
  return '<section class="mini">'+
    '<div class="mini-h"><span class="mini-k">'+ic('brain',13)+'1분 이해도 체크</span>'+
      '<span class="mini-seg">'+
        '<button class="'+(mq.mode==='case'?'on':'')+'" data-act="minimode" data-id="case">케이스</button>'+
        '<button class="'+(mq.mode==='herb'?'on':'')+'" data-act="minimode" data-id="herb">약징</button>'+
      '</span></div>'+
    (mq.stem?'<p class="mini-stem">'+esc(mq.stem)+'</p>':'')+
    '<p class="mini-q">'+esc(mq.q)+'</p>'+
    '<div class="mini-opts">'+mq.opts.map((o,i)=>{
      let cls='mo';
      if(picked!=null){ if(i===mq.ans) cls+=' right'; else if(i===picked) cls+=' wrong'; }
      return '<button class="'+cls+'" data-act="minipick" data-id="'+i+'"'+(picked!=null?' disabled':'')+'>'+
        '<span class="mol">'+String.fromCharCode(65+i)+'</span><span>'+esc(o)+'</span></button>';
    }).join('')+'</div>'+
    (picked!=null? '<div class="mini-exp'+(ok?'':' bad')+'"><b>'+ic(ok?'check':'alert',11)+(ok?'정답':'다시 볼 지점')+'</b>'+esc(mq.why)+
      (mq.to?'<button class="mini-link" data-act="go" data-to="'+mq.to+'">'+mq.toLabel+' 열기 '+ic('chev',11)+'</button>':'')+'</div>' : '')+
  '</section>';
}

function viewHomeBoard(){
  const it=planItems();
  const seen=rxSeen(), ld=lessonsDone();
  const rxPct=Math.round((seen+ld)/(F.length+LECTURES.length)*100);
  const yp=ytProgress(), ypct=pctOf(yp.done,yp.total);
  const no=stepNo(it.hit.step.title);
  const rec=it.rec;
  const totalMins=15+it.yt.mins;
  const hero='<section class="focus">'+
    '<div class="focus-h"><span class="fh-k">오늘의 집중</span><span class="fh-m">약 '+totalMins+'분</span></div>'+
    '<div class="focus-g">'+
      '<button class="ftile rx" data-act="go" data-to="f/'+it.f.id+'">'+
        '<span class="ft-ico">'+ic('leaf',15)+'</span>'+
        '<span class="ft-lab">오늘의 30처방 · 사례 '+it.l.no+'</span>'+
        '<span class="ft-name">'+esc(it.f.name)+'</span>'+
        '<span class="ft-meta">'+esc(it.f.signs[0])+' · 15분</span>'+
        (it.rx.done?'<span class="ft-done">'+ic('check',9)+'완료</span>':'')+
      '</button>'+
      '<button class="ftile yt" data-act="go" data-to="y/'+it.hit.step.id+'">'+
        '<span class="ft-ico">'+ic('play',12)+'</span>'+
        '<span class="ft-lab">오늘의 한의학 강의'+(no?' · Step '+no:'')+'</span>'+
        '<span class="ft-name">'+esc(stepShort(it.hit.step.title))+'</span>'+
        '<span class="ft-meta">영상 '+it.yt.n+'편 · '+it.yt.mins+'분</span>'+
        (it.yt.done?'<span class="ft-done">'+ic('check',9)+'완료</span>':'')+
      '</button>'+
    '</div>'+
    '<div class="focus-f">'+ic('flame',11)+'연속 '+streak()+'일 · 오늘 복습 '+(it.due.length?(it.due.length+'건'):'없음')+'</div>'+
  '</section>';

  const trainCard='<button class="trcard" data-act="go" data-to="'+rec.to+'">'+
      '<span class="trcard-ico">'+ic('flame',16)+'</span>'+
      '<span class="trcard-b"><span class="trcard-k">오늘의 추천 · '+esc(rec.tag)+'</span>'+
        '<b>'+esc(rec.name)+'</b><span class="trcard-d">'+esc(rec.desc)+'</span></span>'+
      '<span class="trcard-go">'+ic('chev',15)+'</span>'+
    '</button>'+
    '<div class="trchiprow">'+
      '<button class="qk" data-act="go" data-to="t/counter">카운터</button>'+
      '<button class="qk" data-act="go" data-to="t/lego">레고 조립</button>'+
      '<button class="qk" data-act="go" data-to="t/explain">한 줄 설명</button>'+
      '<button class="qk" data-act="go" data-to="rx/t">전체 훈련</button>'+
    '</div>';

  return '<div class="main">'+
    '<div class="boardhead"><p class="eyebrow">'+fmtDate()+'</p><h1 class="h1">오늘의 블록<small>집중 → 실전 → 복습, 세 블록이면 오늘 몫</small></h1></div>'+
    hero+
    '<div class="blk-h"><span class="blk-n">BLOCK 2</span><h2>오늘의 실전</h2><span>'+esc(rec.tag)+'</span></div>'+
    trainCard+
    '<div class="blk-h"><span class="blk-n">BLOCK 3</span><h2>오늘의 복습</h2><span>'+(it.due.length? it.due.length+'건 · 오답 + 되살리기':'없음')+'</span></div>'+
    boardRevList()+
    '<div class="blk-h"><span class="blk-n">BLOCK 4</span><h2>마무리 1분</h2><span>한 문제</span></div>'+
    miniCard()+
    '<div class="blk-h"><span class="blk-n">전체</span><h2>두 기둥 진도</h2></div>'+
    '<div class="progcard">'+
      '<div class="mp-row"><span class="mp-lab">30처방</span><span class="mp-bar"><i style="width:'+rxPct+'%"></i></span>'+
        '<span class="mp-num">'+seen+'/'+F.length+' · 강의 '+ld+'/'+LECTURES.length+'</span><span class="mp-pct">'+rxPct+'%</span></div>'+
      '<div class="mp-row yt"><span class="mp-lab">한의학 강의</span><span class="mp-bar"><i style="width:'+ypct+'%"></i></span>'+
        '<span class="mp-num">'+yp.done+'/'+yp.total+' 스텝</span><span class="mp-pct">'+ypct+'%</span></div>'+
      '<div class="pc-foot">'+
        '<button class="qk" data-act="go" data-to="rx">30처방 전체</button>'+
        '<button class="qk" data-act="go" data-to="yt">커리큘럼</button>'+
      '</div>'+
    '</div>'+
  '</div>';
}
