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
    '<p class="hint" style="margin-top:6px">30처방 '+seen+'/'+F.length+' · 사례 강의 '+ld+'/'+LECTURES.length+' · 약징 '+HERBS.length+'종 · 백처방/OTC</p>'+
  '</div>';
}
function rxSubnav(cur){
  const items=[['', '오늘'],['l','사례 강의'],['t','훈련']];
  return '<div class="psub">'+items.map(([k,t])=>
    '<button class="'+(cur===k?'on':'')+'" data-act="go" data-to="rx'+(k?'/'+k:'')+'">'+t+'</button>').join('')+'</div>';
}
function viewRx(sub){
  const tab = (sub==='f'||sub==='l'||sub==='h'||sub==='t')? sub : '';
  let body='';
  if(tab==='f') body=viewFormulaList();
  else if(tab==='l') body=viewLessonList();
  else if(tab==='h') body=viewHerbList();
  else if(tab==='t') body=viewTrainMenu();
  else body=viewRxDash();
  return topbar('30처방', false)+'<div class="main">'+rxHead()+rxSubnav(tab)+body+'</div>';
}

/* ---------- 30처방 기둥 대시보드 (위: 오늘 분량·복습 / 아래: 커리큘럼·전용 실전) ---------- */
function toolCard(o){
  return '<button class="tool'+(o.wide?' wide':'')+(o.cls?' '+o.cls:'')+'" data-act="'+(o.act||'go')+'"'+
    (o.act? '' : ' data-to="'+o.to+'"')+'>'+
    '<span class="ti">'+ic(o.i,17)+'</span>'+
    (o.wide? '<span class="tw"><b>'+esc(o.t)+'</b><span class="d">'+esc(o.d)+'</span></span>'
           : '<b>'+esc(o.t)+'</b><span class="d">'+esc(o.d)+'</span>')+
  '</button>';
}
function viewRxDash(){
  const it=planItems();
  const f=it.f, l=it.l;
  const due=pillarDue('rx');
  const seen=rxSeen(), ld=lessonsDone();
  return (
    '<div class="sect-t"><h2>오늘의 30처방 공부</h2><span>약 15분</span></div>'+
    '<section class="study'+(it.rx.done?' done':'')+'">'+
      '<div class="st-h"><span class="st-k">오늘의 처방</span>'+
        '<button class="st-check'+(it.rx.done?' on':'')+'" data-act="daycheck" data-id="rx" aria-label="오늘의 30처방 완료 표시">'+ic('check',13)+'</button></div>'+
      '<p class="st-name">'+esc(f.name)+'<span class="han">'+esc(f.hanja)+'</span></p>'+
      '<p class="st-sub">'+esc(f.sub)+' · '+esc(f.signs[0])+'</p>'+
      '<button class="st-link" data-act="go" data-to="l/'+l.id+'">'+ic('book',13)+'<span>연결 사례 · '+esc(l.title)+'</span>'+ic('chev',13)+'</button>'+
      '<div class="st-foot">'+
        '<button class="btn btn-pri btn-sm" data-act="go" data-to="f/'+f.id+'">공부하기'+ic('chev',13)+'</button>'+
        '<button class="btn btn-ghost btn-sm" data-act="go" data-to="l/'+l.id+'">사례 강의</button></div>'+
    '</section>'+

    '<div class="sect-t"><h2>오늘 복습 · 30처방·약징</h2><span>'+(due.length? due.length+'건 · 오답 + 되살리기' : '없음')+'</span></div>'+
    revRows('rx')+revGoBtn('rx', due.length)+

    '<div class="sect-t"><h2>30처방 커리큘럼</h2><span>학습 지도</span></div>'+
    '<div class="stat3">'+
      '<button class="st3" data-act="go" data-to="formulas"><b>'+F.length+'</b><span>5축 처방</span><i>'+seen+'/'+F.length+' 읽음</i></button>'+
      '<button class="st3" data-act="go" data-to="rx/l"><b>'+LECTURES.length+'</b><span>사례 강의</span><i>'+ld+'/'+LECTURES.length+' 완료</i></button>'+
      '<button class="st3" data-act="go" data-to="herbs"><b>'+HERBS.length+'</b><span>본초 약징</span><i>사전 열기</i></button>'+
    '</div>'+
    '<p class="hint" style="margin-top:8px">'+AXES.map(a=>esc(a.label)+' '+FORMULAS_BY_AXIS[a.id].length).join(' · ')+' = 30처방. 사례 강의 11강을 합쳐 41강.</p>'+

    '<div class="sect-t"><h2>30처방 전용 실전</h2><span>읽은 것을 꺼내 쓰기</span></div>'+
    '<div class="tools">'+
      toolCard({to:'t/sx', t:'상태의학 문진 역추적', d:'증상 조합으로 축 점수와 후보 처방을 좁힘', i:'talk'})+
      toolCard({to:'t/reaction', t:'재진 반응 판단', d:'복용 후 반응으로 계속·감량·중단', i:'pulse'})+
      toolCard({to:'t/quiz', t:'케이스 퀴즈', d:'축 → 처방 → 기간 → 금기 4단계, 오답 노트', i:'clip'})+
      toolCard({to:'t/hq', t:'약징 퀴즈', d:'약징 설명만 보고 본초 맞히기', i:'brain'})+
      toolCard({act:'pairs', t:'30처방 감별·케이스 감별', d:'두 처방을 나란히 놓고 표지·문진·함정 비교', i:'scale', wide:true})+
    '</div>'+
    '<p class="hint" style="margin:10px 2px 2px">레고 조립·카운터 손님·한 줄 설명은 한의학 강의 기둥의 실전입니다.</p>'
  );
}

/* ---------- 탭 · 본초 색인 / 방제 색인 ---------- */
function viewHerbs(){
  return topbar('본초', false)+'<div class="main">'+
    '<div class="pillarhead"><p class="eyebrow">본초 · 약징 색인</p>'+
      '<h1 class="h1" style="font-size:21px;margin-top:3px">본초 약징 사전</h1>'+
      '<p class="hint" style="margin-top:6px">본초 '+HERBS.length+'종 · 약징에서 그 약재가 들어가는 처방으로. 100처방·OTC 본초 사전으로 넓힐 자리입니다.</p></div>'+
    viewHerbList(true)+'</div>';
}
function viewFormulas(){
  return topbar('방제', false)+'<div class="main">'+
    '<div class="pillarhead"><p class="eyebrow">방제 · 처방 색인</p>'+
      '<h1 class="h1" style="font-size:21px;margin-top:3px">처방 목록</h1>'+
      '<p class="hint" style="margin-top:6px">30처방 '+F.length+' · 5축 · 백처방/OTC 표시. 100처방+OTC 방제 사전으로 넓힐 자리입니다.</p></div>'+
    viewFormulaList(true)+'</div>';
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
      '<button class="chip '+(ui.only100?'on':'')+'" data-act="only100">백처방만</button>'+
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

/* ---------- 강의 (3권 41강 = 30처방 + 사례 11강) ---------- */
const MODS_V2={1:'1권 · 한약의 경험',2:'2권 · 기초 한방병리',3:'3권 · 30처방 심화 해설'};
const F_NAME={}; F.forEach(f=>{ F_NAME[f.name]=f; });
function repChip(r){
  const f=F_NAME[r.name];
  return f ? '<button class="herb-chip" data-act="go" data-to="f/'+f.id+'">'+esc(r.name)+' <i>'+esc(f.sub)+'</i></button>'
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
  return '<div class="saferow" style="background:var(--teal-soft2);border-color:#d7f3ec;color:var(--teal-ink)">'+ic('book',15)+
      '<span>사례 강의 '+done+'/11 · 30처방과 합쳐 41강</span></div>'+
    [1,2].map(m=>{
      const list=LECTURES.filter(l=>l.mod===m);
      const d=list.filter(l=>S.lessons[l.id]&&S.lessons[l.id].done).length;
      return '<div class="listcount"><h3>'+esc(MODS_V2[m])+'</h3><span>'+d+'/'+list.length+'</span></div>'+
        '<div class="groupcard"><div class="list">'+list.map(lectureRow).join('')+'</div></div>';
    }).join('')+
    '<div class="listcount"><h3>'+esc(MODS_V2[3])+'</h3><span>30처방</span></div>'+
    '<button class="card pad" style="width:100%;text-align:left;display:flex;gap:11px;align-items:center" data-act="go" data-to="formulas">'+
      '<span class="ch-ico" style="background:#0f766e;width:38px;height:38px;border-radius:12px">'+ic('leaf',17)+'</span>'+
      '<span style="flex:1;min-width:0"><span class="ch-t">30처방 심화 노트</span><span class="ch-s">병리 축 · 약재 역할 · 문진 · 가감 · 금기 8개 섹션</span></span>'+ic('chev',16)+'</button>'+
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

/* ---------- 처방 상세 ---------- */
function viewFormula(id){
  const f=FB[id];
  if(!f) return topbar('30처방', true)+'<div class="main"><div class="empty">처방을 찾을 수 없어요</div></div>';
  S.visited[f.id]=todayISO(); markStudy(); save();
  if(!S.review['f:'+f.id]) enqueue('f:'+f.id);   /* 공부한 처방은 1일 차 되살이기로 등록 */
  const memo=S.memos[f.id]||'';
  const safes=Object.keys(COND).filter(c=>f.safety&&f.safety[c]);
  const rec=S.review['f:'+f.id];
  const body=
    '<div class="f-hero">'+
      '<div><span class="f-nm">'+esc(f.name)+'</span><span class="f-hj">'+esc(f.hanja)+'</span></div>'+
      '<p class="f-sb">'+esc(f.sub)+' — '+esc(AXIS_BY_ID[f.axis].short)+'</p>'+
      '<p class="f-src">'+esc(f.src)+'</p>'+
      '<div class="f-tags">'+fBadges(f)+(rec?'<span class="badge">복습 '+((rec.stage||0)+1)+'단계</span>':'')+(S.bookmarks.includes(f.id)?'<span class="badge out">북마크</span>':'')+'</div>'+
    '</div>'+
    '<div class="f-sec"><h4><span class="n">1</span>병리 축 & 한방병리 원리</h4><p>'+esc(f.path)+'</p></div>'+
    '<div class="f-sec"><h4><span class="n">2</span>구성 약재 & 역할(약징)</h4>'+
      '<div class="herb-role">'+f.herbs.map(h=>
        '<button class="herb-line" data-act="go" data-to="h/'+encodeURIComponent(h[0])+'">'+
          '<span class="hn">'+esc(h[0])+(h[1]?'<span class="hg">'+h[1]+'g</span>':'')+'</span>'+
          '<span class="hr">'+esc(h[2]||'')+'</span></button>').join('')+'</div>'+
      '<p class="hint" style="margin-top:8px">약재를 누르면 약징과 다른 처방에서의 역할을 봐요.</p>'+
    '</div>'+
    '<div class="f-sec"><h4><span class="n">3</span>핵심 문진 질문</h4><ul class="qa">'+f.ask.map(a=>'<li>'+esc(a)+'</li>').join('')+'</ul>'+
      '<p class="hint" style="margin-top:9px">표지 — '+f.signs.map(esc).join(' · ')+'</p></div>'+
    '<div class="f-sec"><h4><span class="n">4</span>투약 기간 & 중단·전환</h4><p><b>기간</b> — '+esc(f.period)+'</p><p><b>중단·전환</b> — '+esc(f.stop)+'</p></div>'+
    '<div class="f-sec"><h4><span class="n">5</span>가감·합방의 원리</h4><p>'+esc(f.modify)+'</p><p style="margin-top:8px"><b>감별</b> — '+esc(f.differ)+'</p></div>'+
    '<div class="f-sec caution"><h4><span class="n">6</span>금기 · 양약·기저질환 주의</h4><p>'+esc(f.caution)+'</p>'+
      (safes.length? '<table class="safe-table"><thead><tr><th>상태</th><th>판정</th></tr></thead><tbody>'+
        safes.map(c=>'<tr><td>'+esc(COND[c])+'</td><td class="v-'+esc(f.safety[c])+'">'+esc(f.safety[c])+'</td></tr>').join('')+
        '</tbody></table><p class="hint" style="margin-top:8px">'+esc(f.safenote||'')+'</p>'
        : '<p class="hint" style="margin-top:6px">'+esc(f.safenote||'등록된 특별 주의는 없지만, 임신·간신장 질환·복용 중인 양약은 항상 확인하세요.')+'</p>')+
    '</div>'+
    '<div class="f-sec"><h4><span class="n">7</span>백처방 수재 · 일반의약품(OTC)</h4>'+
      '<p>'+(f.m100? '<b>수재</b> — 별표2 수재명 «'+esc(f.m100)+'»'+(f.m100!==f.name?' · 앱 표기와 이름이 다를 수 있습니다':'')+'. 조제 범위일 뿐 안전성·효능 판단이 아닙니다.'
        : '<b>백처방 외</b> — 조제지침서 별표2 목록에 없는 처방입니다. 임상 사용 시 조제 범위와 안전성을 따로 확인하세요.')+'</p>'+
      '<p>'+(f.otc? '<b>일반의약품(OTC)</b> — 완제품이 나와 있습니다'+(f.otcEx?' (예: '+f.otcEx.map(esc).join(' · ')+')':'')+'. 약국에서 처방전 없이 살 수 있다는 뜻이며, 금기·상호작용 확인은 그대로 필요합니다.'
        : f.otcMod? '<b>가미·변방으로 OTC 있음</b> — 원방 «'+esc(f.name)+'» 그대로의 완제품은 없고, 가미·변방('+f.otcMod.map(esc).join(' · ')+')으로 나와 있습니다. 가미·변방은 구성이 달라 같은 처방으로 보지 않습니다.'
        : f.otcSame? '<b>동일 구성 OTC</b> — 구성이 같은 완제품이 다른 이름·제형('+f.otcSame.map(esc).join(' · ')+')으로 나와 있습니다.'
        : '<b>일반의약품(OTC)</b> — 완제품 허가가 확인되지 않았습니다(전문의약품이거나 조제만 하는 처방).')+
      (f.otcNote?'<br><span class="hint">'+esc(f.otcNote)+'</span>':'')+'</p></div>'+
    '<div class="f-sec"><h4><span class="n">8</span>내 필기장</h4>'+
      '<div class="memo"><textarea id="fmemo" data-fid="'+f.id+'" placeholder="내 환자에서 본 반응, 헷갈린 점, 다음에 확인할 것">'+esc(memo)+'</textarea>'+
      '<div class="memo-foot"><span id="fmemoCount">'+memo.length+'자</span><span class="saved" id="fmemoSaved">자동 저장됨</span></div></div></div>'+
    '<div style="display:flex;gap:8px;margin-top:14px">'+
      '<button class="btn btn-ghost" style="flex:1" data-act="bookmark" data-id="'+f.id+'">'+ic('star',15)+' '+(S.bookmarks.includes(f.id)?'북마크 해제':'북마크')+'</button>'+
      '<button class="btn btn-soft" style="flex:1" data-act="addrev" data-id="f:'+f.id+'">'+ic('calendar',15)+' 어렵다 · 복습</button>'+
    '</div>'+
    '<p class="hint" style="margin-top:10px">감별이 헷갈리면 <b>30처방 · 훈련</b>에서 두 처방을 나란히 놓고 보세요.</p>';
  return topbar(f.name, true)+'<div class="main">'+body+'<div style="height:8px"></div></div>';
}

/* ---------- 본초 상세 ---------- */
function viewHerb(name){
  const h=H_BY_NAME[name];
  if(!h) return topbar('약징', true)+'<div class="main"><div class="empty">본초를 찾을 수 없어요</div></div>';
  const links=herbFormulas(name);
  const rec=S.review['h:'+name];
  if(!rec) enqueue('h:'+name);   /* 본 약징도 망각 주기로 다시 */
  return topbar(h.name, true)+'<div class="main">'+
    '<div class="f-hero">'+
      '<div><span class="f-nm">'+esc(h.name)+'</span><span class="f-hj">'+esc(h.hanja)+'</span></div>'+
      '<p class="f-sb">'+esc(h.cat)+' · '+esc(h.effect)+'</p>'+
      '<div class="f-tags"><span class="badge gray">'+esc(h.nature)+' 성</span><span class="badge gray">'+esc(h.flavor)+' 미</span><span class="badge gray">'+esc(h.meridian)+'</span>'+(rec?'<span class="badge">복습 '+((rec.stage||0)+1)+'단계</span>':'')+'</div>'+
    '</div>'+
    '<div class="f-sec"><h4><span class="n">1</span>약징 — 언제 이 약을 쓰나</h4><p>'+esc(h.jing)+'</p></div>'+
    '<div class="f-sec"><h4><span class="n">2</span>들어가는 처방 '+links.length+'개</h4>'+
      '<div class="herb-role">'+links.map(x=>
        '<button class="herb-line" data-act="go" data-to="f/'+x.f.id+'">'+
          '<span class="hn">'+esc(x.f.name)+(x.g?'<span class="hg">'+x.g+'g</span>':'')+'</span>'+
          '<span class="hr">'+esc(x.role)+'</span></button>').join('')+'</div>'+
      '<p class="hint" style="margin-top:8px">처방을 누르면 그 처방 노트로 이동해요.</p></div>'+
    '<div class="f-sec"><h4><span class="n">3</span>용량 · 주의</h4><p><b>용량</b> — '+esc(h.dose)+'</p><p>'+esc(h.caution)+'</p></div>'+
    '<div style="display:flex;gap:8px;margin-top:14px">'+
      '<button class="btn btn-ghost" style="flex:1" data-act="addrev" data-id="h:'+encodeURIComponent(name)+'">'+ic('calendar',15)+' 복습 등록</button>'+
      '<button class="btn btn-soft" style="flex:1" data-act="go" data-to="t/hq">'+ic('brain',15)+' 약징 퀴즈</button>'+
    '</div><div style="height:8px"></div></div>';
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
