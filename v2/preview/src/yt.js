/* ===== 한약 공부방 v2 preview · 유튜브 기둥 · 채널/기록 ===== */

function ytStepById(id){
  for(const t of CURRICULUM){ const st=t.steps.find(x=>x.id===id); if(st) return {track:t, step:st}; }
  return null;
}
function ytHead(){
  const pr=ytProgress(); const p=pctOf(pr.done,pr.total);
  return '<div class="pillarhead">'+
    '<p class="eyebrow">기둥 2 · 유튜브 강의</p>'+
    '<h1 class="h1" style="font-size:21px;margin-top:3px">한의학 강의 <span style="font-size:13px;font-weight:700;color:var(--muted)">@acupunctureclass</span></h1>'+
    '<div class="ph-meter"><span class="pc-bar yt"><i style="width:'+p+'%"></i></span>'+
      '<span class="pc-pct" style="color:#b91c1c">'+p+'%</span></div>'+
    '<p class="hint" style="margin-top:6px">6트랙 '+pr.total+'스텝 · '+pr.done+'/'+pr.total+' 완료 · 확인한 영상 '+ytVideos()+'편</p>'+
  '</div>';
}
function viewYt(sub){
  const tab = sub==='train' ? 'train' : sub==='cur' ? 'cur' : '';
  const body = tab==='train' ? viewYtTrain() : tab==='cur' ? viewYtCur() : viewYtDash();
  return topbar('한의학강의', false)+'<div class="tabbar">'+subTabs('yt',tab)+'</div>'+
    '<div class="main">'+ytHead()+body+'</div>';
}

/* ---------- 한의학강의 기둥 · 오늘 공부 (오늘의 강의 + 오늘 복습만) ---------- */
function ytTodayCard(it){
  const hit=it.hit, st=hit.step, tr=hit.track;
  const gs=gateState(st);
  const no=stepNo(st.title);
  return '<section class="tcd yt'+(it.yt.done?' done':'')+'">'+
    '<div class="tcd-h">'+
      '<span class="tcd-ico">'+ic('play',15)+'</span>'+
      '<span class="tcd-k">오늘의 강의</span>'+
      '<span class="tcd-sp">트랙 '+(tr.no+1)+' · '+esc(tr.title)+'</span>'+
      '<button class="tcd-check'+(it.yt.done?' on':'')+'" data-act="daycheck" data-id="yt" aria-label="오늘의 한의학 강의 완료 표시">'+ic('check',13)+'</button>'+
    '</div>'+
    '<p class="tcd-name">'+esc(stepShort(st.title))+'</p>'+
    '<p class="tcd-sub">영상 '+it.yt.n+'편 · '+it.yt.mins+'분 · 3문항 '+(gs.pass? '통과' : gs.n+'/'+gs.qs.length)+'</p>'+
    '<div class="tcd-foot">'+
      '<span class="tcd-min">'+(no? 'Step '+no : '다음 스텝')+'</span>'+
      '<button class="tcd-go yt" data-act="go" data-to="y/'+st.id+'">강의 보기'+ic('chev',12)+'</button>'+
    '</div>'+
  '</section>';
}
function viewYtDash(){
  const it=planItems();
  const due=pillarDue('yt');
  return (
    '<div class="sect-t"><h2>오늘 공부</h2><span>한의학 강의 · 약 '+it.yt.mins+'분</span></div>'+
    ytTodayCard(it)+
    '<div class="sect-t"><h2>오늘 복습</h2><span>'+(due.length? due.length+'건 · 한의학강의' : '없음')+'</span></div>'+
    revRows('yt')+revGoBtn('yt', due.length)+
    '<p class="hint" style="margin:12px 2px 0">오늘 복습에는 이 기둥에서 본 스텝이 1·3·7·21·45일 주기로 다시 나옵니다.</p>'
  );
}

/* ---------- 한의학강의 기둥 · 실전훈련 (한의학강의 전용만) ---------- */
function ytTrainItems(){
  return [
    {to:'t/lego',    i:'layers', t:'레고 조립 퍼즐', d:'기본방에서 빼고 더해 다른 처방으로 조립',  n:LEGO.length+'문제'},
    {to:'t/counter', i:'talk',   t:'카운터 손님 시뮬', d:'증상 호소 → 처방·OTC 선택 + 복약지도',    n:COUNTER.length+'상황'},
    {to:'t/explain', i:'pen',    t:'한 줄 내 말로 설명', d:'강의 핵심을 내 문장으로 정리해 비교',   n:EXPLAIN.length+'주제'},
    {to:'yt/cur',    i:'clip',   t:'스텝 3문항 통과제', d:'스텝을 완료로 넘기기 전에 3문항 검증',  n:ytProgress().total+'스텝'}
  ];
}
const YT_REC=[
  {to:'t/counter', t:'카운터 손님 시뮬',     d:'손님 호소를 듣고 처방·OTC와 복약지도를 골라 보세요', mins:4},
  {to:'t/lego',    t:'레고 조립 퍼즐',       d:'기본방에서 약재를 빼고 더해 새 처방을 만들어 보세요', mins:4},
  {to:'t/explain', t:'한 줄 내 말로 설명',   d:'강의 핵심을 내 문장 한 줄로 정리해 보세요',          mins:3}
];
const ytRec = () => YT_REC[daySeed()%YT_REC.length];
function viewYtTrain(){
  const pr=ytProgress(), rec=ytRec();
  return '<div class="sect-t"><h2>실전훈련</h2><span>한의학 강의 전용</span></div>'+
    '<p class="hint" style="margin:-2px 2px 11px">강의에서 본 원리를 손으로 꺼내 쓰는 연습입니다.</p>'+
    recBand(rec, 'yt')+
    '<div class="trg-grid">'+ytTrainItems().map(o=>trainCard(o,'yt')).join('')+'</div>'+
    '<a class="curch" href="'+YT_CH+'" target="_blank" rel="noopener">'+
      '<span class="curch-ico">'+ic('play',16)+'</span>'+
      '<span class="curch-b"><b>채널 열기</b><span>한의학 강의 · @acupunctureclass</span></span>'+ic('chev',14)+'</a>'+
    '<p class="hint" style="margin:12px 2px 0">3문항을 모두 맞혀야 스텝을 완료로 넘길 수 있습니다.</p>';
}

/* ---------- 커리큘럼 (6트랙 34스텝 · 스텝마다 완료 전 3문항) ---------- */
function viewYtCur(){
  const pr=ytProgress();
  return CURRICULUM.map(t=>{
    const d=t.steps.filter(st=>S.cur[st.id]&&S.cur[st.id].done).length;
    return '<div class="yt-track"><div class="yt-thead"><span class="tno">트랙 '+(t.no+1)+'</span><b>'+esc(t.title)+'</b><span>'+d+'/'+t.steps.length+'</span></div>'+
      '<p class="yt-desc">'+esc(t.desc)+'</p>'+
      '<div class="groupcard"><div class="list">'+t.steps.map((st,i)=>{
        const done=!!(S.cur[st.id]&&S.cur[st.id].done);
        const n=(st.links||[]).length+(st.cards||[]).length;
        const gs=gateState(st);
        return '<div class="yt-step '+(done?'done':'')+'">'+
          '<button class="yt-check '+(done?'on':'')+'" data-act="ytdone" data-id="'+st.id+'" aria-label="완료 표시">'+ic('check',12)+'</button>'+
          '<button class="txt" data-act="go" data-to="y/'+st.id+'" style="flex:1;min-width:0">'+
            '<span class="tt">'+esc(st.title)+'</span>'+
            '<span class="ss">'+esc(st.memo)+'</span>'+
            '<span class="ss" style="color:#94a3b8;margin-top:2px">'+n+'개 링크 · 3문항 '+(gs.pass?'통과':gs.n+'/'+gs.qs.length)+(st.note?' · 정리 노트':'')+'</span>'+
          '</button>'+ic('chev',15)+'</div>';
      }).join('')+'</div></div></div>';
  }).join('')+
  '<p class="hint" style="margin:14px 2px 2px">영상 링크는 2026-12-07에 채널에서 확인한 356편 목록에서 골랐습니다. 링크가 바뀌면 채널에서 제목으로 다시 찾아 주세요.</p>'+
  '<p class="hint" style="margin:6px 2px 2px">스텝을 완료로 표시하려면 3문항을 모두 맞혀야 합니다. 스텝을 열어 영상과 3문항을 함께 보세요.</p>';
}
function viewYtStep(id){
  const hit=ytStepById(id);
  if(!hit) return viewYt('cur');
  const t=hit.track, st=hit.step, done=!!(S.cur[st.id]&&S.cur[st.id].done);
  const note=st.note&&CUR_NOTES[st.note];
  const n=(st.links||[]).length+(st.cards||[]).length;
  return topbar('트랙 '+(t.no+1), true)+'<div class="main">'+
    '<div class="f-hero"><p class="eyebrow">트랙 '+(t.no+1)+' · '+esc(t.title)+'</p>'+
      '<h1 class="l-title" style="margin-top:5px">'+esc(st.title)+'</h1>'+
      '<div class="f-tags"><span class="badge gray">'+n+'개 링크</span>'+(st.cards&&st.cards.length?'<span class="badge">처방 카드 '+st.cards.length+'</span>':'')+(done?'<span class="badge">'+ic('check',11)+' 완료</span>':'')+'</div></div>'+
    '<div class="f-sec"><h4><span class="n">1</span>핵심 요약</h4><p>'+esc(st.memo)+'</p></div>'+
    (st.cards&&st.cards.length? '<div class="f-sec"><h4><span class="n">2</span>처방 카드</h4>'+
      st.cards.map(c=>'<div class="yt-fcard"><div class="rowb"><b>'+esc(c.n)+'</b>'+(c.u?'<a class="v" href="'+esc(c.u)+'" target="_blank" rel="noopener">'+ic('play',11)+' 영상'+(c.v?' · '+esc(c.v):'')+'</a>':'')+'</div><p>'+esc(c.d)+'</p></div>').join('')+'</div>':'')+
    (st.links&&st.links.length? '<div class="f-sec"><h4><span class="n">'+(st.cards&&st.cards.length?3:2)+'</span>영상 · 노트</h4><div class="yt-links">'+
      st.links.map(l=>'<a href="'+esc(l.u)+'" target="_blank" rel="noopener"><span>'+esc(l.t)+(l.d?' <span class="hint">· '+esc(l.d)+'</span>':'')+'</span>'+ic('chev',14)+'</a>').join('')+'</div></div>':'')+
    (note? '<details class="yt-note"><summary>'+esc(note.title)+'</summary><div class="yt-note-body">'+note.body+'</div></details>':'')+
    '<div class="section-t"><h2>스텝 통과 체크</h2><span class="tiny muted">3문항</span></div>'+
    gateBlock(st)+
    '<div style="margin:14px 0 6px">'+gateDoneBtn(st,done)+'</div>'+
    '<p class="hint" style="margin:6px 2px 4px">메모는 앱 정리이고, 링크는 @acupunctureclass의 실제 영상입니다. 영상과 다르게 이해한 부분은 내 필기에 남겨 두세요.</p>'+
    '<div style="height:6px"></div></div>';
}

/* ---------- 채널 · 기록 ---------- */
function viewChannels(){
  const pr=ytProgress();
  const answered=Object.keys(S.quiz).length;
  const ok=QUIZ.filter(q=>S.quiz[q.id]&&S.quiz[q.id].ok).length;
  const rxPct=Math.round((rxSeen()+lessonsDone())/(F.length+LECTURES.length)*100);
  return topbar('참고', false)+'<div class="main">'+
    '<div class="greet"><p class="eyebrow">참고 · 내 기록</p><h1 class="h1" style="font-size:21px">여기까지 온 만큼<small>두 기둥을 한 화면에서 봅니다</small></h1></div>'+
    '<div class="rec-grid"><div class="rec-cell"><b>'+rxPct+'%</b><span>30처방 진도</span></div>'+
      '<div class="rec-cell"><b>'+pctOf(pr.done,pr.total)+'%</b><span>한의학강의 진도</span></div>'+
      '<div class="rec-cell"><b>'+streak()+'일</b><span>연속 학습</span></div></div>'+
    '<div class="rec-grid"><div class="rec-cell"><b>'+rxSeen()+'/30</b><span>읽은 처방</span></div>'+
      '<div class="rec-cell"><b>'+memoCount()+'</b><span>내 필기</span></div>'+
      '<div class="rec-cell"><b>'+(answered?Math.round(ok/answered*100):0)+'%</b><span>퀴즈 정답률</span></div></div>'+

    '<div class="section-t"><h2>참고 채널 · 사이트</h2><span class="tiny muted">'+REFS.length+'곳</span></div>'+
    REFS.map(r=>'<a class="chcard card" href="'+esc(r.url)+'" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">'+
      '<span class="ch-ico" style="background:#dc2626">'+ic('play',17)+'</span>'+
      '<span style="flex:1;min-width:0"><span class="ch-t">'+esc(r.name)+'</span><span class="ch-s">'+esc(r.desc)+'</span></span>'+ic('chev',16)+'</a>').join('')+
    '<a class="chcard card" href="'+YT_CH+'/playlists" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">'+
      '<span class="ch-ico" style="background:#0f766e">'+ic('layers',17)+'</span>'+
      '<span style="flex:1;min-width:0"><span class="ch-t">트랙별 재생목록</span><span class="ch-s">6트랙 '+pr.total+'스텝 · 채널에서 이어 보기</span></span>'+ic('chev',16)+'</a>'+

    '<div class="section-t"><h2>이 앱에 담긴 것</h2><button class="link" data-act="features">10가지 '+ic('chev',13)+'</button></div>'+
    '<div class="groupcard"><div class="list">'+
      '<div class="li"><span class="num">'+ic('book',13)+'</span><span class="txt"><span class="tt">30처방 노트</span><span class="ss">병리 축 · 약재 역할 · 문진 · 기간 · 가감 · 금기 · 백처방 · OTC</span></span></div>'+
      '<div class="li"><span class="num">'+ic('leaf',13)+'</span><span class="txt"><span class="tt">약징 사전 + 약징 퀴즈</span><span class="ss">약재 '+HERBS.length+'종 · 들어가는 처방과 역할</span></span></div>'+
      '<div class="li"><span class="num">'+ic('alert',13)+'</span><span class="txt"><span class="tt">양약·기저질환 안전 필터</span><span class="ss">고혈압·당뇨·항응고제·임신 등 8가지</span></span></div>'+
      '<div class="li"><span class="num">'+ic('pulse',13)+'</span><span class="txt"><span class="tt">실전 훈련</span><span class="ss">문진·재진·감별 + 카운터 손님·레고 조립·한 줄 설명</span></span></div>'+
      '<div class="li"><span class="num">'+ic('clip',13)+'</span><span class="txt"><span class="tt">스텝 3문항 통과제</span><span class="ss">한의학 강의 스텝 완료 전 검증 3문항</span></span></div>'+
    '</div></div>'+

    '<div class="section-t"><h2>기록 · 저장</h2></div>'+
    '<div class="notice">기록은 이 기기 브라우저에만 저장됩니다. 시안 확인을 위해 <b>예시 기록</b>으로 시작했어요 — 지우고 내 기록으로 쓰면 됩니다.</div>'+
    '<button class="btn btn-ghost btn-block" style="margin-top:9px" data-act="demo">기록 관리 '+ic('chev',14)+'</button>'+
    '<div class="section-t"><h2>공부 기준</h2></div>'+
    '<div class="notice">《30처방으로 보는 한방병리》(이종대) 30처방 — 에너지 4 · 체열 5 · 체액 4 · 순환 6 · 형체 11.<br>'+
      '백처방은 보건복지부 고시 별표2 한약조제지침서 목록 대조, OTC는 식약처 의약품안전나라 완제품 조회(2026-12). 백처방과 OTC는 따로 표시하고, 원방 그대로 없이 가미·변방으로만 나온 처방은 「가미·변방 OTC」로 적습니다.</div>'+
    '<p class="hint" style="margin:12px 2px 2px">학습용 노트입니다. 임신·수유, 간·신장 질환, 항응고제·심장약 복용, 고혈압·당뇨가 있으면 어떤 처방이든 원문 금기와 환자 상태를 먼저 확인하세요.</p>'+
    '<div style="height:6px"></div></div>';
}

function openFeatures(){
  const items=[
    ['5대 병리 축 심화 강의','개론 + 에너지·체열·체액·순환·형체 — 원리·비교표·문진법'],
    ['30처방 전수 노트','병리 축 · 구성 약재와 역할 · 문진 · 투약 기간 · 가감 · 금기 · 백처방'],
    ['처방 1:1 감별','평위산/대화중음부터 서각지황탕/황련해독탕까지'],
    ['문진 역추적','증상 조합 → 축 점수와 후보 처방'],
    ['케이스 퀴즈','축 → 처방 → 투약일수 → 금기 4단계, 오답 노트'],
    ['본초 약징 + 약징 퀴즈','본초 검색 · 약징 · 그 약재가 들어가는 처방과 역할'],
    ['재진 반응 시뮬레이션','복용 후 반응 12상황 — 계속/감량/중단 판단'],
    ['양약·기저질환 안전 필터','고혈압·당뇨·항응고제·임신수유·간·신장 등 8가지'],
    ['망각곡선 복습','어렵다·헷갈림·오답을 1·3·7·21·45일 주기로'],
    ['유튜브 6트랙 커리큘럼','기초·본초·방제·질환·OTC·윤리 34스텝 · 영상 링크']
  ];
  openSheet('학습 설계 10', items.map((it,i)=>'<div style="display:flex;gap:9px;padding:8px 0;border-bottom:1px solid var(--soft2)"><span style="width:20px;height:20px;border-radius:6px;background:var(--teal-soft);color:var(--teal-ink);font-size:10.5px;font-weight:850;display:grid;place-items:center;flex:none">'+(i+1)+'</span><div><b style="font-size:12.5px">'+esc(it[0])+'</b><p class="hint" style="margin-top:2px">'+esc(it[1])+'</p></div></div>').join('')+
    '<p class="hint" style="margin-top:12px">학습·복습용 정리입니다. 진료 판단을 대신하지 않습니다.</p>');
}
function openDemo(){
  openSheet('기록 관리', '<p class="hint">시안을 확인하기 쉽도록 <b>예시 기록</b>(읽은 처방 14 · 사례 2 · 유튜브 12스텝 · 복습 5건 · 오늘 30처방 완료)으로 시작했습니다. 지우면 0에서 내 기록으로 시작합니다.</p>'+
    '<div class="notice" style="margin-top:11px">기록은 이 기기 브라우저(localStorage)에만 저장되고 서버로 보내지 않습니다.</div>'+
    '<button class="btn btn-pri btn-block" style="margin-top:14px" data-act="demoseed">예시 기록 다시 채우기</button>'+
    '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-act="demoreset">기록 지우고 0부터 시작</button>'+
    '<button class="btn btn-ghost btn-block" style="margin-top:7px" data-act="demoexpand">그대로 두고 시작</button>');
}

/* 스텝 완료 버튼 — 3문항을 다 맞혀야 열린다 */
function gateDoneBtn(st, done){
  if(done) return '<button class="btn btn-out" data-act="ytdone" data-id="'+st.id+'" style="width:100%">'+ic('check',15)+' 완료 표시됨 — 해제</button>';
  const gs=gateState(st);
  if(gs.pass) return '<button class="btn btn-pri" data-act="ytdone" data-id="'+st.id+'" style="width:100%">'+ic('checkc',15)+' 이 스텝 완료로 표시</button>';
  return '<button class="btn btn-ghost" disabled style="width:100%">'+ic('clip',15)+' 3문항 '+gs.n+'/'+gs.qs.length+' — 모두 맞히면 완료</button>';
}
