/* ===== 한약 공부방 v2 preview · 30처방 기둥 (처방 · 강의 · 약징) ===== */

function matchFormula(f,q){
  if(!q) return true;
  const hay = norm([f.name,f.hanja,f.sub,f.path,f.signs.join(' '),f.herbs.map(h=>h[0]).join(' '),f.ask.join(' '),f.differ,f.caution,S.memos[f.id]||''].join(' '));
  return hay.includes(norm(q));
}
function formulaList(){
  return F.filter(f => (ui.axis==='all'||f.axis===ui.axis)
    && (!ui.only100 || f.m100)
    && (!ui.memoOnly || (S.memos[f.id]||'').trim())
    && matchFormula(f, ui.q)
    && (!ui.hideBad || worst(f)!=='금기'));
}
function fBadges(f){
  let out=[]; const w=worst(f);
  out.push('<span class="badge gray">'+esc(AXIS_BY_ID[f.axis].label)+'</span>');
  if(f.m100) out.push('<span class="badge b100">100처방</span>');
  if(f.otc) out.push('<span class="badge otc">OTC</span>');
  else if(f.otcMod) out.push('<span class="badge otcvar">가미·변방 OTC</span>');
  else if(f.otcSame) out.push('<span class="badge otcsame">동일구성 OTC</span>');
  if(w) out.push('<span class="badge '+(w==='금기'?'rose':'amber')+'">'+w+'</span>');
  if((S.memos[f.id]||'').trim()) out.push('<span class="badge out">필기</span>');
  return out.join('');
}
function formulaListHtml(noHead){
  const list=formulaList();
  return (noHead? '' : '<div class="listcount"><h3>'+(ui.axis==='all'?'30처방 전수':AXIS_BY_ID[ui.axis].label+' 축 '+FORMULAS_BY_AXIS[ui.axis].length+'처방')+'</h3><span>'+list.length+'개</span></div>')+
    (list.length ? '<div class="groupcard"><div class="list">'+list.map(f=>
      '<button class="li" data-act="go" data-to="f/'+f.id+'">'+
        '<span class="axdot ax-'+f.axis+'" style="align-self:flex-start;margin-top:7px"></span>'+
        '<span class="txt"><span class="tt">'+esc(f.name)+'<span class="han">'+esc(f.hanja)+'</span></span>'+
          '<span class="ss">'+esc(f.signs[0])+(f.signs[1]?' · '+esc(f.signs[1]):'')+'</span>'+
          '<span class="rowbadges">'+fBadges(f)+'</span></span>'+
        ic('chev',16)+
      '</button>').join('')+'</div></div>'
      : '<div class="empty">'+ic('search',22)+'<div style="margin-top:8px">조건에 맞는 처방이 없어요</div></div>');
}

function rxHead(){
  const seen=rxSeen(), ld=lessonsDone();
  const pct=pctOf(seen+ld, F.length+LECTURES.length);
  return '<div class="pillarhead">'+
    '<p class="eyebrow">기둥 1 · 메인 교재</p>'+
    '<h1 class="h1" style="font-size:21px;margin-top:3px">30처방으로 보는 한방병리</h1>'+
    '<div class="ph-meter"><span class="pc-bar"><i style="width:'+pct+'%"></i></span>'+
      '<span class="pc-pct" style="color:var(--teal)">'+pct+'%</span></div>'+
    '<p class="hint" style="margin-top:6px">30처방 '+seen+'/'+F.length+' · 사례 강의 '+ld+'/'+LECTURES.length+' · 약징 '+HERBS.length+'종 · 100처방/OTC</p>'+
  '</div>';
}
function viewRx(sub){
  const tab = sub==='train' ? 'train'
            : (sub==='cur'||sub==='f'||sub==='l'||sub==='h') ? 'cur' : '';
  let body='';
  if(sub==='f') body=viewFormulaList();
  else if(sub==='l') body=viewLessonList();
  else if(sub==='h') body=viewHerbList();
  else if(tab==='cur') body=viewRxCur();
  else if(tab==='train') body=viewRxTrain();
  else body=viewRxDash();
  return topbar('30처방', false)+'<div class="tabbar">'+subTabs('rx',tab)+'</div>'+
    '<div class="main">'+rxHead()+body+'</div>';
}

/* ---------- 30처방 기둥 · 오늘 공부 (오늘의 처방 + 오늘 복습만) ---------- */
function rxTodayCard(it){
  const f=it.f, l=it.l;
  return '<section class="tcd rx'+(it.rx.done?' done':'')+'">'+
    '<div class="tcd-h">'+
      '<span class="tcd-ico">'+ic('book',16)+'</span>'+
      '<span class="tcd-k">오늘의 처방</span>'+
      '<span class="tcd-sp">'+esc(f.sub)+'</span>'+
      '<button class="tcd-check'+(it.rx.done?' on':'')+'" data-act="daycheck" data-id="rx" aria-label="오늘의 30처방 완료 표시">'+ic('check',13)+'</button>'+
    '</div>'+
    '<p class="tcd-name">'+esc(f.name)+'<span class="han">'+esc(f.hanja)+'</span></p>'+
    '<div class="tcd-badges">'+kindBadges(f)+'</div>'+
    '<p class="tcd-sub">'+esc(f.signs[0])+(f.signs[1]?' · '+esc(f.signs[1]):'')+'</p>'+
    '<button class="tcd-link" data-act="go" data-to="l/'+l.id+'">'+ic('book',12)+'<span>연결 사례 · '+esc(l.title)+'</span>'+ic('chev',12)+'</button>'+
    '<div class="tcd-foot">'+
      '<span class="tcd-min">'+ic('clock',11)+'약 15분</span>'+
      '<button class="tcd-go" data-act="go" data-to="f/'+f.id+'">공부하기'+ic('chev',12)+'</button>'+
    '</div>'+
  '</section>';
}
function viewRxDash(){
  const it=planItems();
  const due=pillarDue('rx');
  return (
    '<div class="sect-t"><h2>오늘 공부</h2><span>30처방 · 약 15분</span></div>'+
    rxTodayCard(it)+
    '<div class="sect-t"><h2>오늘 복습</h2><span>'+(due.length? due.length+'건 · 30처방·약징' : '없음')+'</span></div>'+
    revRows('rx')+revGoBtn('rx', due.length)+
    '<p class="hint" style="margin:12px 2px 0">오늘 복습에는 30처방 노트·본초 약징·케이스 카드가 1·3·7·21·45일 주기로 다시 나옵니다.</p>'
  );
}

/* ---------- 30처방 기둥 · 커리큘럼 (5축 30처방 + 사례 11강 + 약징 지도) ---------- */
function curBlock(o){
  return '<button class="cblk" data-act="go" data-to="'+o.to+'">'+
    '<span class="cblk-ico">'+ic(o.i,16)+'</span>'+
    '<span class="cblk-b"><b>'+esc(o.t)+'</b><span>'+esc(o.d)+'</span></span>'+
    '<span class="cblk-n">'+esc(o.n)+'</span>'+ic('chev',14)+
  '</button>';
}
function viewRxCur(){
  const seen=rxSeen(), ld=lessonsDone();
  const axes=AXES.map(a=>{
    const list=FORMULAS_BY_AXIS[a.id]||[];
    const n=list.filter(f=>S.visited[f.id]).length;
    return '<button class="axrow axr-'+a.id+'" data-act="axisc" data-id="'+a.id+'">'+
      '<span class="axrow-d"></span>'+
      '<span class="axrow-b"><span class="axrow-t">'+esc(a.label)+'<i>'+esc(a.hanja)+'</i></span>'+
        '<span class="axrow-s">'+esc(a.short)+'</span></span>'+
      '<span class="axrow-n">'+n+'<i>/'+list.length+'</i></span>'+
      '<span class="axrow-bar"><i style="width:'+pctOf(n,list.length)+'%"></i></span>'+
    '</button>';
  }).join('');
  return '<div class="sect-t"><h2>5축 30처방</h2><span>'+seen+'/'+F.length+' 읽음</span></div>'+
    '<div class="groupcard curcard"><div class="axlist">'+axes+'</div></div>'+
    '<p class="hint" style="margin:8px 2px 0">'+AXES.map(a=>esc(a.label)+' '+FORMULAS_BY_AXIS[a.id].length).join(' · ')+' = 30처방. 축을 누르면 그 축의 처방만 봅니다.</p>'+
    '<div class="sect-t"><h2>사례 강의 11강</h2><span>'+ld+'/'+LECTURES.length+' 완료</span></div>'+
    curBlock({to:'rx/l', i:'book', t:'사례 강의 목록', d:'3권 41강 = 사례 11 + 30처방 30 · 강의마다 확인 문제', n:ld+'/'+LECTURES.length})+
    '<div class="sect-t"><h2>약징 지도</h2><span>'+HERBS.length+'종</span></div>'+
    curBlock({to:'rx/h', i:'leaf', t:'본초 약징 사전', d:'약징에서 그 약재가 들어가는 처방과 역할까지', n:HERBS.length+'종'})+
    '<p class="hint" style="margin:12px 2px 0">읽기 → 사례 → 문진 순서로 쌓입니다. 꺼내 쓰는 연습은 실전훈련 탭에서 합니다.</p>';
}

/* ---------- 30처방 기둥 · 실전훈련 (30처방 전용만) ---------- */
const RX_TRAIN=[
  {to:'t/sx',       i:'talk',   t:'문진 역추적',   d:'증상 조합으로 5축 점수와 후보 처방을 좁힙니다', n:'5축 증상'},
  {to:'t/reaction', i:'pulse',  t:'재진 반응 판단', d:'복용 뒤 반응으로 계속·감량·중단을 고릅니다',   n:REACTIONS.length+'상황'},
  {to:'t/quiz',     i:'clip',   t:'케이스 퀴즈',   d:'축 → 처방 → 기간 → 금기 4단계',                 n:QUIZ.length+'문항'},
  {to:'t/hq',       i:'brain',  t:'약징 퀴즈',     d:'약징 한 줄만 보고 본초 맞히기',                 n:'10문항'},
  {to:'pairs',      i:'scale',  t:'30처방 감별',   d:'두 처방을 나란히 놓고 표지·문진·함정 비교',     n:PAIRS.length+'쌍', act:'pairs', wide:true},
  {to:'t/card',     i:'layers', t:'플래시카드',    d:'약재·구성·증상 카드를 뒤집어 외우기',           n:CARDS.length+'장', wide:true},
  {to:'dq/single_herb',  i:'leaf',  t:'교수님 · 단미 본초 퀴즈', d:'육계·건강처럼 표기가 다른 본초까지 맞히기', n:(DRCHOI.single_herb||{items:[]}).items.length+'문항'},
  {to:'dq/formula_name', i:'book',  t:'교수님 · 처방 이름 → 효능', d:'처방 이름을 보고 기능(효능)을 고르기',    n:(DRCHOI.formula_name||{items:[]}).items.length+'문항'}
];
const RX_REC=[
  {to:'t/sx',       t:'문진 역추적',    d:'증상을 2~5개 골라 축과 후보 처방을 좁혀 보세요', mins:5},
  {to:'t/reaction', t:'재진 반응 판단', d:'복용 뒤 반응 하나로 계속·감량·중단을 정해 보세요', mins:3},
  {to:'t/hq',       t:'약징 퀴즈',      d:'약징 한 줄만 보고 본초를 맞혀 보세요',            mins:3},
  {to:'t/quiz',     t:'케이스 퀴즈',    d:'축→처방→기간→금기 네 단계로 풀어 보세요',        mins:4}
];
const rxRec = () => RX_REC[daySeed()%RX_REC.length];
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
function viewRxTrain(){
  const rec=rxRec(), wrong=wrongIds().length;
  return '<div class="sect-t"><h2>실전훈련</h2><span>30처방 전용</span></div>'+
    '<p class="hint" style="margin:-2px 2px 11px">30처방 노트와 사례 강의에서 읽은 것을 문제로 꺼내 씁니다.</p>'+
    recBand(rec, 'rx')+
    '<div class="trg-grid">'+RX_TRAIN.map(o=>trainCard(o,'rx')).join('')+'</div>'+
    (wrong? '<button class="trg-note" data-act="go" data-to="t/wrong">'+ic('alert',14)+'<span>오답 노트</span><b>틀린 '+wrong+'문항</b>'+ic('chev',13)+'</button>':
      '<div class="trg-note off">'+ic('check',14)+'<span>오답 노트</span><b>아직 틀린 문제가 없어요</b></div>')+
    '<p class="hint" style="margin:12px 2px 0">맞힌 것도 1·3·7·21·45일 주기로 다시 꺼내고, 틀린 것은 오늘 복습으로 올립니다.</p>';
}

/* ---------- 처방 목록 ---------- */
function viewFormulaList(noHead){
  const badCount=S.safety.length? F.filter(f=>worst(f)==='금기').length:0;
  return '<div class="search">'+ic('search',17)+
      '<input id="fq" type="search" inputmode="search" placeholder="처방 · 약재 · 증상 · 내 필기 검색" value="'+esc(ui.q)+'" autocomplete="off">'+
      '<button data-act="clearq" aria-label="지우기" style="display:'+(ui.q?'grid':'none')+'">'+ic('x',15)+'</button>'+ 
    '</div>'+
    '<div class="chips grid3">'+
      '<button class="chip '+(ui.axis==='all'?'on':'')+'" data-act="axisf" data-id="all">전체 <b>'+F.length+'</b></button>'+
      AXES.map(a=>'<button class="chip '+(ui.axis===a.id?'on':'')+'" data-act="axisf" data-id="'+a.id+'">'+esc(a.label)+' <b>'+FORMULAS_BY_AXIS[a.id].length+'</b></button>').join('')+
    '</div>'+
    '<div class="chips" style="margin-top:4px">'+
      '<button class="chip '+(ui.only100?'on':'')+'" data-act="only100">100처방만</button>'+
      '<button class="chip '+(ui.memoOnly?'on':'')+'" data-act="memoonly">내 필기</button>'+
      '<button class="chip '+(ui.hideBad?'on':'')+'" data-act="hidebad">금기 숨기기</button>'+
    '</div>'+
    '<button class="saferow '+(S.safety.length?'on':'')+'" data-act="safety">'+
      ic('alert',15)+
      '<span>'+(S.safety.length? S.safety.map(c=>COND[c]).join(' · ') : '양약·기저질환 안전 필터')+'</span>'+
      (badCount?'<span class="cnt">금기 '+badCount+'</span>':'<span class="hint">'+(S.safety.length?'켜짐':'8가지')+' '+ic('chev',12)+'</span>')+
    '</button>'+
    '<div id="flist"'+(noHead?' data-nohead="1"':'')+'>'+formulaListHtml(noHead)+'</div>'+
    '<p class="hint" style="margin:10px 4px 2px">목록의 금기·주의는 처방 노트의 안전 요약입니다. 최종 판단은 원문과 환자 상태로.</p>';
}

/* ---------- 3권 · 30처방 전용 목록 (218방 처방 사전과 분리) ---------- */
function rx30Row(f){
  return '<button class="li" data-act="go" data-to="f30/'+f.id+'">'+
    '<span class="axdot ax-'+f.axis+'" style="align-self:flex-start;margin-top:7px"></span>'+
    '<span class="txt"><span class="tt">'+esc(f.name)+'<span class="han">'+esc(f.hanja)+'</span></span>'+
      '<span class="ss">'+esc(f.signs[0])+(f.signs[1]?' · '+esc(f.signs[1]):'')+'</span>'+
      '<span class="rowbadges">'+fBadges(f)+'</span></span>'+
    ic('chev',16)+'</button>';
}
function viewRx30(){
  const body=AXES.map(a=>{
    const list=FORMULAS_BY_AXIS[a.id]||[];
    if(!list.length) return '';
    return '<div class="listcount"><h3>'+esc(a.label)+' <span class="han">'+esc(a.hanja)+'</span></h3><span>'+list.length+'처방</span></div>'+
      '<div class="groupcard"><div class="list">'+list.map(rx30Row).join('')+'</div></div>';
  }).join('');
  return topbar('3권 · 30처방 심화', true)+'<div class="main">'+
    '<div class="pillarhead"><p class="eyebrow">3권 · 30처방 심화 해설</p>'+
      '<h1 class="h1" style="font-size:21px;margin-top:3px">30처방 심화 노트</h1>'+
      '<p class="hint" style="margin-top:6px">《30처방으로 보는 한방병리》 30방만 모은 목록입니다. 처방 사전(218방)과 분리되어 있고, 처방을 누르면 병리 축 · 약재 역할 · 문진 · 가감 · 금기 8개 섹션으로 들어갑니다.</p></div>'+
    body+
    '<p class="hint" style="margin:12px 4px 2px">전체 '+F.length+'방 · 축별 묶음은 학습용 분류입니다. 최종 판단은 원문과 환자 상태로.</p>'+
    '<div style="height:6px"></div></div>';
}

/* ---------- 3권 · 30처방 전용 상세 (f30) — 책 내용만. 처방 사전·유튜브 강의 요소는 넣지 않는다 ---------- */
function f30Sec(n,t,body){ return '<div class="f-sec"><h4><span class="n">'+n+'</span>'+t+'</h4>'+body+'</div>'; }
function f30Dose(d){
  const s=String(d==null?'':d);
  return !s ? '' : (/^[0-9.]+$/.test(s) ? s+'g' : s);
}
function viewFormula30(id){
  const f = F.find(x=>x.id===id);
  if(!f) return topbar('30처방', true)+'<div class="main"><div class="empty">처방을 찾을 수 없어요</div></div>';
  const a = AXIS_BY_ID[f.axis] || {label:'',hanja:'',short:'',def:''};
  const memo = S.memos[f.id]||'';
  const rec = S.review['f:'+f.id];
  const done = !!S.visited[f.id];
  const ingNote = f.ingNote || ((typeof ALLF_BY_ID!=='undefined' && ALLF_BY_ID[f.id]) ? ALLF_BY_ID[f.id].ingNote : '');

  const hero='<div class="f-hero">'+
      '<p class="eyebrow">3권 · 30처방 심화 해설</p>'+
      '<div><span class="f-nm">'+esc(f.name)+'</span>'+(f.hanja?'<span class="f-hj">'+esc(f.hanja)+'</span>':'')+'</div>'+
      '<p class="f-sb">'+esc(f.sub||'')+'</p>'+
      '<p class="f-src">'+esc(f.src||'')+'</p>'+
      '<div class="f-tags">'+
        (a.label?'<span class="badge gray">'+esc(a.label)+' 축</span>':'')+
        (done?'<span class="badge">'+ic('check',11)+' 학습 완료</span>':'')+
        (rec?'<span class="badge">복습 '+((rec.stage||0)+1)+'단계</span>':'')+
        (S.bookmarks.includes(f.id)?'<span class="badge out">북마크</span>':'')+
      '</div></div>';

  const s1=f30Sec(1,'5축 병리 해석',
    '<div class="saferow soft" style="margin:0 0 10px;align-items:flex-start">'+
      '<span class="axdot ax-'+f.axis+'" style="margin-top:5px"></span>'+
      '<span style="flex:1;min-width:0"><b style="font-size:12.5px">'+esc(a.label)+' '+esc(a.hanja)+' 축 — '+esc(a.short||'')+'</b>'+
      (a.def?'<span class="hint" style="display:block;margin:4px 0 0;font-weight:600;line-height:1.6">'+esc(a.def)+'</span>':'')+'</span>'+
    '</div>'+
    (f.path?'<p><b>병리</b> — '+esc(f.path)+'</p>':'')+
    ((f.signs||[]).length? '<p style="margin-top:11px;font-size:11px;font-weight:850;color:var(--muted);letter-spacing:.02em">핵심 표지증</p>'+
      '<div class="signchips" style="margin-top:6px">'+f.signs.map(x=>'<span class="signchip">'+esc(x)+'</span>').join('')+'</div>':''));

  const s2=f30Sec(2,'약재 역할표 <span class="sub">'+((f.herbs||[]).length)+'미</span>',
    '<div class="herbtable"><div class="ht-head"><span>약재</span><span>용량</span><span>역할(약징)</span></div>'+
      (f.herbs||[]).map(h=>'<div class="hrow"><span class="hr-n">'+esc(h[0])+'</span><span class="hr-d">'+esc(f30Dose(h[1]))+'</span><span class="hr-r">'+esc(h[2]||'')+'</span></div>').join('')+
    '</div>'+
    (ingNote?'<p class="hint" style="margin-top:8px">'+esc(ingNote)+'</p>':''));

  const s3=f30Sec(3,'핵심 문진 · 가감 · 감별',
    ((f.ask||[]).length? '<div class="askbox" style="margin-top:0"><div class="ab-h">'+ic('talk',12)+'핵심 문진</div><ul>'+
      f.ask.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'')+
    (f.modify?'<p style="margin-top:10px"><b>가감</b> — '+esc(f.modify)+'</p>':'')+
    (f.differ?'<p style="margin-top:6px"><b>감별</b> — '+esc(f.differ)+'</p>':''));

  const s4=f30Sec(4,'투약 기간 · 중단 · 주의',
    (f.period?'<p><b>투약 기간</b> — '+esc(f.period)+'</p>':'')+
    (f.stop?'<p style="margin-top:6px"><b>중단·전환</b> — '+esc(f.stop)+'</p>':'')+
    '<div class="cautbox"><div class="cb-h">'+ic('alert',12)+'주의 · 복약 체크</div>'+
      '<p>'+esc(f.caution||'등록된 주의는 없지만 임신·간신장 질환·복용 중인 양약은 항상 확인하세요.')+'</p>'+
      (f.safenote?'<p class="hint" style="margin-top:6px">'+esc(f.safenote)+'</p>':'')+'</div>');

  return topbar(f.name, true)+'<div class="main">'+hero+s1+s2+s3+s4+
    studyBox(f.id,'f:'+f.id)+
    f30Sec('+','내 필기장',
      '<div class="memo"><textarea id="fmemo" data-fid="'+f.id+'" placeholder="교재를 읽고 남은 생각, 헷갈린 점, 다음에 확인할 것">'+esc(memo)+'</textarea>'+
      '<div class="memo-foot"><span id="fmemoCount">'+memo.length+'자</span><span class="saved" id="fmemoSaved">자동 저장됨</span></div></div>'+
      '<div style="display:flex;gap:8px;margin-top:10px">'+
        '<button class="btn btn-ghost" style="flex:1" data-act="bookmark" data-id="'+f.id+'">'+ic('star',15)+' '+(S.bookmarks.includes(f.id)?'북마크 해제':'북마크')+'</button></div>')+
    '<div style="height:8px"></div></div>';
}

/* ---------- 강의 (3권 41강 = 30처방 + 사례 11강) ---------- */
const MODS_V2={1:'1권 · 한약의 경험',2:'2권 · 기초 한방병리',3:'3권 · 30처방 심화 해설'};
const F_NAME={}; F.forEach(f=>{ F_NAME[f.name]=f; });
function repChip(r){
  const f=ALLF_BY_NAME[r.name] || F_NAME[r.name];
  return f ? '<button class="herb-chip" data-act="go" data-to="f/'+f.id+'">'+esc(r.name)+' '+kindBadges(f)+' <i>'+esc(f.sub)+'</i></button>'
           : '<span class="herb-chip">'+esc(r.name)+' <i>30처방 밖</i></span>';
}
function lectureRow(l){
  const done=S.lessons[l.id]&&S.lessons[l.id].done;
  const started=S.lessons[l.id]&&S.lessons[l.id].note;
  return '<button class="li" data-act="go" data-to="l/'+l.id+'">'+
    '<span class="num '+(done?'done':'')+'">'+(done?ic('check',13):l.no)+'</span>'+
    '<span class="txt"><span class="tt">'+esc(l.title)+'</span><span class="ss">'+esc(l.sub)+'</span>'+
      '<span class="rowbadges">'+(started?'<span class="badge out">메모</span>':'')+'</span></span>'+
    ic('chev',16)+'</button>';
}
function viewLessonList(){
  const done=lessonsDone();
  return '<div class="saferow soft">'+ic('book',15)+
      '<span>사례 강의 '+done+'/11 · 30처방과 합쳐 41강</span></div>'+
    [1,2].map(m=>{
      const list=LECTURES.filter(l=>l.mod===m);
      const d=list.filter(l=>S.lessons[l.id]&&S.lessons[l.id].done).length;
      return '<div class="listcount"><h3>'+esc(MODS_V2[m])+'</h3><span>'+d+'/'+list.length+'</span></div>'+
        '<div class="groupcard"><div class="list">'+list.map(lectureRow).join('')+'</div></div>';
    }).join('')+
    '<div class="listcount"><h3>'+esc(MODS_V2[3])+'</h3><span>30처방</span></div>'+
    '<button class="card pad" style="width:100%;text-align:left;display:flex;gap:11px;align-items:center" data-act="go" data-to="rx30">'+
      '<span class="ch-ico" style="background:#0f766e;width:38px;height:38px;border-radius:12px">'+ic('leaf',17)+'</span>'+
      '<span style="flex:1;min-width:0"><span class="ch-t">30처방 심화 노트</span><span class="ch-s">병리 축 · 약재 역할 · 문진 · 가감 · 금기 8개 섹션</span></span>'+ic('chev',16)+'</button>'+ ''
    '<p class="hint" style="margin:10px 2px 2px">3권 41강 = 사례 강의 11 + 30처방 노트 30. 강의는 사례에서 축과 처방을 고르는 연습입니다.</p>';
}
function lectureQuizHtml(l){
  return l.quiz.map((q,qi)=>{
    const key=l.id+'|'+qi; const picked=ui.lq[key];
    const answered=picked!=null;
    return '<div class="card" style="padding:12px 13px;margin-top:8px">'+
      '<p style="font-size:13px;font-weight:800;line-height:1.5">Q'+(qi+1)+'. '+esc(q.q)+'</p>'+
      '<div class="opts" style="margin-top:8px">'+q.o.map((o,oi)=>{
        let cls='opt';
        if(answered){ if(oi===q.a) cls+=' right'; else if(oi===picked) cls+=' wrong'; }
        return '<button class="'+cls+'" data-act="lq" data-lid="'+l.id+'" data-qi="'+qi+'" data-oi="'+oi+'" '+(answered?'disabled':'')+'>'+
          '<span class="ol">'+String.fromCharCode(65+oi)+'</span><span>'+esc(o)+'</span><span class="om">'+ic(oi===q.a?'check':'x',15)+'</span></button>';
      }).join('')+'</div>'+
      (answered?'<div class="exp '+(picked===q.a?'':'bad')+'"><div class="eh">'+ic(picked===q.a?'check':'alert',13)+(picked===q.a?'정답':'오답')+' · 해설</div>'+esc(q.e)+'</div>':'')+
    '</div>';
  }).join('');
}
function viewLesson(id){
  const l=LECTURES.find(x=>x.id===id);
  if(!l) return topbar('강의', true)+'<div class="main"><div class="empty">강의를 찾을 수 없어요</div></div>';
  const rec=S.lessons[l.id]||{};
  return topbar('강의', true)+'<div class="main">'+
    '<div class="l-hero"><div class="l-kick"><span class="badge">'+esc(MODS_V2[l.mod])+'</span><span class="badge out">강 '+(l.mod)+'-'+l.no+'</span>'+(rec.done?'<span class="badge">'+ic('check',11)+' 읽음</span>':'')+'</div>'+
      '<h1 class="l-title">'+esc(l.title)+'</h1><p class="l-lead">'+esc(l.sub)+'</p></div>'+
    '<div class="f-sec"><h4><span class="n">1</span>왜 이렇게 보는가</h4>'+l.principle.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>'+
    '<div class="f-sec"><h4><span class="n">2</span>체화 포인트</h4><ul class="points">'+l.points.map((p,i)=>'<li><span class="dot">'+(i+1)+'</span><span>'+esc(p)+'</span></li>').join('')+'</ul></div>'+
    (l.compare? '<div class="f-sec"><h4><span class="n">3</span>'+esc(l.compare.title)+'</h4>'+
      '<div class="table-wrap"><table class="t4">'+cmpHead(l.compare.title)+'<tbody>'+
      l.compare.rows.map(r=>'<tr><th>'+esc(r[0])+'</th><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td></tr>').join('')+'</tbody></table></div>'+
      '<p class="hint" style="margin-top:8px">'+esc(l.compare.summary)+'</p></div>':'')+
    '<div class="f-sec"><h4><span class="n">'+(l.compare?4:3)+'</span>이 강의의 처방</h4><div class="herb-chips">'+l.reps.map(repChip).join('')+'</div></div>'+
    '<div class="f-sec"><h4><span class="n">'+(l.compare?5:4)+'</span>확인 문제</h4>'+lectureQuizHtml(l)+'</div>'+
    '<button class="btn '+(rec.done?'btn-soft':'btn-pri')+' btn-block" style="margin-top:16px" data-act="lessondone" data-id="'+l.id+'">'+(rec.done?ic('check',15)+' 읽음 표시됨 — 해제':'이 강의 읽음으로 표시')+'</button>'+
    '<div style="height:8px"></div></div>';
}


/* ---------- 약징 ---------- */
function herbList(){
  const q=ui.hq;
  return HERBS.filter(h=> (ui.hcat==='all'||h.cat===ui.hcat)
    && (!q || norm([h.name,h.hanja,h.jing,h.effect,h.meridian,h.cat].join(' ')).includes(norm(q))));
}
function herbListHtml(noHead){
  const list=herbList();
  return (noHead? '' : '<div class="listcount"><h3>본초 약징 사전</h3><span>'+list.length+'종</span></div>')+
    (list.length? '<div class="groupcard"><div class="list">'+list.map(h=>{
      const n=herbFormulas(h.name).length;
      return '<button class="li" data-act="go" data-to="h/'+encodeURIComponent(h.name)+'">'+
        '<span class="txt"><span class="tt">'+esc(h.name)+'<span class="han">'+esc(h.hanja)+'</span></span>'+
          '<span class="ss">'+esc(h.jing.split('.')[0])+'</span>'+
          '<span class="rowbadges"><span class="badge gray">'+esc(h.cat)+'</span>'+(n?'<span class="badge">'+n+'처방</span>':'')+'<span class="badge out">'+esc(h.nature)+' · '+esc(h.flavor)+'</span></span></span>'+
        ic('chev',16)+'</button>';
    }).join('')+'</div></div>'
      : '<div class="empty">'+ic('leaf',22)+'<div style="margin-top:8px">찾는 본초가 없어요</div></div>');
}
function viewHerbList(noHead){
  return '<div class="search">'+ic('search',17)+
      '<input id="hq" type="search" inputmode="search" placeholder="본초 · 약징 검색 (예: 자한, 담, 습)" value="'+esc(ui.hq)+'" autocomplete="off">'+
      '<button data-act="clearhq" aria-label="지우기" style="display:'+(ui.hq?'grid':'none')+'">'+ic('x',15)+'</button>'+
    '</div>'+
    '<div class="chips wrap">'+
      '<button class="chip '+(ui.hcat==='all'?'on':'')+'" data-act="hcat" data-id="all">전체 <b>'+HERBS.length+'</b></button>'+
      ['보기','보혈','활혈','이수','화담','이기','청열','해표','온리','기타'].map(c=>
        '<button class="chip '+(ui.hcat===c?'on':'')+'" data-act="hcat" data-id="'+c+'">'+c+'</button>').join('')+
    '</div>'+
    '<button class="rev-strip" style="margin-top:10px;background:linear-gradient(135deg,#0f766e,#0d9488)" data-act="go" data-to="t/hq">'+
      '<span class="rs-ico">'+ic('brain',18)+'</span>'+
      '<span><span class="rs-t">약징 퀴즈</span><span class="rs-n" style="font-size:13.5px">약징만 보고 본초 맞히기</span></span>'+
      '<span class="rs-go">10문항 '+ic('chev',14)+'</span></button>'+
    '<div id="hlist"'+(noHead?' data-nohead="1"':'')+'>'+herbListHtml(noHead)+'</div>'+
    '<p class="hint" style="margin:10px 4px 2px">약징은 그 약재를 쓰는 증상의 표지입니다. 들어가는 처방에서의 역할까지 함께 보세요.</p>';
}

/* ---------- 안전 필터 시트 ---------- */
function openSheet(title, body, center){
  closeSheet();
  const m=document.createElement('div');
  m.className='mask'+(center?' center':'');
  m.id='mask';
  m.innerHTML='<section class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div>'+
    '<div class="sheet-h"><div class="st">'+esc(title)+'</div><button class="iconbtn" data-act="closesheet">'+ic('x',18)+'</button></div>'+
    '<div>'+body+'</div></section>';
  m.addEventListener('click', e=>{ if(e.target===m) closeSheet(); });
  document.body.appendChild(m);
}
function closeSheet(){ const m=document.getElementById('mask'); if(m) m.remove(); }
function openSafety(){
  const body='<p class="hint" style="margin-bottom:11px">해당되는 상태를 켜면 30처방 목록에 <b>금기·주의</b>가 표시되고, 목록에서 걸러 볼 수 있어요. 판정은 처방 노트의 금기·양약 주의를 옮긴 요약입니다.</p>'+
    '<div class="cond-grid">'+Object.keys(COND).map(c=>'<button class="cond '+(S.safety.includes(c)?'on':'')+'" data-act="cond" data-id="'+c+'"><span>'+esc(COND[c])+'</span><span class="mk">'+ic('check',11)+'</span></button>').join('')+'</div>'+
    '<p class="hint" style="margin-top:11px">'+(S.safety.length? '현재 <b>'+S.safety.map(c=>COND[c]).join(' · ')+'</b> 기준 — 금기 '+F.filter(f=>worst(f)==='금기').length+'방, 주의 '+F.filter(f=>worst(f)==='주의').length+'방'
      : '아직 선택한 상태가 없어요.')+'</p>'+
    '<div style="margin-top:14px"><div class="section-t" style="margin:0 0 6px"><h2>자주 놓치는 조합</h2></div><ul class="dotlist">'+
      '<li><b>마황</b>(마황탕·태음조위탕) — 고혈압·부정맥·갑상선 항진·임신 금기</li>'+
      '<li><b>부자</b>(부자이중탕) — 심장약 병용 금기, 입·혀 저림 시 즉시 중단</li>'+
      '<li><b>감초·황기</b>(보중익기탕·귀비탕·소건중탕) — 고혈압·부종·저칼륨</li>'+
      '<li><b>활혈</b>(당귀수산·서각지황탕·사위탕) — 항응고제·임신·수술 전</li>'+
      '<li><b>대황</b>(소승기탕) — 임신·수유·허증·장폐색 금기</li></ul></div>'+
    '<button class="btn btn-pri btn-block" style="margin-top:14px" data-act="closesheet">적용하고 닫기</button>';
  openSheet('안전 필터', body);
}
function toggleBookmark(id){
  const i=S.bookmarks.indexOf(id);
  if(i>=0) S.bookmarks.splice(i,1); else S.bookmarks.push(id);
  save(); toast(i>=0?'북마크에서 뺐어요':'북마크에 담았어요');
}

function cmpHead(title){
  const head=(title.split('—')[0]||'').split(' vs ');
  if(head.length!==2) return '';
  return '<thead><tr><th></th><th>'+esc(head[0].trim())+'</th><th>'+esc(head[1].trim())+'</th></tr></thead>';
}
