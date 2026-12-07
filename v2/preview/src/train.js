/* ===== 한약 공부방 v2 preview · 훈련 · 복습 · 약징 퀴즈 ===== */

function viewTrainMenu(){
  const wrong=wrongIds().length, due=dueList().length;
  const weak=Object.keys(S.cards).filter(k=>S.cards[k]&&!S.cards[k].ok).length;
  const rec=trainRec();
  return '<div class="listcount"><h3>실전 훈련</h3><span>읽은 것을 꺼내 쓰기</span></div>'+
    '<button class="train-rec" data-act="go" data-to="'+rec.to+'">'+
      '<span class="tr-k">'+ic('flame',11)+'오늘의 추천</span>'+
      '<span class="tr-name">'+esc(rec.name)+'</span>'+
      '<span class="tr-desc">'+esc(rec.desc)+'</span>'+
      '<span class="tr-go">시작 · 약 '+rec.mins+'분 '+ic('chev',12)+'</span>'+
    '</button>'+
    '<div class="section-t" style="margin-top:16px"><h2>한의학 강의 실전</h2><span class="tiny muted">카운터·조립·설명</span></div>'+
    '<div class="train-grid">'+
      '<button class="train-card" data-act="go" data-to="t/counter"><span class="ti">'+ic('talk',17)+'</span><b>카운터 손님 시뮬</b><span>손님 호소 → 처방·OTC 선택 + 복약지도 한 줄</span><span class="n">'+COUNTER.length+'상황</span></button>'+
      '<button class="train-card" data-act="go" data-to="t/lego"><span class="ti">'+ic('layers',17)+'</span><b>레고 조립 퍼즐</b><span>기본방에서 빼고 더해 다른 처방으로</span><span class="n">'+LEGO.length+'문제</span></button>'+
      '<button class="train-card" data-act="go" data-to="t/explain"><span class="ti">'+ic('pen',17)+'</span><b>한 줄 내 말로 설명</b><span>내 문장으로 쓰면 모범 설명과 비교</span><span class="n">'+EXPLAIN.length+'주제</span></button>'+
      '<button class="train-card" data-act="go" data-to="yt/cur"><span class="ti">'+ic('play',17)+'</span><b>스텝 3문항 통과</b><span>한의학 강의 스텝 완료 전에 3문항 검증</span><span class="n">34스텝</span></button>'+
    '</div>'+
    '<div class="section-t"><h2>30처방 전용 실전</h2><span class="tiny muted">문진·재진·감별·약징</span></div>'+
    '<div class="train-grid">'+
      '<button class="train-card" data-act="go" data-to="t/sx"><span class="ti">'+ic('talk',17)+'</span><b>문진 역추적</b><span>증상을 고르면 축과 후보 처방으로 좁혀져요</span></button>'+
      '<button class="train-card" data-act="go" data-to="t/reaction"><span class="ti">'+ic('pulse',17)+'</span><b>재진 반응</b><span>복용 후 반응으로 계속·조정·중단 판단</span></button>'+
      '<button class="train-card" data-act="go" data-to="t/card"><span class="ti">'+ic('layers',17)+'</span><b>플래시카드</b><span>약재·구성·증상 세트 뒤집어 외우기</span>'+(weak?'<span class="n">헷갈림 '+weak+'</span>':'')+'</button>'+
      '<button class="train-card" data-act="go" data-to="t/hq"><span class="ti">'+ic('brain',17)+'</span><b>약징 퀴즈</b><span>약징 설명만 보고 본초 맞히기</span><span class="n">10문항</span></button>'+
      '<button class="train-card wide" data-act="go" data-to="t/quiz"><span class="ti">'+ic('clip',17)+'</span><span class="tw"><b>케이스 퀴즈</b><span>축 → 처방 → 기간 → 금기 4단계</span></span><span class="n">'+QUIZ.length+'문항</span></button>'+
      '<button class="train-card wide" data-act="pairs"><span class="ti">'+ic('scale',17)+'</span><span class="tw"><b>처방 1:1 감별</b><span>두 처방을 나란히 놓고 표지·문진·함정 비교</span></span><span class="n">'+PAIRS.length+'쌍</span></button>'+
      '<button class="train-card wide" data-act="go" data-to="t/wrong"><span class="ti">'+ic('alert',17)+'</span><span class="tw"><b>오답 노트</b><span>'+(wrong?'틀린 '+wrong+'문항 · 해설 다시 보기':'아직 틀린 문제가 없어요')+'</span></span>'+(wrong?'<span class="n">'+wrong+'</span>':ic('chev',16))+'</button>'+
      '<button class="train-card wide" data-act="go" data-to="review"><span class="ti">'+ic('calendar',17)+'</span><span class="tw"><b>오늘의 복습</b><span>'+(due?due+'개 대기 — 오답 + 되살이기':'대기 중인 복습이 없어요')+'</span></span>'+(due?'<span class="badge">'+due+'</span>':ic('chev',16))+'</button>'+
    '</div>'+
    '<p class="hint" style="margin:11px 2px 2px">맞힌 것도 1·3·7·21·45일 주기로 다시 꺼내고, 틀린 것은 오늘 복습으로 바로 올립니다.</p>';
}

function viewTrain(sub){
  const modes={sx:'문진 역추적',reaction:'재진 반응',card:'플래시카드',quiz:'케이스 퀴즈',wrong:'오답 노트',hq:'약징 퀴즈',
    counter:'카운터 손님 시뮬',lego:'레고 조립 퍼즐',explain:'한 줄 내 말로 설명'};
  if(!sub||!modes[sub]) return viewRx('t');
  let body='';
  if(sub==='sx') body=renderSX();
  else if(sub==='reaction') body=renderReaction();
  else if(sub==='card') body=renderCards();
  else if(sub==='quiz') body=renderQuiz();
  else if(sub==='wrong') body=renderWrong();
  else if(sub==='counter') body=viewCounter();
  else if(sub==='lego') body=viewLego();
  else if(sub==='explain') body=viewExplain();
  else body=renderHq();
  return topbar(modes[sub], true)+'<div class="main" id="trainbody">'+body+'<div style="height:8px"></div></div>';
}

/* ---------- 문진 역추적 ---------- */
function renderSX(){
  const sel=SYMPTOMS.filter(s=>ui.sx.has(s.id));
  const axes={}; const scores={}; const hit={};
  sel.forEach(s=>{ axes[s.axis]=(axes[s.axis]||0)+1; Object.entries(s.w).forEach(([fid,w])=>{ scores[fid]=(scores[fid]||0)+w; (hit[fid]=hit[fid]||[]).push(s.t); }); });
  const cands=Object.entries(scores).sort((a,b)=>b[1]-a[1]).slice(0,3);
  const maxAxis=Math.max(1,...Object.values(axes));
  const out='<div class="listcount"><h3>환자가 말하는 증상을 고르세요</h3><span>'+ui.sx.size+'개 선택</span></div>'+
    '<p class="hint" style="margin:0 2px 9px">2~5개면 충분해요. 축 점수와 후보 처방이 함께 좁혀집니다.</p>'+
    '<div style="display:flex;gap:6px"><button class="btn btn-ghost btn-sm" style="flex:1" data-act="sxreset">선택 비우기</button></div>'+
    AXES.map(a=>{
      const ss=SYMPTOMS.filter(s=>s.axis===a.id);
      return '<div class="sym-group"><div class="gh">'+esc(a.label)+' <span>· '+esc(a.q)+'</span></div><div class="sym-chips">'+
        ss.map(s=>'<button class="sym '+(ui.sx.has(s.id)?'on':'')+'" data-act="syt" data-id="'+s.id+'">'+esc(s.t)+'</button>').join('')+'</div></div>';
    }).join('')+
    (sel.length? '<div style="margin-top:16px"><div class="listcount"><h3>축 점수</h3><span>증상이 가리키는 축</span></div>'+
      AXES.filter(a=>axes[a.id]).sort((x,y)=>(axes[y.id]||0)-(axes[x.id]||0)).map(a=>
        '<div class="score-row"><span class="sl">'+esc(a.label)+'</span><span class="sb"><i style="width:'+Math.round((axes[a.id]||0)/maxAxis*100)+'%"></i></span><span class="sv">'+axes[a.id]+'</span></div>').join('')+
      '<div class="listcount"><h3>후보 처방</h3><span>가중치 순</span></div>'+
      cands.map(([fid,w])=>{ const f=FB[fid]; if(!f) return '';
        return '<button class="cand" data-act="go" data-to="f/'+fid+'"><span class="ct">'+esc(f.name)+'<span class="badge gray">'+esc(AXIS_BY_ID[f.axis].label)+'</span><span class="badge">일치 '+hit[fid].length+'</span></span>'+
          '<p class="why">'+esc(f.signs[0])+'<br>맞은 증상 — '+esc(hit[fid].slice(0,3).join(' · '))+'</p></button>';
      }).join('')+
      '<p class="hint" style="margin-top:9px">후보는 좁히기용입니다. 마지막은 감별 문진과 금기로 결정하세요.</p></div>'
      : '');
  return out;
}

/* ---------- 재진 반응 ---------- */
function renderReaction(){
  const r=REACTIONS[ui.rIdx%REACTIONS.length];
  const f=FB[r.fid];
  const picked=ui.rPicked;
  const ok=picked===r.answer;
  const label={keep:'그대로 계속',adjust:'감량 · 가감',stop:'중단 · 전환'};
  return '<div class="listcount"><h3>'+esc(f.name)+' 복용 '+esc(r.day)+'째</h3><span>'+(ui.rIdx+1)+' / '+REACTIONS.length+'</span></div>'+
    '<div class="stepdots">'+REACTIONS.map((x,i)=>'<i class="'+(i<=ui.rIdx?'on':'')+'"></i>').join('')+'</div>'+
    '<div class="stem" style="margin-top:12px"><b>'+esc(f.name)+'</b> 복용 '+esc(r.day)+'째 — '+esc(r.report)+'</div>'+
    '<p class="hint" style="margin:10px 2px">어떻게 판단하시겠어요?</p>'+
    ['keep','adjust','stop'].map((k,i)=>{
      let cls='opt';
      if(picked){ if(k===r.answer) cls+=' right'; else if(k===picked) cls+=' wrong'; }
      return '<button class="'+cls+'" data-act="react" data-id="'+k+'" '+(picked?'disabled':'')+' style="margin-bottom:7px">'+
        '<span class="ol">'+String.fromCharCode(65+i)+'</span><span>'+label[k]+'</span><span class="om">'+ic(k===r.answer?'check':'x',15)+'</span></button>';
    }).join('')+
    (picked? '<div class="exp '+(ok?'':'bad')+'"><div class="eh">'+ic(ok?'check':'alert',13)+(ok?'정답':'다시 볼 지점')+' · 왜 그런가</div>'+esc(r.why)+'</div>'+
      '<div class="qfoot"><button class="btn btn-ghost" data-act="back">목록</button><button class="btn btn-pri" data-act="rnext">다음 상황 '+ic('chev',14)+'</button></div>' : '');
}

/* ---------- 플래시카드 ---------- */
function renderCards(){
  if(!ui.deck) ui.deck=CARDS.slice();
  if(!ui.deck.length) ui.deck=CARDS.slice();
  if(ui.dIdx>=ui.deck.length){
    return '<div class="card done-card"><div class="d-ico">'+ic('check',26)+'</div><h3>'+ui.deck.length+'장 끝</h3><p>헷갈린 카드는 복습 큐에서 다시 만나요.</p>'+
      '<button class="btn btn-pri btn-block" style="margin-top:14px" data-act="cdeck">새로 섞어서 다시</button></div>';
  }
  const c=ui.deck[ui.dIdx];
  return '<div class="listcount"><h3>플래시카드</h3><span>'+(ui.dIdx+1)+' / '+ui.deck.length+' · '+esc(c.tag)+'</span></div>'+
    '<button class="flash" data-act="flip">'+
      '<span class="flash-k">'+esc(c.tag)+'</span>'+
      '<span class="flash-q">'+esc(c.front)+'</span>'+
      (ui.flipped? '<span class="flash-a">'+esc(c.back)+'</span>' : '<span class="flash-hint">눌러서 답 보기</span>')+
    '</button>'+
    (ui.flipped? '<div class="flash-foot"><button class="btn btn-ghost" data-act="cardno">'+ic('x',15)+' 헷갈려요</button><button class="btn btn-pri" data-act="cardyes">'+ic('check',15)+' 알아요</button></div>'
      : '<div class="flash-foot"><button class="btn btn-soft btn-block" data-act="flip">답 보기</button></div>')+
    '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn btn-ghost" style="flex:1" data-act="cdeck">섞기</button><button class="btn btn-ghost" style="flex:1" data-act="back">훈련 목록</button></div>'+
    '<p class="hint" style="margin-top:11px">‘헷갈려요’는 복습 큐에 넣어 1·3·7·21일 뒤 다시 만나게 해요.</p>';
}

/* ---------- 케이스 퀴즈 ---------- */
function quizQueue(){
  if(ui.qQueue) return ui.qQueue;
  if(ui.qFilter==='wrong') ui.qQueue=QUIZ.filter(q=>S.quiz[q.id]&&!S.quiz[q.id].ok);
  else ui.qQueue=QUIZ.slice();
  return ui.qQueue;
}
function quizAnswerHtml(q,picked,isLast){
  const ok=picked===q.ans;
  return '<div class="exp '+(ok?'':'bad')+'"><div class="eh">'+ic(ok?'check':'alert',13)+(ok?'정답':'오답')+' · 해설</div>'+esc(q.why)+
    (q.ref&&FB[q.ref]?'<div style="margin-top:7px"><button class="badge" style="border:0" data-act="go" data-to="f/'+q.ref+'">'+esc(FB[q.ref].name)+' 노트 열기 '+ic('chev',11)+'</button></div>':'')+'</div>'+
    '<div class="qfoot"><button class="btn btn-pri" data-act="qnext">'+(isLast?'결과 보기':'다음 문제')+' '+ic('chev',14)+'</button></div>';
}
function renderQuiz(){
  const queue=quizQueue();
  if(!queue.length){
    return '<div class="card done-card"><div class="d-ico">'+ic('check',26)+'</div><h3>해당 문제가 없어요</h3><p>오답이 없거나 조건에 맞는 문제가 없습니다.</p>'+
      '<button class="btn btn-pri btn-block" style="margin-top:14px" data-act="qrestart">전체 문제 보기</button></div>';
  }
  if(ui.qPos>=queue.length){
    const done=queue.filter(q=>S.quiz[q.id]).length;
    const ok=queue.filter(q=>S.quiz[q.id]&&S.quiz[q.id].ok).length;
    return '<div class="card done-card"><div class="d-ico">'+ic('check',26)+'</div><h3>'+queue.length+'문항 끝</h3><p>정답 '+ok+' / '+done+(done?' · '+Math.round(ok/done*100)+'%':'')+'</p>'+
      '<div class="qfoot" style="margin-top:14px"><button class="btn btn-soft" data-act="qrestart">처음부터</button><button class="btn btn-pri" data-act="qwrong" '+(wrongIds().length?'':'disabled')+'>오답 다시 풀기</button></div>'+
      '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-act="back">훈련 목록</button></div>';
  }
  const q=queue[ui.qPos];
  const cs=q.caseId? CASES.find(c=>c.id===q.caseId):null;
  const picked=ui.qPicked, answered=picked!=null, isLast=ui.qPos>=queue.length-1;
  return '<div class="listcount"><h3>'+(cs?'케이스 '+cs.no:'문제')+'</h3><span>'+(ui.qPos+1)+' / '+queue.length+'</span></div>'+
    (cs? '<div class="stem"><b>'+esc(cs.title)+'</b><br>'+esc(cs.stem)+'</div><div class="stepdots">'+[1,2,3,4].map(n=>'<i class="'+(n<=(q.step||0)?'on':'')+'"></i>').join('')+'</div>':'')+
    '<section class="card qcard"><div><span class="qn">'+esc(q.cat||q.stepLabel||'문제')+'</span></div>'+
      '<p class="qtext">'+esc(q.q)+'</p>'+
      '<div class="opts'+(answered?' locked':'')+'">'+q.opts.map((o,i)=>{
        let cls='opt';
        if(answered){ if(i===q.ans) cls+=' right'; else if(i===picked) cls+=' wrong'; }
        return '<button class="'+cls+'" data-act="qopt" data-id="'+i+'" '+(answered?'disabled':'')+'>'+
          '<span class="ol">'+String.fromCharCode(65+i)+'</span><span>'+esc(o)+'</span><span class="om">'+ic(i===q.ans?'check':'x',15)+'</span></button>';
      }).join('')+'</div>'+
      (answered? quizAnswerHtml(q,picked,isLast):'')+
    '</section>'+
    '<button class="btn btn-ghost btn-block" style="margin-top:10px" data-act="back">훈련 목록</button>';
}
function answerQuiz(btn){
  const queue=quizQueue(); const q=queue[ui.qPos]; if(!q||ui.qPicked!=null) return;
  const picked=+btn.dataset.id;
  ui.qPicked=picked;
  S.quiz[q.id]={pick:picked, ok:picked===q.ans, at:todayISO()};
  markStudy(); save();
  const y=window.scrollY;
  const opts=btn.closest('.opts');
  if(opts){
    opts.classList.add('locked');
    Array.prototype.forEach.call(opts.querySelectorAll('.opt'),(b,i)=>{
      b.disabled=true;
      if(i===q.ans) b.classList.add('right');
      else if(i===picked) b.classList.add('wrong');
    });
    const card=btn.closest('.qcard');
    const tpl=document.createElement('div');
    tpl.innerHTML=quizAnswerHtml(q,picked,ui.qPos>=queue.length-1);
    while(tpl.firstChild) card.appendChild(tpl.firstChild);
  } else { route(); return; }
  window.scrollTo({top:y});
}

/* ---------- 오답 노트 ---------- */
function renderWrong(){
  const ids=wrongIds(); const qs=QUIZ.filter(q=>ids.includes(q.id));
  return '<div class="listcount"><h3>오답 노트</h3><span>'+qs.length+'문항</span></div>'+
    (qs.length? qs.map(q=>{
      const cs=q.caseId?CASES.find(c=>c.id===q.caseId):null;
      return '<div class="card" style="padding:12px 13px;margin-bottom:8px">'+
        '<div class="rowbadges" style="margin:0"><span class="badge rose">'+esc(q.cat||q.stepLabel)+'</span>'+(cs?'<span class="badge gray">케이스 '+cs.no+'</span>':'')+'</div>'+
        '<p style="margin:7px 0 0;font-size:13px;font-weight:750;line-height:1.5">'+esc(q.q)+'</p>'+
        '<p class="hint" style="margin-top:6px"><b>정답</b> '+esc(q.opts[q.ans])+'</p>'+
        '<p class="hint" style="margin-top:4px">'+esc(q.why)+'</p>'+
        '<div style="display:flex;gap:7px;margin-top:8px"><button class="btn btn-ghost btn-xs" style="flex:1" data-act="retry" data-id="'+q.id+'">다시 풀기</button>'+
        '<button class="btn btn-soft btn-xs" style="flex:1" data-act="addrev" data-id="q:'+q.id+'">복습 큐에 넣기</button></div></div>';
    }).join('')
    : '<div class="empty">'+ic('check',22)+'<div style="margin-top:8px">틀린 문제가 없어요</div></div>')+
    '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-act="back">훈련 목록</button>';
}

/* ---------- 약징 퀴즈 ---------- */
function hqBuild(){
  const pool=shuffle(HERBS).slice(0,10);
  return pool.map((h,i)=>{
    const others=shuffle(HERBS.filter(x=>x.name!==h.name)).slice(0,3).map(x=>x.name);
    const opts=shuffle([h.name,...others]);
    const jing=h.jing.split('. ')[0];
    return { id:'hq'+i, h, q:jing, opts, ans:opts.indexOf(h.name) };
  });
}
function hqQueue(){ if(!ui.hqList) ui.hqList=hqBuild(); return ui.hqList; }
function renderHq(){
  const list=hqQueue();
  if(ui.hqPos>=list.length){
    const ok=list.filter((x,i)=>S.cards['hq'+i]&&S.cards['hq'+i].ok).length;
    return '<div class="card done-card"><div class="d-ico">'+ic('leaf',24)+'</div><h3>약징 10문항 끝</h3><p>정답 '+ok+' / '+list.length+'</p>'+
      '<button class="btn btn-pri btn-block" style="margin-top:14px" data-act="hqrestart">새 문제로 다시</button>'+
      '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-act="go" data-to="herbs">약징 사전</button></div>';
  }
  const item=list[ui.hqPos]; const picked=ui.hqPicked;
  const answered=picked!=null;
  const ok=picked===item.ans;
  return '<div class="listcount"><h3>약징 퀴즈</h3><span>'+(ui.hqPos+1)+' / '+list.length+'</span></div>'+
    '<section class="card qcard"><div><span class="qn">약징 → 본초</span></div>'+
      '<p class="qtext">'+esc(item.q)+'</p>'+
      '<p class="hint" style="margin-top:7px">이 약징에 해당하는 본초는?</p>'+
      '<div class="opts">'+item.opts.map((o,i)=>{
        let cls='opt';
        if(answered){ if(i===item.ans) cls+=' right'; else if(i===picked) cls+=' wrong'; }
        return '<button class="'+cls+'" data-act="hqopt" data-id="'+i+'" '+(answered?'disabled':'')+'>'+
          '<span class="ol">'+String.fromCharCode(65+i)+'</span><span>'+esc(o)+'</span><span class="om">'+ic(i===item.ans?'check':'x',15)+'</span></button>';
      }).join('')+'</div>'+
      (answered? '<div class="exp '+(ok?'':'bad')+'"><div class="eh">'+ic(ok?'check':'alert',13)+(ok?'정답':'오답')+' · '+esc(item.h.name)+'</div>'+
        esc(item.h.effect)+' · '+esc(item.h.nature)+' '+esc(item.h.flavor)+' · '+esc(item.h.meridian)+'<br>용량 '+esc(item.h.dose)+' — '+esc(item.h.caution)+
        '<div style="margin-top:8px"><button class="badge" style="border:0" data-act="go" data-to="h/'+encodeURIComponent(item.h.name)+'">약징 카드 열기 '+ic('chev',11)+'</button></div></div>'+
        '<div class="qfoot"><button class="btn btn-pri" data-act="hqnext">'+(ui.hqPos>=list.length-1?'결과 보기':'다음 문제')+' '+ic('chev',14)+'</button></div>':'')+
    '</section>'+
    '<button class="btn btn-ghost btn-block" style="margin-top:10px" data-act="go" data-to="herbs">약징 사전</button>';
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
  const pName = pill==='rx'? '30처방·약징' : pill==='yt'? '한의학강의' : '';
  if(!due.length){
    return topbar(pName? pName+' 복습':'오늘의 복습', false)+'<div class="main"><div class="card done-card"><div class="d-ico">'+ic('check',26)+'</div>'+
      '<h3>'+(pName? pName+' 복습은 비어 있어요' : '복습할 것이 없어요')+'</h3><p>'+esc(nextDueText())+'</p>'+
      '<button class="btn btn-ghost btn-block" style="margin-top:14px" data-act="go" data-to="'+(pill||'home')+'">'+(pill? '기둥으로 돌아가기':'홈으로')+'</button></div></div>';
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
      (ui.revShown? '<p class="rev-a">'+r.a+'</p>' : '<p class="hint" style="margin-top:10px">먼저 머릿속으로 답해 보세요 — 축, 표지, 구성 약재.</p>')+
    '</div>'+
    (ui.revShown? '<div class="flash-foot"><button class="btn btn-ghost" data-act="revno">'+ic('x',15)+' 헷갈려요</button><button class="btn btn-pri" data-act="revyes">'+ic('check',15)+' 기억났어요</button></div>'
      : '<button class="btn btn-pri btn-block" style="margin-top:11px" data-act="revshow">답 보기</button>')+
    '<div class="stage-note">'+['1일','3일','7일','21일','45일'].map((t,i)=>'<span class="'+(i===st?'on':'')+'">'+t+'</span>').join('')+'</div>'+
    '<button class="btn btn-ghost btn-block" style="margin-top:12px" data-act="go" data-to="'+(pill||'home')+'">'+(pill? '기둥으로 돌아가기':'나중에 하기')+'</button></div>';
}


/* ---------- 처방 1:1 감별 ---------- */
function pairName(x){ return typeof x==='string' ? (FB[x]?FB[x].name:x) : x.name; }
function openPairs(){
  openSheet('처방 1:1 감별', '<p class="hint" style="margin-bottom:6px">헷갈리는 두 처방을 한 줄 구별과 표로 비교합니다.</p>'+
    '<div>'+PAIRS.map(p=>'<button class="pairrow" data-act="pair" data-id="'+p.id+'"><span class="pt">'+esc(pairName(p.a))+' vs '+esc(pairName(p.b))+
      '<span class="ps">'+esc(p.one)+'</span></span>'+ic('chev',15)+'</button>').join('')+'</div>');
}
function openPair(id){
  const p=PAIRS.find(x=>x.id===id); if(!p) return;
  const an=pairName(p.a), bn=pairName(p.b);
  const a=typeof p.a==='string'?FB[p.a]:null, b=typeof p.b==='string'?FB[p.b]:null;
  openSheet(an+' vs '+bn,
    '<div class="matrix-one">'+esc(p.one)+'</div>'+
    '<div class="table-wrap" style="margin-top:10px"><table class="t4"><thead><tr><th></th><th>'+esc(an)+'</th><th>'+esc(bn)+'</th></tr></thead><tbody>'+
      p.rows.map(r=>'<tr><th>'+esc(r[0])+'</th><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td></tr>').join('')+'</tbody></table></div>'+
    '<div style="display:flex;gap:7px;margin-top:12px">'+
      (a?'<button class="btn btn-soft btn-sm" style="flex:1" data-act="go" data-to="f/'+a.id+'">'+esc(a.name)+' 노트</button>':'')+
      (b?'<button class="btn btn-soft btn-sm" style="flex:1" data-act="go" data-to="f/'+b.id+'">'+esc(b.name)+' 노트</button>':'')+
    '</div>'+
    '<p class="hint" style="margin-top:9px">30처방 밖의 비교 처방은 빈용 101처방 기준 구성입니다. 감별의 축만 가져가면 됩니다.</p>');
}
