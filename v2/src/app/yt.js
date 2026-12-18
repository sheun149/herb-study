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
    '<p class="hint" style="margin-top:6px">7트랙 '+pr.total+'스텝 · '+pr.done+'/'+pr.total+' 완료 · 영상 '+ytVideos()+'편</p>'+
    readSumHTML('yt')+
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
  return '<section class="tcd yt'+(it.yt.done?' done':'')+'">'+
    '<div class="tcd-h">'+
      '<span class="tcd-ico">'+ic('play',15)+'</span>'+
      '<span class="tcd-k">오늘의 강의</span>'+
      '<span class="tcd-sp">트랙 '+(tr.no+1)+' · '+esc(tr.title)+'</span>'+
      '<button class="tcd-check'+(it.yt.done?' on':'')+'" data-act="daycheck" data-id="yt" aria-label="오늘의 한의학 강의 완료 표시">'+ic('check',13)+'</button>'+
    '</div>'+
    '<p class="tcd-name">'+esc(stepShort(st.title))+'</p>'+
    '<p class="tcd-sub">영상 '+it.yt.n+'편 · '+it.yt.mins+'분 · 확인 '+gs.qs.length+'문항 '+(gs.pass? '통과' : gs.n+'/'+gs.qs.length)+'</p>'+
    '<div class="tcd-foot">'+
      '<span class="tcd-min">'+(stepCode(st.title)||'다음 스텝')+'</span>'+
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
    {to:'yt/cur',    i:'clip',   t:'스텝 확인 문제', d:'스텝을 완료로 넘기기 전에 본문 문제로 검증',  n:ytProgress().total+'스텝'},
    {to:'dq/organ_pattern', i:'pulse', t:'교수님 · 장부변증 퀴즈', d:'증상 조합을 간·심·비·폐·신 변증으로 가르기', n:(DRCHOI.organ_pattern||{items:[]}).items.length+'문항'},
    {to:'dq/miniformula',   i:'layers',t:'교수님 · 처방 속 처방',  d:'큰 처방 안에 숨은 기본방을 찾기',            n:(DRCHOI.miniformula||{items:[]}).items.length+'문항'},
    {to:'dq/pulse',         i:'pulse', t:'교수님 · 맥진 퀴즈',    d:'맥의 느낌을 읽고 맥 이름과 변증 맞히기',     n:(DRCHOI.pulse||{items:[]}).items.length+'문항'},
    {to:'dq/ethics_law',    i:'scale', t:'교수님 · 의료윤리·법률', d:'윤리 원칙과 법령·판례 문제',                n:(DRCHOI.ethics_law||{items:[]}).items.length+'문항'}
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
    '<p class="hint" style="margin:12px 2px 0">스텝을 완료하면(교재 1독 · 카드 1독) 그 스텝의 복습이 1·3·7·21·45일 간격으로 다시 나옵니다. 확인 문제는 완료 조건이 아니에요.</p>';
}

/* ---------- 커리큘럼 (7트랙 46스텝 232편 · 스텝마다 완료 전 확인 문제) ---------- */
function viewYtCur(){
  const pr=ytProgress();
  return CURRICULUM.map(t=>{
    const d=t.steps.filter(st=>S.cur[st.id]&&S.cur[st.id].done).length;
    return '<div class="yt-track"><div class="yt-thead"><span class="tno">트랙 '+(t.no+1)+'</span><b>'+esc(t.title)+'</b><span>'+d+'/'+t.steps.length+'</span></div>'+
      '<p class="yt-desc">'+esc(t.desc)+'</p>'+
      '<div class="groupcard"><div class="list">'+t.steps.map((st,i)=>{
        const done=!!(S.cur[st.id]&&S.cur[st.id].done);
        const notes=(st.links||[]).filter(l=>!/youtu/.test(l.u)).length;
        const gs=gateState(st);
        const r=stepReads(st.id);
        const rd=(r.book||r.card) ? '<span class="yt-read">'+readBadges(st.id)+'</span>' : '';
        return '<div class="yt-step '+(done?'done':'')+'">'+
          '<button class="yt-check '+(done?'on':'')+'" data-act="ytdone" data-id="'+st.id+'" aria-label="'+(done?'완료 되돌리기':'완료로 표시')+'" title="'+(done?'완료 되돌리기 — 마지막 1독을 뺍니다':'완료로 표시 · 교재 '+(r.book+1)+'독')+'">'+ic(done?'check':'clip',12)+'</button>'+
          '<button class="txt" data-act="go" data-to="y/'+st.id+'" style="flex:1;min-width:0">'+
            '<span class="tt">'+esc(st.title)+'</span>'+
            '<span class="ss">'+esc(st.memo)+'</span>'+
            '<span class="ss" style="color:#94a3b8;margin-top:2px">영상 '+(st.vids||0)+'편'+(notes?' · 노트 '+notes+'개':'')+' · 확인 '+gs.qs.length+'문항 '+(gs.pass?'통과':gs.n+'/'+gs.qs.length)+(st.note?' · 정리 노트':'')+'</span>'+
          '</button>'+rd+ic('chev',15)+'</div>';
      }).join('')+'</div></div></div>';
  }).join('')+
  '<p class="hint" style="margin:14px 2px 2px">영상 232편은 2026-12-10 통합 커리큘럼(7트랙 46스텝) 기준입니다. 링크가 바뀌면 채널에서 제목으로 다시 찾아 주세요.</p>'+
  '<p class="hint" style="margin:6px 2px 2px">확인 문제는 완료 조건이 아니에요. 스텝을 교재로 끝내면 교재 1독, 카드로 끝내면 카드 1독이 쌓입니다.</p>';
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
    if(b.t==='tiles') return (b.title?'<p class="ls-tiles-t">'+esc(b.title)+'</p>':'')+'<div class="ls-tiles">'+(b.items||[]).map(it=>{const a=fld(it,['a','n','d']);return '<div class="ls-tile">'+
      '<span class="ls-tile-a">'+esc(a[0])+'</span><div class="ls-tile-b"><b>'+esc(a[1])+'</b><span>'+esc(a[2])+'</span></div></div>';}).join('')+'</div>';
    if(b.t==='duo') return (b.title?'<p class="ls-tiles-t">'+esc(b.title)+'</p>':'')+'<div class="ls-duo">'+(b.items||[]).map(it=>{const a=fld(it,['k','h','d']);return '<div class="ls-duoc">'+
      '<span class="ls-duok">'+esc(a[0])+'</span><b>'+esc(a[1])+'</b><p>'+esc(a[2])+'</p></div>';}).join('')+'</div>';
    if(b.t==='reasons') return (b.title?'<p class="ls-tiles-t">'+esc(b.title)+'</p>':'')+'<div class="ls-reasons">'+(b.items||[]).map(it=>{const a=fld(it,['k','h','d']);return '<div class="ls-reason">'+
      '<span class="ls-reason-k">'+esc(a[0])+'</span><div><b>'+esc(a[1])+'</b><p>'+esc(a[2])+'</p></div></div>';}).join('')+'</div>';
    return '';
  }).join('');
}
/* 예전 본문(LESSON_BODY · 줄글) — 블록 본문이 없는 스텝의 대체 렌더 */
function lecSections(lec){
  if(!lec) return [];
  const blocks=String(lec.lecture||'').split('\n\n').map(b=>{
    const lines=b.split('\n');
    const head=lines[0]||'';
    const rest=lines.slice(1);
    return '<div class="lec-block"><h5>'+esc(head)+'</h5>'+
      rest.map(l=>{
        const t=l.trim();
        if(!t) return '';
        if(t.startsWith('·')) return '<p class="lec-li">'+esc(t.replace(/^·\s*/,''))+'</p>';
        if(/^[①-⑳]/.test(t)) return '<h5 class="lec-sub">'+esc(t)+'</h5>';
        return '<p>'+esc(t)+'</p>';
      }).join('')+'</div>';
  }).join('');
  const keys=(lec.keyTakeaways||[]).map((k,i)=>'<li><span class="dot">'+(i+1)+'</span><span>'+esc(k)+'</span></li>').join('');
  return [
    {title:'강의 본문', sub:'영상 없이 읽는 정리', body:blocks},
    {title:'스텝 요약', sub:(lec.keyTakeaways||[]).length+'줄', body:'<ul class="points three">'+keys+'</ul>'}
  ];
}
function viewYtStep(id){
  const hit=ytStepById(id);
  if(!hit) return viewYt('cur');
  const t=hit.track, st=hit.step, done=!!(S.cur[st.id]&&S.cur[st.id].done);
  sessStart('yt|book|'+st.id);
  const reads=stepReads(st.id);
  const note=st.note&&CUR_NOTES[st.note];
  const ls=(typeof LESSON_STEPS!=='undefined')?LESSON_STEPS[st.id]:null;
  const lec=(typeof LESSON_BODY!=='undefined')?LESSON_BODY[st.id]:null;
  const tk=ls?((ls.takeaways&&ls.takeaways.length)?ls.takeaways:(ls.keyTakeaways||[])):[];
  const vids=(st.links||[]).filter(l=>/youtu/.test(l.u));
  const notes=(st.links||[]).filter(l=>!/youtu/.test(l.u));
  const secs=[{title:'핵심 요약', body:'<p>'+esc(st.memo)+'</p>'}];
  if(ls && (ls.blocks||[]).length) secs.push({title:'강의 본문', sub:'표·도식으로 보는 본문', body:lsBlocks(ls.blocks)});
  else if(lec) secs.push.apply(secs, lecSections(lec));
  if(tk.length) secs.push({title:'스텝 요약', sub:tk.length+'줄', body:'<ul class="points three">'+
    tk.map((k,i)=>'<li><span class="dot">'+(i+1)+'</span><span>'+esc(k)+'</span></li>').join('')+'</ul>'});
  if(st.cards&&st.cards.length) secs.push({title:'처방 카드', body:
    st.cards.map(c=>'<div class="yt-fcard"><div class="rowb"><b>'+esc(c.n)+'</b>'+(c.u?'<a class="v" href="'+esc(c.u)+'" target="_blank" rel="noopener">'+ic('play',11)+' 영상'+(c.v?' · '+esc(c.v):'')+'</a>':'')+'</div><p>'+esc(c.d)+'</p></div>').join('')});
  if(vids.length) secs.push({title:'유튜브 영상', sub:vids.length+'편', body:
    '<div class="yt-links">'+vids.map(l=>'<a href="'+esc(l.u)+'" target="_blank" rel="noopener"><span>'+esc(l.t)+(l.d?' <span class="hint">· '+esc(l.d)+'</span>':'')+'</span>'+ic('chev',14)+'</a>').join('')+'</div>'});
  if(notes.length) secs.push({title:'교수님 노트', sub:notes.length+'개', body:
    '<div class="yt-links">'+notes.map(l=>'<a href="'+esc(l.u)+'" target="_blank" rel="noopener"><span>'+esc(l.t)+(l.d?' <span class="hint">· '+esc(l.d)+'</span>':'')+'</span>'+ic('chev',14)+'</a>').join('')+'</div>'});
  let no=0;
  const cardMode = (typeof ycHas==='function') && ycHas(st.id);
  return topbar('트랙 '+(t.no+1), true)+'<div class="main">'+
    (cardMode ? ycModeBar(st.id,'book') : '')+
    '<div class="f-hero"><p class="eyebrow">트랙 '+(t.no+1)+' · '+esc(t.title)+'</p>'+
      '<h1 class="l-title" style="margin-top:5px">'+esc(st.title)+'</h1>'+
      '<div class="f-tags"><span class="badge gray">영상 '+vids.length+'편</span>'+(notes.length?'<span class="badge gray">노트 '+notes.length+'</span>':'')+
      (st.cards&&st.cards.length?'<span class="badge">처방 카드 '+st.cards.length+'</span>':'')+
      (ls?'<span class="badge out">'+esc(ls.badge||'강의 본문')+'</span>':(lec?'<span class="badge out">본문 '+(lec.lecture||'').length+'자</span>':''))+
      (done?'<span class="badge">'+ic('check',11)+' '+(reads.book?'교재 '+reads.book+'독':'')+(reads.book&&reads.card?' · ':'')+(reads.card?'카드 '+reads.card+'독':'')+'</span>':'')+'</div></div>'+
    secs.map(s=>'<div class="f-sec"><h4><span class="n">'+(++no)+'</span>'+s.title+(s.sub?' <span class="sub">'+s.sub+'</span>':'')+'</h4>'+s.body+'</div>').join('')+
    (note? '<details class="yt-note"><summary>'+esc(note.title)+'</summary><div class="yt-note-body">'+note.body+'</div></details>':'')+
    '<div class="section-t"><h2>확인 문제</h2><span class="tiny muted">'+(gateQuestions(st).length)+'문항 · 확인용</span></div>'+
    gateBlock(st)+
    gateDoneBtn(st,done)+
    '<p class="hint" style="margin:6px 2px 4px">본문은 영상 자막과 교수님 강의노트(drchoi2019.github.io/study)를 학습용으로 정리한 것입니다. 영상과 다르게 이해한 부분은 내 필기에 남겨 두세요.</p>'+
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
  const st=bkVolStat(1);
  const pr=ytProgress();
  const notes=Object.keys(CUR_NOTES).map(k=>({k:k, n:CUR_NOTES[k], hit:noteStep(k)}));
  return topbar('참고', false)+'<div class="main">'+
    '<div class="section-t" style="margin-top:12px"><h2>교재</h2><span class="tiny muted">1~3권</span></div>'+
    '<div class="bk-book"><div class="bk-book-h"><b>'+esc(BOOK.title)+'</b><span>'+esc(BOOK.author)+'</span></div>'+
      '<p class="hint">'+esc(BOOK.pub)+' · '+esc(BOOK.note)+'</p>'+
      '<div class="bk-book-n"><span>1권 본문 '+st.ready+'/'+st.all+'</span><span>2권 '+bkVolStat(2).all+'단원</span><span>3권 '+bkVolStat(3).all+'처방</span></div>'+
    '</div>'+
    '<div class="section-t" style="margin-top:18px"><h2>참고 유튜브 채널</h2><span class="tiny muted">2곳</span></div>'+
    refCard(YT_CH, '#dc2626', 'play', '한의학 강의 (@acupunctureclass)', '방제학·본초학 원리 중심 정통 한의학 유튜브 강의')+
    refCard(YT_CH+'/playlists', '#0f766e', 'layers', '트랙별 재생목록', '7트랙 '+pr.total+'스텝 · 채널에서 이어 보기')+

    '<div class="section-t" style="margin-top:18px"><h2>강의 노트</h2><span class="tiny muted">'+notes.length+'편</span></div>'+
    notes.map(x=>{
      const code=x.hit? stepCode(x.hit.step.title) : '';
      const where=x.hit? '트랙 '+(x.hit.track.no+1)+' · '+(code||x.hit.track.title) : '한의학 강의';
      return '<details class="card nt">'+
        '<summary><span class="nt-k">'+esc(where)+'</span><span class="nt-t">'+esc(x.n.title)+'</span>'+
          '<span class="nt-chev">'+ic('down',15)+'</span></summary>'+
        '<div class="yt-note-body nt-body">'+x.n.body+
          (x.hit? '<a class="nt-go" href="#/y/'+esc(x.hit.step.id)+'">'+esc(stepShort(x.hit.step.title))+' 열기'+ic('chev',12)+'</a>':'')+
        '</div></details>';
    }).join('')+

    '<div class="section-t" style="margin-top:18px"><h2>참고 사이트</h2><span class="tiny muted">4곳</span></div>'+
    refCard('https://aikmp.or.kr', '#1d4ed8', 'link', '대한임상방제학회', '상태의학 · 변증도표 · aikmp.or.kr')+
    refCard('https://drchoi2019.github.io/study/index.html?lang=ko', '#7c3aed', 'pen', '강의 노트 원문', '단미·조합 표, 계지의 작용 · drchoi2019.github.io')+
    refCard('https://nedrug.mfds.go.kr/', '#0d9488', 'flask', '의약품안전나라', 'OTC 완제품 허가 정보 조회 · 식약처')+
    refCard('https://www.jbmd.co.kr', '#7c3aed', 'book', '도서출판 정담', '《30처방으로 보는 한방병리》 출판사')+

    '<div class="section-t" style="margin-top:18px"><h2>기록</h2><span class="tiny muted">'+esc(syncStatusText())+'</span></div>'+
    '<button class="chcard card" data-act="datasheet" style="width:100%;text-align:left">'+
      '<span class="ch-ico" style="background:#475569">'+ic('sync',17)+'</span>'+
      '<span style="flex:1;min-width:0"><span class="ch-t">기록 · 동기화</span><span class="ch-s">'+esc(syncCardSub())+'</span></span>'+ic('chev',16)+'</button>'+
    '<p class="hint refnote">학습용 정리 · 선택·용량·금기는 원문으로 확인 · 기록은 이 기기와 내 방 코드에 저장</p>'+
    '<div style="height:6px"></div></div>';
}

function openFeatures(){
  const items=[
    ['5대 병리 축 심화 강의','개론 + 에너지·체열·체액·순환·형체 — 원리·비교표·문진법'],
    ['30처방 전수 노트','병리 축 · 구성 약재와 역할 · 문진 · 투약 기간 · 가감 · 금기 · 100처방'],
    ['처방 1:1 감별','평위산/대화중음부터 서각지황탕/황련해독탕까지'],
    ['문진 역추적','증상 조합 → 축 점수와 후보 처방'],
    ['케이스 퀴즈','축 → 처방 → 투약일수 → 금기 4단계, 오답 노트'],
    ['본초 약징 + 약징 퀴즈','본초 검색 · 약징 · 그 약재가 들어가는 처방과 역할'],
    ['재진 반응 시뮬레이션','복용 후 반응 12상황 — 계속/감량/중단 판단'],
    ['양약·기저질환 안전 필터','고혈압·당뇨·항응고제·임신수유·간·신장 등 8가지'],
    ['망각곡선 복습','어렵다·헷갈림·오답을 1·3·7·21·45일 주기로'],
    ['유튜브 7트랙 커리큘럼','기초·본초·방제·질환·OTC·윤리·의학용어 46스텝 · 영상 232편']
  ];
  openSheet('학습 설계 10', items.map((it,i)=>'<div style="display:flex;gap:9px;padding:8px 0;border-bottom:1px solid var(--soft2)"><span style="width:20px;height:20px;border-radius:6px;background:var(--teal-soft);color:var(--teal-ink);font-size:10.5px;font-weight:850;display:grid;place-items:center;flex:none">'+(i+1)+'</span><div><b style="font-size:12.5px">'+esc(it[0])+'</b><p class="hint" style="margin-top:2px">'+esc(it[1])+'</p></div></div>').join('')+
    '<p class="hint" style="margin-top:12px">학습·복습용 정리입니다. 진료 판단을 대신하지 않습니다.</p>');
}

/* 스텝 완료 버튼 — 확인 문제와 상관없이 언제나 누를 수 있고, 누를 때마다 교재 +1독 */
function gateDoneBtn(st, done){
  const reads=stepReads(st.id);
  const todayDone=!!logTodayEntry(st.id, 'yt', 'book');
  if(todayDone){
    return '<div class="rd-fin"><div class="rd-fin-done">'+ic('check',15)+' 오늘 교재 '+reads.book+'독 완료</div>'+
      '<div class="rd-fin-row"><span class="rd-fin-note">오늘 기록에 교재 '+reads.book+'독이 쌓였어요. 내일 다시 보면 교재 '+(reads.book+1)+'독으로 쌓입니다.</span>'+
      '<button class="rd-undo" data-act="readundo" data-id="'+esc(st.id)+'" data-mode="book" data-pillar="yt">되돌리기</button></div></div>';
  }
  return '<div class="rd-fin"><button class="btn btn-pri rd-finbtn" data-act="ytbookdone" data-id="'+esc(st.id)+'">'+ic('check',15)+' 이 스텝 완료 · 교재 '+(reads.book+1)+'독</button>'+
    '<p class="rd-fin-note">확인 문제는 완료 조건이 아니에요 — 본문을 다 봤으면 완료할 수 있어요. 누르면 오늘 기록에 소요 시간과 함께 <b>교재 '+(reads.book+1)+'독</b>이 쌓여요.</p></div>';
}

/* ---------- 한의학강의 실전훈련 카드 (718c981 rx.js에서 이 기둥 전용으로 옮김) ---------- */
function recBand(o, tone){
  return '<button class="recb '+tone+'" data-act="go" data-to="'+o.to+'">'+
    '<span class="recb-k">'+ic('flame',11)+'오늘의 추천</span>'+
    '<span class="recb-t">'+esc(o.t)+'</span>'+
    '<span class="recb-d">'+esc(o.d)+'</span>'+
    '<span class="recb-go">시작 · 약 '+o.mins+'분'+ic('chev',12)+'</span>'+
  '</button>';
}
function trainCard(o, tone){
  return '<button class="trg '+(tone||'rx')+(o.wide?' wide':'')+'" data-act="'+(o.act||'go')+'"'+
    (o.act? '' : ' data-to="'+o.to+'">')+
    '<span class="trg-i">'+ic(o.i,16)+'</span>'+
    '<span class="trg-b"><b>'+esc(o.t)+'</b><span>'+esc(o.d)+'</span></span>'+
    (o.n? '<span class="trg-n">'+esc(o.n)+'</span>':'')+
  '</button>';
}
