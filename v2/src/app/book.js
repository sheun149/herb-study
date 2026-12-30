/* ===== 한약 공부방 · 교재판 (《30처방으로 보는 한방병리》) =====
   2026-12-16: 유튜브 232편 기둥을 걷어내고 교재 목차 중심으로 다시 짠 화면.
   · 홈 — 오늘의 공부 · 1~3권 진도 · 복습
   · #/b — 기둥 안쪽 (오늘 공부 / 커리큘럼 / 확인 문제)
   · #/b/<id> — 교재로 읽기 (표·도식·치험례·활용사례)
   · #/bc/<id> — 카드(쇼츠)로 넘겨 보기 (cards.js)
   · 교재 사진이 오지 않은 단원은 자리만 잡고 status 'wait' — 내용을 지어내지 않는다. */

/* ---------- 진도 ---------- */
function bkDone(st){ return !!(st && S.cur[st.id] && S.cur[st.id].done); }
function bkReadyN(){ return BOOK_READY.length; }
function bkDoneN(){ return BOOK_READY.filter(bkDone).length; }
function bkVolStat(vol){
  const all = BOOK_BY_VOL[vol] || [];
  const ready = all.filter(s=>s.ready);
  return { all:all.length, ready:ready.length, done:all.filter(bkDone).length };
}
function bkNext(){
  return BOOK_READY.find(s=>!bkDone(s)) || BOOK_READY[0] || null;
}
function bkGate(id){
  const qs = (BOOK_QUIZ[id]||[]);
  const rec = S.cur[id] || {};
  const g = Array.isArray(rec.gate) ? rec.gate : [];
  let n = 0;
  qs.forEach((q,i)=>{ if(g[i] === q.ans) n++; });
  return { qs:qs, g:g, n:n, pass: qs.length>0 && n===qs.length };
}
function bkHas(id){ return !!(BOOK_LESSONS[id] || (BOOK_CARDS && BOOK_CARDS[id])); }
function bkWhereShort(st){
  if(!st) return '';
  if(st.vol===1) return '1권 '+st.chapNo+' · '+st.sec;
  return st.volName;
}
function bkPages(st){
  if(!st || !st.p) return '';
  if(st.extra) return st.pspan || '';
  const p=st.p;
  if(st.vol===1) return '본문 p.'+p.body+' · 치험례 p.'+p.case+' · 활용사례 p.'+p.use;
  if(st.vol===3 && p.parts) return 'p.'+p.parts.join(' · ');
  return p.body? 'p.'+p.body : '';
}

/* ---------- 블록 렌더러 (표 · 도식 · 콜아웃) ---------- */
function bkBlocks(blocks){
  return (blocks||[]).map(b=>{
    if(!b) return '';
    if(b.t==='p') return '<p class="ls-p">'+b.text+'</p>';
    if(b.t==='h') return '<h5 class="ls-h">'+b.text+'</h5>';
    if(b.t==='bul') return '<ul class="bk-bul">'+b.items.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
    if(b.t==='q') return '<div class="ls-q"><div class="ls-q-k">'+ic('talk',12)+'<span>'+esc(b.label||'교재')+'</span></div>'+
      '<p class="ls-q-t">'+esc(b.text)+'</p>'+(b.by?'<p class="ls-q-by">'+esc(b.by)+'</p>':'')+'</div>';
    if(b.t==='quote') return '<blockquote class="ls-quote"><p>'+esc(b.text)+'</p>'+(b.by?'<cite>'+esc(b.by)+'</cite>':'')+'</blockquote>';
    if(b.t==='note') return '<div class="ls-note '+(b.kind||'')+'">'+(b.title?'<b>'+esc(b.title)+'</b>':'')+'<p>'+esc(b.text)+'</p></div>';
    if(b.t==='fig') return '<figure class="ls-fig">'+(b.title?'<figcaption>'+esc(b.title)+'</figcaption>':'')+b.svg+(b.cap?'<p class="ls-cap">'+esc(b.cap)+'</p>':'')+'</figure>';
    if(b.t==='tbl') return (b.wide?'<p class="ls-tblhint">표가 넓어 좌우로 밀어 볼 수 있어요 →</p>':'')+'<div class="ls-tblwrap'+(b.wide?' wide':'')+'"><table class="ls-tbl"><colgroup>'+(b.widths||[]).map(w=>'<col style="width:'+w+'">').join('')+'</colgroup>'+
      '<thead><tr>'+b.head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+
      b.rows.map(r=>'<tr>'+r.map((c,i)=>'<td'+(i===0?' class="ls-td-name"':'')+'>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    if(b.t==='rows') return '<div class="bk-rows">'+(b.title?'<div class="bk-rows-t"><b>'+esc(b.title)+'</b><span>'+esc(b.k||'')+'</span></div>':'')+
      (b.items||[]).map(it=>{const a=fld(it,['k','v']);return '<div class="bk-row"><span class="bk-row-k">'+esc(a[0])+'</span><span class="bk-row-v">'+esc(a[1])+'</span></div>';}).join('')+'</div>';
    if(b.t==='tiles') return (b.title?'<p class="bk-block-t">'+esc(b.title)+'</p>':'')+'<div class="ls-tiles">'+(b.items||[]).map(it=>{const a=fld(it,['a','n','d']);return '<div class="ls-tile">'+
      '<span class="ls-tile-a">'+esc(a[0])+'</span><div class="ls-tile-b"><b>'+esc(a[1])+'</b><span>'+esc(a[2])+'</span></div></div>';}).join('')+'</div>';
    if(b.t==='duo') return (b.title?'<p class="bk-block-t">'+esc(b.title)+'</p>':'')+'<div class="ls-duo">'+(b.items||[]).map(it=>{const a=fld(it,['k','h','d']);return '<div class="ls-duoc">'+
      '<span class="ls-duok">'+esc(a[0])+'</span><b>'+esc(a[1])+'</b><p>'+esc(a[2])+'</p></div>';}).join('')+'</div>';
    if(b.t==='reasons') return (b.title?'<p class="bk-block-t">'+esc(b.title)+'</p>':'')+'<div class="ls-reasons">'+(b.items||[]).map(it=>{const a=fld(it,['k','h','d']);return '<div class="ls-reason">'+
      '<span class="ls-reason-k">'+esc(a[0])+'</span><div><b>'+esc(a[1])+'</b><p>'+esc(a[2])+'</p></div></div>';}).join('')+'</div>';
    return '';
  }).join('');
}

/* ---------- 치험례 ---------- */
function bkCaseNo(c){ return c? (c.no!=null? c.no : c.id) : ''; }
function bkCaseRows(label, arr){
  if(!arr || !arr.length) return '';
  return '<div class="bk-case-k">'+label+'</div><ul class="bk-bul bk-case-l">'+arr.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
}
function bkCase(c){
  if(c.blocks){
    return '<details class="bk-case"><summary><span class="bk-case-id">치험례 '+bkCaseNo(c)+'</span>'+
        '<span class="bk-case-t">'+esc(c.ttl||'원문 그대로 펼쳐 보기')+'</span><span class="bk-chev">'+ic('down',15)+'</span></summary>'+
      '<div class="bk-case-b">'+
        (c.sub?'<p class="bk-case-sub">'+esc(c.sub)+'</p>':'')+
        (c.who?'<p class="bk-case-who">'+esc(c.who)+'</p>':'')+
        bkBlocks(c.blocks)+
      '</div></details>';
  }
  return '<details class="bk-case"><summary><span class="bk-case-id">치험례 '+bkCaseNo(c)+'</span>'+
      '<span class="bk-case-t">원문 그대로 펼쳐 보기</span><span class="bk-chev">'+ic('down',15)+'</span></summary>'+
    '<div class="bk-case-b">'+
      '<p class="bk-case-sub">'+esc(c.sub)+'</p>'+
      '<p class="bk-case-who">'+esc(c.who)+(c.src?' · '+esc(c.src):'')+'</p>'+
      '<div class="bk-case-k">[용모]</div><p class="bk-case-p">'+esc(c.mo)+'</p>'+
      '<div class="bk-case-k">[주증상]</div><ul class="bk-bul bk-case-l">'+c.main.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+
      bkCaseRows('[부증상]', c.sub2)+bkCaseRows('[참고증상]', c.ref)+
      '<div class="bk-case-k">[변증]</div><p class="bk-case-p">'+esc(c.byun)+'</p>'+
      '<div class="bk-case-k">[치법]</div><p class="bk-case-p">'+esc(c.chi)+'</p>'+
      '<div class="bk-case-k">[처방구성]</div><p class="bk-case-p">'+esc(c.plan)+'</p>'+
      '<div class="bk-case-k">[투약]</div><ul class="bk-bul bk-case-l">'+c.dose.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+
      '<div class="bk-case-k">[경과]</div><ul class="bk-bul bk-case-l">'+c.course.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+
      (c.recalls? '<div class="bk-case-k">회차별 확인</div><ul class="bk-bul bk-case-l">'+c.recalls.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+
      '<div class="bk-dosebox"><div class="bk-dose-h">'+ic('flask',13)+' [투약내역] '+esc(c.formula)+'</div>'+
        '<p class="bk-dose-hb">'+esc(c.herbs)+'</p></div>'+
    '</div></details>';
}

/* ---------- 활용사례 ---------- */
/* 처방(강의)마다 활용사례 묶음이 다르다 — BOOK_USE[id] 가 있으면 그것을, 없으면 p01의 BK_USE 를 쓴다 */
function bkUseGroups(id){
  if(typeof BOOK_USE !== 'undefined' && BOOK_USE && BOOK_USE[id]) return BOOK_USE[id];
  return (typeof BK_USE !== 'undefined' && BK_USE) ? BK_USE : [];
}
function bkUseCount(groups){ return (groups||[]).reduce((a,g)=>a+((g.items||[]).length),0); }
function bkUseSection(id){
  const groups0 = bkUseGroups(id);
  const head = '<div class="bk-usedash">'+
    '<div class="bk-usedash-n"><b>'+bkUseCount(groups0)+'</b><span>건 · '+groups0.length+'묶음</span></div>'+
    '<div class="bk-usedash-b">'+groups0.map(g=>'<span class="bk-usechip">'+esc(g.g)+(g.items.length>1?'-x<b>'+g.items.length+'</b>':'')+'</span>').join('')+'</div>'+
    '</div>'+
    '<p class="hint" style="margin:8px 2px 10px">교재는 같은 처방을 쓴 증례를 증상별로 묶어 번호만 달아 두었습니다. 묶음을 누르면 그 안의 사례가 펼쳐집니다.</p>';
  const groups = groups0.map(g=>{
    return '<details class="bk-use"><summary><span class="bk-use-no">'+g.g+'</span>'+
        '<span class="bk-use-t">'+esc(g.ttl)+'</span><span class="bk-use-n">'+g.items.length+'건</span>'+
        '<span class="bk-chev">'+ic('down',15)+'</span></summary>'+
      '<div class="bk-use-b">'+g.items.map(it=>'<div class="bk-userow">'+
        '<span class="bk-userow-no">'+esc(it[0])+'</span>'+
        '<span class="bk-userow-c"><b>'+esc(it[1])+'</b><span>'+esc(it[2])+'</span></span></div>').join('')+'</div></details>';
  }).join('');
  return head+groups;
}

/* ---------- 확인 문제 ---------- */
function bkQuizBlock(id){
  const g = bkGate(id);
  if(!g.qs.length) return '<p class="hint">이 단원의 확인 문제는 아직 없습니다.</p>';
  return '<div class="bk-quiz">'+g.qs.map((q,qi)=>{
    const picked = g.g[qi];
    const answered = picked!=null;
    const right = picked===q.ans;
    return '<div class="bk-q'+(answered?(right?' ok':' no'):'')+'">'+
      '<div class="bk-q-h"><span class="bk-q-n">'+ic(answered?(right?'check':'x'):'clip',12)+'</span>'+
        '<span class="bk-q-t">'+(qi+1)+'. '+esc(q.q)+'</span></div>'+
      '<div class="bk-q-opts">'+q.opts.map((o,oi)=>{
        const on = answered && oi===picked;
        const ans = answered && oi===q.ans;
        return '<button class="bk-q-o'+(ans?' ans':'')+(on&&!ans?' wrong':'')+'" data-act="bkans" data-id="'+esc(id)+'" data-qi="'+qi+'" data-oi="'+oi+'"'+(answered?' disabled':'')+'>'+
          '<span class="bk-q-o-n">'+'①②③④'[oi]+'</span><span>'+esc(o)+'</span></button>';
      }).join('')+'</div>'+
      (answered? '<p class="bk-q-why">'+(right?'정답 — ':'다시 — ')+esc(q.why)+'</p>':'')+
    '</div>';
  }).join('')+'</div>'+
  '<div class="bk-qsum"><span class="'+(g.pass?'on':'')+'">'+g.n+'/'+g.qs.length+' 통과</span>'+
    '<span class="hint">확인 문제는 완료 조건이 아니에요 — 본문을 다 봤으면 완료할 수 있어요.</span></div>';
}
/* 완료 버튼 — 확인 문제와 상관없이 언제나 누를 수 있고, 누를 때마다 교재 +1독 */
function bkDoneBtn(id){
  const st = bookStepById(id); if(!st) return '';
  const reads = stepReads(id);
  const todayDone = !!logTodayEntry(id, 'rx', 'book');
  if(todayDone){
    return '<div class="rd-fin"><div class="rd-fin-done">'+ic('check',15)+' 오늘 교재 '+reads.book+'독 완료</div>'+
      '<div class="rd-fin-row"><span class="rd-fin-note">오늘 기록에 교재 '+reads.book+'독이 쌓였어요. 내일 다시 보면 교재 '+(reads.book+1)+'독으로 쌓입니다.</span>'+
      '<button class="rd-undo" data-act="readundo" data-id="'+esc(id)+'" data-mode="book" data-pillar="rx">되돌리기</button></div></div>';
  }
  return '<div class="rd-fin"><button class="btn btn-pri rd-finbtn" data-act="bkdone" data-id="'+esc(id)+'">'+ic('check',15)+' 이 강의 완료 · 교재 '+(reads.book+1)+'독</button>'+
    '<p class="rd-fin-note">확인 문제는 완료 조건이 아니에요 — 본문을 다 봤으면 완료할 수 있어요. 누르면 오늘 기록에 소요 시간과 함께 <b>교재 '+(reads.book+1)+'독</b>이 쌓여요.</p></div>';
}

/* ---------- 목차 ---------- */
function bkToc(lesson){
  if(!lesson) return '';
  const items = lesson.sections.map((s,i)=>'<button class="bk-toc-i" data-act="bkanchor" data-to="bk-s'+i+'">'+
      '<span class="bk-toc-n">'+String(i+1).padStart(2,'0')+'</span><span class="bk-toc-t">'+esc(s.t.replace(/\s+·.*$/,''))+'</span></button>').join('');
  return '<div class="bk-toc"><div class="bk-toc-h">'+ic('menu',13)+' 이 강의 목차 <span>'+lesson.sections.length+'절</span></div>'+
    '<div class="bk-toc-list">'+items+'</div></div>';
}

/* ---------- 교재로 읽기 ---------- */
function viewBookStep(id){
  const st = bookStepById(id);
  const lesson = BOOK_LESSONS[id];
  if(!st) return topbar('교재', true)+'<div class="main"><div class="empty">단원을 찾을 수 없어요</div></div>';
  if(!lesson){
    return topbar(st.title, true)+'<div class="main">'+bkWaitCard(st)+'</div>';
  }
  const done = bkDone(st);
  sessStart('rx|book|'+id);
  const reads = stepReads(id);
  let no = 0;
  const body = lesson.sections.map((s,i)=>{
    let inner = '';
    if(s.caseId){ const c = BK_CASES.find(x=>x.id===s.caseId); inner = c? bkCase(c) : ''; }
    else if(s.useList){ inner = bkUseSection(id); }
    else inner = bkBlocks(s.blocks);
    return '<section class="f-sec bk-sec" id="bk-s'+i+'"><h4><span class="n">'+(++no)+'</span>'+esc(s.t)+
      (s.sub?' <span class="sub">'+esc(s.sub)+'</span>':'')+'</h4>'+inner+'</section>';
  }).join('');
  return topbar(lesson.title, true)+'<div class="main">'+
    '<div class="f-hero bk-hero">'+
      '<p class="eyebrow">'+esc(lesson.eyebrow)+'</p>'+
      '<h1 class="l-title" style="margin-top:6px">'+esc(lesson.title)+' <span class="bk-hanja">'+esc(lesson.hanja)+'</span></h1>'+
      '<p class="bk-lead">'+esc(lesson.lead)+'</p>'+
      '<div class="f-tags"><span class="badge">교재 본문</span><span class="badge gray">'+esc(bkPages(st))+'</span>'+
        (BOOK_CARDS[id]?'<span class="badge out">카드 '+BOOK_CARDS[id].length+'장</span>':'')+
        '<button class="badge" data-act="go" data-to="pdf/'+esc(id)+'" style="background:#0F766E;color:#fff">'+ic('clip',11)+' PDF로 보기</button>'+
        (done?'<span class="badge">'+ic('check',11)+' '+(reads.book?'교재 '+reads.book+'독':'')+(reads.book&&reads.card?' · ':'')+(reads.card?'카드 '+reads.card+'독':'')+(reads.pdf?' PDF '+reads.pdf+'독':'')+'</span>':'')+'</div>'+
      '<div class="bk-meta">'+lesson.meta.map(m=>'<div class="bk-meta-i"><span>'+esc(m[0])+'</span><b>'+esc(m[1])+'</b></div>').join('')+'</div>'+
    '</div>'+
    (st.extra ? '' : ycModeBar(id,'book'))+
    bkToc(lesson)+
    body+
    '<div class="section-t"><h2>확인 문제</h2><span class="tiny muted">'+(BOOK_QUIZ[id]||[]).length+'문항 · 확인용</span></div>'+
    bkQuizBlock(id)+
    bkDoneBtn(id)+
    '<p class="hint" style="margin:8px 2px 4px">교재 《30처방으로 보는 한방병리》 1권 '+esc(bkPages(st))+' 사진을 옮겨 정리한 학습용 본문입니다. 사진에서 읽지 못한 글자는 넣지 않았고, 원문과 다른 부분이 있으면 교재를 우선하세요.</p>'+
    '<div style="height:6px"></div></div>';
}

/* ---------- 아직 사진이 오지 않은 단원 ---------- */
function bkWaitCard(st){
  const next = st.vol===1 ? null : null;
  const line = st.vol===1
    ? '1권 본문 p.'+st.p.body+' · 만화 p.'+st.p.comic+' · 치험사례 p.'+st.p.case+' · 활용사례 p.'+st.p.use
    : st.vol===2 ? '2권 p.'+st.p.body : (st.p.parts? '3권 p.'+st.p.parts.join(' · ') : '');
  return '<div class="bk-wait">'+
    '<div class="bk-wait-ico">'+ic('clip',20)+'</div>'+
    '<h2 class="bk-wait-t">교재 사진 업로드 대기 중</h2>'+
    '<p class="bk-wait-p">'+esc(st.title)+' — '+esc(bookWhere(st))+'</p>'+
    '<p class="bk-wait-line">'+esc(line)+'</p>'+
    '<p class="hint" style="margin-top:10px">이 자리는 목차에 맞춰 비워 두었습니다. 교재 사진을 보내 주시면 보중익기탕처럼 본문·표·도식·카드로 채웁니다. 없는 내용을 지어내지 않습니다.</p>'+
    '<button class="btn btn-soft" style="margin-top:12px;width:100%" data-act="go" data-to="b">1권 목차로 돌아가기</button>'+
    '</div>';
}

/* ---------- 기둥 안쪽 (오늘 공부 / 커리큘럼 / 확인 문제) ---------- */
function viewBook(sub){
  const tab = sub==='cur'? 'cur' : sub==='quiz'? 'quiz' : '';
  const body = tab==='cur' ? viewBookCur() : tab==='quiz' ? viewBookQuizDash() : viewBookToday();
  const volbar = tab==='cur' ? bkVolBar() : '';
  return topbar('30처방으로 보는 한방병리', false)+'<div class="tabbar">'+subTabs('b',tab)+'</div>'+volbar+
    '<div class="main">'+bkPillarHead()+body+'</div>';
}
/* ---------- 커리큘럼 1·2·3권 탭 (2026-12-29) — 탭바 바로 밑에 sticky ---------- */
function bkVolBar(){
  const cur = [1,2,3].includes(ui.bkVol|0) ? (ui.bkVol|0) : 1;
  const seg = (v, name) => {
    const s = bkVolStat(v);
    return '<button class="vseg'+(cur===v?' on':'')+'" data-act="bkvol" data-vol="'+v+'"><b>'+v+'권 <em>'+s.all+'</em></b><span>'+name+'</span></button>';
  };
  return '<div class="volbar"><div class="volseg">'+seg(1,'한약의 경험')+seg(2,'기초한방병리')+seg(3,'처방해설')+'</div></div>';
}
function bkVolPdfBtn(v){
  return '<button class="volpdf" data-act="go" data-to="pdf/view/vol'+v+'">'+ic('clip',12)+v+'권 PDF</button>';
}
function bkPillarHead(){
  const st=bkVolStat(1), p=pctOf(st.ready, st.all);
  const d=bkDoneN(), r=bkReadyN();
  return '<div class="pillarhead">'+
    '<p class="eyebrow">교재 · '+BOOK.author+'</p>'+
    '<h1 class="h1" style="font-size:21px;margin-top:3px">30처방으로 보는 한방병리</h1>'+
    '<div class="ph-meter"><span class="pc-bar"><i style="width:'+p+'%"></i></span>'+
      '<span class="pc-pct">'+st.ready+'/'+st.all+'</span></div>'+
    '<p class="hint" style="margin-top:6px">1권 30처방 중 본문이 들어온 처방 <b>'+st.ready+'</b> · 학습 완료 <b>'+d+'/'+r+'</b> · 2권 33단원 · 3권 30처방도 본문이 들어왔습니다</p>'+
    readSumHTML('rx')+
  '</div>';
}
function viewBookToday(){
  const st = bkNext();
  const due = pillarDue('rx');
  const tod = S.cur[st.id] && S.cur[st.id].at;
  const g = bkGate(st.id);
  return '<div class="sect-t"><h2>오늘 공부</h2><span>'+esc(bkWhereShort(st))+'</span></div>'+
    '<section class="bk-today'+(bkDone(st)?' done':'')+'">'+
      '<div class="bk-today-h"><span class="bk-today-k">'+ic('book',14)+' 다음 강의</span>'+
        '<span class="bk-today-p">'+esc(bkPages(st))+'</span></div>'+
      '<p class="bk-today-n">'+esc(st.title)+' <span class="bk-today-hj">'+esc(st.hanja)+'</span></p>'+
      '<p class="bk-today-s">'+esc((BOOK_LESSONS[st.id]||{}).lead||st.memo||'')+'</p>'+
      '<div class="bk-today-m"><span>확인 '+g.qs.length+'문항 '+(g.pass?'통과':g.n+'/'+g.qs.length)+'</span>'+
        '<span>카드 '+(BOOK_CARDS[st.id]||[]).length+'장</span></div>'+
      '<div class="bk-today-btn">'+
        '<button class="btn btn-pri" data-act="go" data-to="pdf/'+st.id+'">교재로 읽기'+ic('chev',13)+'</button>'+
        '<button class="btn btn-soft" data-act="go" data-to="bc/'+st.id+'">카드로 넘기기</button>'+
      '</div>'+
    '</section>'+
    '<div class="sect-t"><h2>오늘 복습</h2><span>'+(due.length? due.length+'건':'없음')+'</span></div>'+
    revRows('rx')+revGoBtn('rx', due.length)+
    '<p class="hint" style="margin:12px 2px 0">복습은 강의를 완료로 표시하면 1·3·7·21·45일 간격으로 다시 나옵니다.</p>';
}
function viewBookCur(){
  const v1 = BOOK_V1_CH.map(ch=>{
    const rxAll = ch.secs.reduce((a,s)=>a+s.rx.length,0);
    const doneN = ch.secs.reduce((a,s)=>a+s.rx.filter(r=>bkDone(BOOK_STEP_BY_ID[r.id])).length,0);
    const readyN = ch.secs.reduce((a,s)=>a+s.rx.filter(r=>r.ready).length,0);
    const secs = ch.secs.map(sec=>{
      const rows = sec.rx.map(rx=>{
        const st=BOOK_STEP_BY_ID[rx.id], done=bkDone(st), ready=!!rx.ready;
        const r=stepReads(rx.id);
        const rd=(r.book||r.card) ? '<span class="bk-rx-r">'+readBadges(rx.id)+'</span>' : '';
        return '<button class="bk-rx'+(ready?' ready':'')+(done?' done':'')+'" data-act="'+(ready?'go':'bkwait')+'" data-to="pdf/'+rx.id+'" data-id="'+rx.id+'">'+
          '<span class="bk-rx-n">'+esc(rx.name)+'<i>'+esc(rx.hanja)+'</i></span>'+
          '<span class="bk-rx-b">'+(done? ic('check',12)+'완료' : ready? '열기' : '대기')+'</span>'+
          '<span class="bk-rx-s">p.'+rx.p.body+(ready?' · 본문·치험례·활용사례':' · 사진 대기')+'</span>'+
          rd+
        '</button>';
      }).join('');
      return '<div class="bk-sec-g"><div class="bk-sec-gt"><span class="bk-sec-no">'+esc(sec.id.split('-')[1])+'</span>'+esc(sec.title)+
        '<span class="bk-sec-n">'+sec.rx.length+'처방</span></div>'+rows+'</div>';
    }).join('');
    return '<div class="bk-chap"><div class="bk-chap-h"><span class="bk-chap-no">'+esc(ch.id)+'</span>'+
        '<b>'+esc(ch.title)+'</b><span class="bk-chap-n">'+doneN+'/'+rxAll+(readyN? ' · 본문 '+readyN:'')+'</span></div>'+secs+'</div>';
  }).join('');

  const v2 = BOOK_V2_CH.map(ch=>{
    const rows = ch.units.map(u=>{
      const st=BOOK_STEP_BY_ID[u.id], done=bkDone(st), ready=!!(BOOK_LESSONS[u.id]||BOOK_CARDS[u.id]);
      return '<button class="bk-rx'+(ready?' ready':'')+(done?' done':'')+'" data-act="'+(ready?'go':'bkwait')+'" data-to="pdf/'+u.id+'" data-id="'+u.id+'">'+
        '<span class="bk-rx-n">'+esc(u.name)+'</span>'+
        '<span class="bk-rx-s">p.'+u.page+'</span>'+
        '<span class="bk-rx-b">'+(done? ic('check',12)+'완료' : ready? '열기' : '대기')+'</span></button>';
    }).join('');
    return '<div class="bk-chap"><div class="bk-chap-h"><b>'+esc(ch.title)+'</b><span class="bk-chap-n">'+ch.units.length+'단원</span></div>'+
      (ch.desc?'<p class="bk-chap-d">'+esc(ch.desc)+'</p>':'')+rows+'</div>';
  }).join('');

  const v3 = BOOK_V3.map(([id,name,p])=>{
    const st=BOOK_STEP_BY_ID['q'+id], done=bkDone(st), ready=!!(BOOK_LESSONS[st.id]||BOOK_CARDS[st.id]);
    return '<button class="bk-rx'+(ready?' ready':'')+(done?' done':'')+'" data-act="'+(ready?'go':'bkwait')+'" data-to="pdf/'+st.id+'" data-id="'+st.id+'">'+
      '<span class="bk-rx-n">'+esc(name)+'<i>'+esc(BOOK_HANJA[id]||'')+'</i></span>'+
      '<span class="bk-rx-s">설명 p.'+p[0]+' · 단방복방 p.'+p[1]+' · 병신상증 p.'+p[2]+' · 계통 p.'+p[3]+' · 도표 p.'+p[4]+'</span>'+
      '<span class="bk-rx-b">'+(done? ic('check',12)+'완료' : ready? '열기' : '대기')+'</span></button>';
  }).join('');

  const s1=bkVolStat(1), s2=bkVolStat(2), s3=bkVolStat(3);
  const vNow = [1,2,3].includes(ui.bkVol|0) ? (ui.bkVol|0) : 1;
  const done1 = BOOK_V1_CH.reduce((a,ch)=>a+ch.secs.reduce((x,s)=>x+s.rx.filter(r=>bkDone(BOOK_STEP_BY_ID[r.id])).length,0),0);
  const head = (v, title, sub, doneN, allN) => '<div class="sect-t volhead"><h2>'+title+'</h2>'+
    '<span class="volmeta">완료 '+doneN+'/'+allN+'</span>'+bkVolPdfBtn(v)+'</div>';
  const extraRows = (vol) => {
    const ex = (typeof BOOK_EXTRA !== 'undefined' ? BOOK_EXTRA : []).filter(x=>x.vol===vol);
    if(!ex.length) return '';
    return '<div class="sect-t" style="margin-top:18px"><h2>부록</h2><span>'+ex.length+'개</span></div>'+
      ex.map(x=>'<button class="bk-rx ready" data-act="go" data-to="b/'+x.id+'" data-id="'+x.id+'">'+
        '<span class="bk-rx-n">'+esc(x.title)+'</span><span class="bk-rx-s">'+esc(x.sub||'')+'</span>'+
        '<span class="bk-rx-b">열기</span></button>').join('');
  };
  let out = '';
  if(vNow===1) out = head(1, '1권 · 한약의 경험', '', done1, s1.all) + v1 + extraRows(1) +
    '<p class="hint" style="margin:14px 2px 2px">1권 30처방의 본문·치험례·활용사례가 모두 들어왔습니다. ‘대기’는 아직 본문이 없는 자리입니다.</p>';
  else if(vNow===2) out = head(2, '2권 · 기초한방병리', '', s2.done, s2.all) + v2 + extraRows(2) +
    '<p class="hint" style="margin:14px 2px 2px">2권은 기초한방병리 33단원 — 도표·5축·문답으로 정리했습니다.</p>';
  else out = head(3, '3권 · 처방해설', '', s3.done, s3.all) + extraRows(3) + v3 +
    '<p class="hint" style="margin:14px 2px 2px">3권은 처방해설 30처방 — 처방마다 설명·단방복방·병신상증·계통처방·도표 5부입니다.</p>';
  return out;
}
function viewBookQuizDash(){
  const st = bkNext();
  const g = bkGate(st.id);
  return '<div class="sect-t"><h2>확인 문제</h2><span>본문이 들어온 강의 '+bkReadyN()+'개</span></div>'+
    '<div class="bk-qcard"><div class="bk-qcard-h"><span>'+esc(st.title)+'</span><b>'+g.n+'/'+g.qs.length+'</b></div>'+
      '<div class="bk-qcard-bar"><i style="width:'+pctOf(g.n,g.qs.length)+'%"></i></div>'+
      '<p class="hint">교재 본문·치험례·활용사례에서만 낸 문제입니다.</p>'+
      '<button class="btn btn-pri" style="width:100%;margin-top:10px" data-act="go" data-to="pdf/'+st.id+'">교재 PDF 열기'+ic('chev',13)+'</button>'+
    '</div>'+
    '<div class="sect-t"><h2>틀린 문제</h2><span>'+bkWrongN()+'문항</span></div>'+
    (bkWrongList()||'<p class="hint" style="margin:0 2px">아직 틀린 문제가 없습니다.</p>');
}
function bkWrongN(){
  let n=0; Object.keys(BOOK_QUIZ).forEach(id=>{ const g=bkGate(id); g.qs.forEach((q,i)=>{ if(g.g[i]!=null && g.g[i]!==q.ans) n++; }); }); return n;
}
function bkWrongList(){
  const out=[];
  Object.keys(BOOK_QUIZ).forEach(id=>{
    const g=bkGate(id), st=bookStepById(id);
    g.qs.forEach((q,i)=>{ if(g.g[i]!=null && g.g[i]!==q.ans) out.push({id:id, q:q, i:i, st:st}); });
  });
  if(!out.length) return '';
  return out.map(x=>'<button class="bk-wrong" data-act="go" data-to="pdf/'+x.id+'">'+
    '<span class="bk-wrong-t">'+esc(x.q.q)+'</span><span class="bk-wrong-s">'+esc(x.st?x.st.title:'')+' · '+(x.i+1)+'번</span>'+ic('chev',14)+'</button>').join('');
}

/* ---------- 사진 대기 안내 시트 ---------- */
function bkWaitSheet(id){
  const st = bookStepById(id);
  if(!st) return;
  const line = st.vol===1 ? '1권 · 본문 p.'+st.p.body+' · 만화 p.'+st.p.comic+' · 치험사례 p.'+st.p.case+' · 활용사례 p.'+st.p.use
    : st.vol===2 ? '2권 p.'+st.p.body
    : '3권 · 처방설명 p.'+st.p.parts[0]+' · 단방·복방 p.'+st.p.parts[1]+' · 병·신·상·증 p.'+st.p.parts[2]+' · 계통처방 p.'+st.p.parts[3]+' · 도표 p.'+st.p.parts[4];
  openSheet('교재 사진 대기 중',
    '<p style="font-size:15px;font-weight:850;letter-spacing:-.4px">'+esc(st.title)+'</p>'+
    '<p class="hint" style="margin-top:4px">'+esc(bookWhere(st))+'</p>'+
    '<div class="bk-waitsheet"><b>찍어 주실 쪽</b><span>'+esc(line)+'</span></div>'+
    '<p class="hint" style="margin-top:10px">사진을 보내 주시면 이 자리에 본문·비교표·도식·치험례 표·카드가 들어갑니다. 없는 내용은 채우지 않습니다.</p>'+
    '<button class="btn btn-pri" style="width:100%;margin-top:12px" data-act="closesheet">알겠어요</button>');
}
