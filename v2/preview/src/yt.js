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
/* ---------- 강의 본문 블록 렌더러 (표 · 도식 · 콜아웃 · 2단 카드) ---------- */
function lsBlocks(blocks){
  return (blocks||[]).map(b=>{
    if(!b) return '';
    if(b.t==='p') return '<p class="ls-p">'+esc(b.text)+'</p>';
    if(b.t==='h') return '<h5 class="ls-h">'+esc(b.text)+'</h5>';
    if(b.t==='q') return '<div class="ls-q"><div class="ls-q-k">'+ic('talk',12)+'<span>'+esc(b.label||'질문')+'</span></div>'+
      '<p class="ls-q-t">'+esc(b.text)+'</p>'+(b.by?'<p class="ls-q-by">'+esc(b.by)+'</p>':'')+'</div>';
    if(b.t==='quote') return '<blockquote class="ls-quote"><p>'+esc(b.text)+'</p>'+(b.by?'<cite>'+esc(b.by)+'</cite>':'')+'</blockquote>';
    if(b.t==='analogy') return '<div class="ls-ana"><div class="ls-ana-h"><span class="ls-ana-k">비유</span><b>'+esc(b.title)+'</b></div><p>'+esc(b.text)+'</p></div>';
    if(b.t==='note') return '<div class="ls-note '+(b.kind||'')+'">'+(b.title?'<b>'+esc(b.title)+'</b>':'')+'<p>'+esc(b.text)+'</p></div>';
    if(b.t==='svg') return '<figure class="ls-fig">'+(b.title?'<figcaption>'+esc(b.title)+'</figcaption>':'')+b.svg+(b.cap?'<p class="ls-cap">'+esc(b.cap)+'</p>':'')+'</figure>';
    if(b.t==='tbl') return '<div class="ls-tblwrap"><table class="ls-tbl"><colgroup>'+b.widths.map(w=>'<col style="width:'+w+'">').join('')+'</colgroup>'+
      '<thead><tr>'+b.head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+
      b.rows.map(r=>'<tr>'+r.map((c,i)=>'<td'+(i===0?' class="ls-td-name"':'')+'>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    if(b.t==='map') return '<div class="ls-map">'+b.items.map(it=>'<div class="ls-mapc">'+
      '<span class="ls-mapk">'+esc(it.k)+'</span><b>'+esc(it.n)+'</b>'+
      '<span class="ls-mapc-c">'+esc(it.c)+'</span><p>'+esc(it.d)+'</p></div>').join('')+'</div>';
    if(b.t==='tiles') return (b.title?'<p class="ls-tiles-t">'+esc(b.title)+'</p>':'')+'<div class="ls-tiles">'+b.items.map(it=>'<div class="ls-tile">'+
      '<span class="ls-tile-a">'+esc(it.a)+'</span><div class="ls-tile-b"><b>'+esc(it.n)+'</b><span>'+esc(it.d)+'</span></div></div>').join('')+'</div>';
    if(b.t==='duo') return (b.title?'<p class="ls-tiles-t">'+esc(b.title)+'</p>':'')+'<div class="ls-duo">'+b.items.map(it=>'<div class="ls-duoc">'+
      '<span class="ls-duok">'+esc(it.k)+'</span><b>'+esc(it.h)+'</b><p>'+esc(it.d)+'</p></div>').join('')+'</div>';
    if(b.t==='reasons') return (b.title?'<p class="ls-tiles-t">'+esc(b.title)+'</p>':'')+'<div class="ls-reasons">'+b.items.map(it=>'<div class="ls-reason">'+
      '<span class="ls-reason-k">'+esc(it.k)+'</span><div><b>'+esc(it.h)+'</b><p>'+esc(it.d)+'</p></div></div>').join('')+'</div>';
    return '';
  }).join('');
}
function viewYtStep(id){
  const hit=ytStepById(id);
  if(!hit) return viewYt('cur');
  const t=hit.track, st=hit.step, done=!!(S.cur[st.id]&&S.cur[st.id].done);
  const note=st.note&&CUR_NOTES[st.note];
  const ls=LESSON_STEPS[st.id];
  const n=(st.links||[]).length+(st.cards||[]).length;
  let no=1;
  const sec=(title, body, sub)=>'<div class="f-sec"><h4><span class="n">'+(no++)+'</span>'+title+(sub?' <span class="sub">'+sub+'</span>':'')+'</h4>'+body+'</div>';
  return topbar('트랙 '+(t.no+1), true)+'<div class="main">'+
    '<div class="f-hero"><p class="eyebrow">트랙 '+(t.no+1)+' · '+esc(t.title)+'</p>'+
      '<h1 class="l-title" style="margin-top:5px">'+esc(st.title)+'</h1>'+
      '<div class="f-tags"><span class="badge gray">'+n+'개 링크</span>'+(st.cards&&st.cards.length?'<span class="badge">처방 카드 '+st.cards.length+'</span>':'')+(ls? '<span class="badge">'+esc(ls.badge)+'</span>':'')+(done?'<span class="badge">'+ic('check',11)+' 완료</span>':'')+'</div></div>'+
    sec('핵심 요약', '<p>'+esc(st.memo)+'</p>')+
    (ls? sec('강의 본문', lsBlocks(ls.blocks), '표·도식으로 보는 변방') : '')+
    (ls? sec('3줄 요약', '<ul class="points three">'+ls.takeaways.map((k,i)=>'<li><span class="dot">'+(i+1)+'</span><span>'+esc(k)+'</span></li>').join('')+'</ul>') : '')+
    (st.cards&&st.cards.length? sec('처방 카드',
      st.cards.map(c=>'<div class="yt-fcard"><div class="rowb"><b>'+esc(c.n)+'</b>'+(c.u?'<a class="v" href="'+esc(c.u)+'" target="_blank" rel="noopener">'+ic('play',11)+' 영상'+(c.v?' · '+esc(c.v):'')+'</a>':'')+'</div><p>'+esc(c.d)+'</p></div>').join('')) : '')+
    (st.links&&st.links.length? sec('영상 · 노트',
      '<div class="yt-links">'+st.links.map(l=>'<a href="'+esc(l.u)+'" target="_blank" rel="noopener"><span>'+esc(l.t)+(l.d?' <span class="hint">· '+esc(l.d)+'</span>':'')+'</span>'+ic('chev',14)+'</a>').join('')+'</div>') : '')+
    (note? '<details class="yt-note"><summary>'+esc(note.title)+'</summary><div class="yt-note-body">'+note.body+'</div></details>':'')+
    '<div class="section-t"><h2>스텝 통과 체크</h2><span class="tiny muted">3문항</span></div>'+
    gateBlock(st)+
    '<div style="margin:14px 0 6px">'+gateDoneBtn(st,done)+'</div>'+
    '<p class="hint" style="margin:6px 2px 4px">본문은 Step 3 영상 5편의 자막을 학습용으로 정리한 시안입니다. 영상과 다르게 이해한 부분은 내 필기에 남겨 두세요.</p>'+
    '<div style="height:6px"></div></div>';
}

/* ---------- 참고 탭 · 채널 · 강의 노트 · 사이트만 ---------- */
function noteStep(noteKey){
  for(const t of CURRICULUM){ const st=t.steps.find(x=>x.note===noteKey); if(st) return {track:t, step:st}; }
  return null;
}
function refCard(href, color, ico, title, sub){
  return '<a class="chcard card" href="'+esc(href)+'" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">'+
    '<span class="ch-ico" style="background:'+color+'">'+ic(ico,17)+'</span>'+
    '<span style="flex:1;min-width:0"><span class="ch-t">'+esc(title)+'</span><span class="ch-s">'+esc(sub)+'</span></span>'+ic('chev',16)+'</a>';
}
function viewChannels(){
  const pr=ytProgress();
  const notes=Object.keys(CUR_NOTES).map(k=>({k:k, n:CUR_NOTES[k], hit:noteStep(k)}));
  const main=REFS[0];
  return topbar('참고', false)+'<div class="main">'+
    '<div class="section-t" style="margin-top:12px"><h2>참고 유튜브 채널</h2><span class="tiny muted">2곳</span></div>'+
    refCard(main.url, '#dc2626', 'play', main.name, main.desc)+
    refCard(YT_CH+'/playlists', '#0f766e', 'layers', '트랙별 재생목록', '6트랙 '+pr.total+'스텝 · 채널에서 이어 보기')+

    '<div class="section-t" style="margin-top:18px"><h2>강의 노트</h2><span class="tiny muted">'+notes.length+'편</span></div>'+
    notes.map(x=>{
      const no=x.hit? stepNo(x.hit.step.title) : '';
      const where=x.hit? '트랙 '+(x.hit.track.no+1)+' · '+(no? 'Step '+no : x.hit.track.title) : '한의학 강의';
      return '<details class="card nt">'+
        '<summary><span class="nt-k">'+esc(where)+'</span><span class="nt-t">'+esc(x.n.title)+'</span>'+
          '<span class="nt-chev">'+ic('down',15)+'</span></summary>'+
        '<div class="yt-note-body nt-body">'+x.n.body+
          (x.hit? '<a class="nt-go" href="#/y/'+esc(x.hit.step.id)+'">'+esc(stepShort(x.hit.step.title))+' 열기'+ic('chev',12)+'</a>':'')+
        '</div></details>';
    }).join('')+

    '<div class="section-t" style="margin-top:18px"><h2>참고 사이트</h2><span class="tiny muted">3곳</span></div>'+
    refCard('https://aikmp.or.kr', '#1d4ed8', 'link', '대한임상방제학회', '상태의학 · 변증도표 · aikmp.or.kr')+
    refCard('https://drchoi2019.github.io/study/index.html?lang=ko', '#7c3aed', 'pen', '강의 노트 원문', '단미·조합 표, 계지의 작용 · drchoi2019.github.io')+
    refCard('https://nedrug.mfds.go.kr/', '#0d9488', 'flask', '의약품안전나라', 'OTC 완제품 허가 정보 조회 · 식약처')+

    '<p class="hint refnote">학습용 정리 · 선택·용량·금기는 원문으로 확인 · 기록은 이 기기에만 저장</p>'+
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
