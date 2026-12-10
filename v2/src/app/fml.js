/* ===== 한약 공부방 v2 · 처방 218방 · 본초 191종 (본편) ===== */

/* ---------- 좌표 정의 ---------- */
const COORD = {
  wei:    { label:'병위', items:['표','반표반리','리','상초','중초','하초','장부'] },
  xing:   { label:'병성', items:['한','열','허','실','조','습'] },
  matter: { label:'물질', items:['기','혈','수'] },
  method: { label:'치법', items:['발한','청열','온리','보익','소도','거담이수'] }
};
const METHOD_KO = { '거담이수':'거담·이수' };
const KIND_ORDER = ['100처방','OTC','기초·핵심'];
const fm = { q:'', wei:'all', xing:'all', matter:'all', method:'all', kind:'all', mine:false };
function fmAny(){ return fm.wei!=='all'||fm.xing!=='all'||fm.matter!=='all'||fm.method!=='all'||fm.mine; }
function fmActiveCount(){ return ['wei','xing','matter','method'].filter(k=>fm[k]!=='all').length + (fm.mine?1:0); }

function fmMatch(f){
  if(fm.kind!=='all' && !(f.kind||[]).includes(fm.kind)) return false;
  for(const k of ['wei','xing','matter','method']){
    if(fm[k]!=='all' && !(f[k]||[]).includes(fm[k])) return false;
  }
  if(fm.mine && !(S.memos[f.id]||'').trim()) return false;
  const q = fm.q;
  if(!q) return true;
  const hay = norm([f.name,f.hanja,f.sub,f.src,(f.signs||[]).join(' '),
    (f.herbs||[]).map(h=>h[0]).join(' '),(f.wei||[]).join(''),(f.xing||[]).join(''),
    (f.method||[]).join(''),(f.kind||[]).join(''),(f.aka||[]).join(' '),S.memos[f.id]||''].join(' '));
  return hay.includes(norm(q));
}
function fmList(){
  const list = ALLF.filter(fmMatch);
  return list;
}
function coordChips(f){
  const rows=[];
  [['wei','병위'],['xing','병성'],['matter','물질'],['method','치법']].forEach(([k,lab])=>{
    const vals=(f[k]||[]);
    if(!vals.length) return;
    rows.push('<div class="cqrow"><span class="cq-l">'+lab+'</span><span class="cq-v">'+
      vals.map(v=>'<span class="cq cq-'+k+'">'+esc(METHOD_KO[v]||v)+'</span>').join('')+'</span></div>');
  });
  return rows.join('');
}
function fmRow(f){
  return '<button class="li" data-act="go" data-to="f/'+f.id+'">'+
    '<span class="txt"><span class="tt">'+esc(f.name)+(f.hanja?'<span class="han">'+esc(f.hanja)+'</span>':'')+'</span>'+
      '<span class="ss">'+esc((f.signs||[]).slice(0,2).join(' · ')||f.sub||'')+'</span>'+
      '<span class="rowbadges">'+kindBadges(f)+
        '<span class="badge gray">'+esc((f.method||[]).map(m=>METHOD_KO[m]||m).join('·')||'—')+'</span>'+
        ((S.memos[f.id]||'').trim()?'<span class="badge out">필기</span>':'')+
      '</span></span>'+ic('chev',16)+'</button>';
}
function fmListHtml(){
  const list=fmList();
  return '<div class="listcount"><h3>'+esc(fmTitle())+'</h3><span>'+list.length+'방</span></div>'+
    (list.length? '<div class="groupcard"><div class="list">'+list.map(fmRow).join('')+'</div></div>'
     : '<div class="empty">'+ic('search',22)+'<div style="margin-top:8px">조건에 맞는 처방이 없어요</div>'+
       '<button class="btn btn-ghost btn-sm" style="margin-top:12px" data-act="fmreset">필터 비우기</button></div>');
}
function fmTitle(){
  if(fm.kind!=='all') return fm.kind==='100처방'? '100처방 100방' : fm.kind+' 처방';
  if(fmAny()) return '조건에 맞는 처방';
  return '처방 전체';
}
function fmFilterChips(){
  const out=[];
  [['wei','병위'],['xing','병성'],['matter','물질'],['method','치법']].forEach(([k,lab])=>{
    if(fm[k]!=='all') out.push('<button class="afchip" data-act="fmclear" data-k="'+k+'">'+lab+' · '+esc(METHOD_KO[fm[k]]||fm[k])+ic('x',11)+'</button>');
  });
  if(fm.mine) out.push('<button class="afchip" data-act="fmclear" data-k="mine">내 필기'+ic('x',11)+'</button>');
  return out.length? '<div class="afchips">'+out.join('')+'</div>' : '';
}
function viewFormulas(){
  const n=ALLF.length;
  const n100=ALLF.filter(f=>(f.kind||[]).includes('100처방')).length;
  const notc=ALLF.filter(f=>f.otc).length;
  const ncore=ALLF.filter(f=>(f.kind||[]).includes('기초·핵심')).length;
  return topbar('처방', false)+'<div class="main">'+
    '<div class="pillarhead"><p class="eyebrow">처방 색인 · OTC 마스터</p>'+
      '<h1 class="h1" style="font-size:21px;margin-top:3px">처방 사전 '+n+'방</h1>'+
      '<p class="hint" style="margin-top:6px">100처방 '+n100+' · OTC '+notc+' · 기초·핵심 '+ncore+' — 한 처방이 여러 배지에 들 수 있어 합계('+(n100+notc+ncore)+')는 전체 '+n+'방보다 큽니다.</p></div>'+
    '<div class="search">'+ic('search',17)+
      '<input id="fmq" type="search" inputmode="search" placeholder="처방 · 약재 · 증상 · 내 필기" value="'+esc(fm.q)+'" autocomplete="off">'+
      '<button data-act="fmclearq" aria-label="지우기" style="display:'+(fm.q?'grid':'none')+'">'+ic('x',15)+'</button></div>'+
    '<div class="fmbar">'+
      '<div class="chips" style="margin:0;flex:1">'+
        '<button class="chip '+(fm.kind==='all'?'on':'')+'" data-act="fmkind" data-id="all">전체</button>'+
        KIND_ORDER.map(k=>'<button class="chip '+(fm.kind===k?'on':'')+'" data-act="fmkind" data-id="'+k+'">'+k+'</button>').join('')+
      '</div>'+
      '<button class="fmfilter'+(fmActiveCount()?' on':'')+'" data-act="fmopen">'+ic('scale',15)+'필터'+(fmActiveCount()?' '+fmActiveCount():'')+'</button>'+
    '</div>'+
    fmFilterChips()+
    '<div id="fmlist">'+fmListHtml()+'</div>'+
    '<p class="hint" style="margin:12px 4px 2px">좌표(병위·병성·물질·치법)는 학습용 분류입니다. 한 처방이 여러 자리에 걸리므로 겹쳐 보이는 것이 정상이고, 최종 판단은 원문과 환자 상태로 합니다.</p>'+
    '<div style="height:6px"></div></div>';
}
function openFmFilter(){
  const body = Object.keys(COORD).map(k=>{
    const g=COORD[k];
    return '<div class="fmgroup"><div class="fmgroup-t">'+g.label+'</div><div class="chips wrap">'+
      '<button class="chip '+(fm[k]==='all'?'on':'')+'" data-act="fmset" data-k="'+k+'" data-id="all">전체</button>'+
      g.items.map(v=>'<button class="chip '+(fm[k]===v?'on':'')+'" data-act="fmset" data-k="'+k+'" data-id="'+v+'">'+esc(METHOD_KO[v]||v)+'</button>').join('')+
      '</div></div>';
  }).join('')+
  '<div class="fmgroup"><div class="fmgroup-t">내 기록</div><div class="chips wrap">'+
    '<button class="chip '+(fm.mine?'on':'')+'" data-act="fmset" data-k="mine" data-id="'+(fm.mine?'0':'1')+'">내 필기 있는 처방만</button>'+
  '</div></div>'+
  '<div style="display:flex;gap:8px;margin-top:14px"><button class="btn btn-ghost" style="flex:1" data-act="fmreset">비우기</button>'+
  '<button class="btn btn-pri" style="flex:1.4" data-act="closesheet">'+fmList().length+'방 보기</button></div>';
  openSheet('좌표 필터', body);
}

/* ---------- 학습 완료 · 복습 등록 (열람과 분리) ---------- */
function studyBox(vkey, rkey, hint){
  const done=!!S.visited[vkey];
  const rec=S.review[rkey];
  return '<div class="f-sec studybox"><h4><span class="n">✓</span>학습 기록</h4>'+
    '<p class="hint" style="margin:-2px 0 9px">'+(hint||'읽기만 해서는 진도·오늘 완료·복습에 들어가지 않습니다. 공부를 마쳤을 때 직접 표시해 주세요.')+'</p>'+
    '<div class="study-act">'+
      '<button class="btn '+(done?'btn-out':'btn-pri')+'" data-act="studydone" data-key="'+esc(vkey)+'" data-rkey="'+esc(rkey)+'">'+ic(done?'checkc':'check',15)+' '+(done?'학습 완료 · '+esc(fmtKo(S.visited[vkey]))+' (해제)':'학습 완료로 표시')+'</button>'+
      '<button class="btn btn-soft" data-act="addrev" data-id="'+esc(rkey)+'">'+ic('calendar',15)+' '+(rec?stageLabel(rec.stage||0)+' · '+esc(fmtKo(rec.due)):'복습 등록')+'</button>'+
    '</div></div>';
}

/* ---------- 처방 상세 (5단) ---------- */
function ytStepsFor(name){
  const out=[];
  CURRICULUM.forEach(t=>t.steps.forEach(st=>{
    let hit = (st.memo||'').includes(name) || (st.title||'').includes(name);
    const links=(st.links||[]).filter(l=>String(l.t||'').includes(name));
    const cards=(st.cards||[]).filter(c=>String(c.n||'').includes(name)||String(c.d||'').includes(name));
    if(hit||links.length||cards.length) out.push({trackNo:t.no+1, track:t.title, step:st, links, cards});
  }));
  return out;
}
const STEP_FALLBACK = {
  '발한':'m4', '청열':'m4', '온리':'m7', '보익':'m8', '소도':'c3', '거담이수':'c2'
};
function fallbackStep(f){
  let id=null;
  if((f.matter||[]).includes('혈')) id='c4b';
  if(!id) for(const m of (f.method||[])){ if(STEP_FALLBACK[m]){ id=STEP_FALLBACK[m]; break; } }
  if(!id && (f.wei||[]).includes('하초')) id='m8b';
  if(!id) id='m1';
  for(const t of CURRICULUM){ const st=t.steps.find(x=>x.id===id); if(st) return {trackNo:t.no+1, track:t.title, step:st, links:[], cards:[], approx:true}; }
  return null;
}
function lectureFor(name){
  return LECTURES.find(l=>(l.reps||[]).some(r=>r.name===name)) || null;
}
function safeTable(f){
  const keys=Object.keys(COND).filter(c=>f.safety&&f.safety[c]);
  if(!keys.length) return '';
  return '<div class="table-wrap"><table class="t4 safe-table"><thead><tr><th>상태</th><th>판정</th></tr></thead><tbody>'+
    keys.map(c=>'<tr><td>'+esc(COND[c])+'</td><td class="v-'+esc(f.safety[c])+'">'+esc(f.safety[c])+'</td></tr>').join('')+
    '</tbody></table></div>';
}
function legoHtml(f){
  const L=f.lego||{bases:[],added:[]};
  const bases=(L.bases||[]).map(b=>
    '<div class="legobase"><span class="lb-k">기본방</span><b>'+esc(b.name)+'</b>'+
    '<span class="lb-h">'+(b.herbs||[]).map(esc).join(' · ')+'</span></div>').join('');
  const add=(L.added||[]);
  const addHtml = add.length
    ? '<div class="lego-add"><span class="lb-k">더한 약재</span><div class="lego-bricks">'+
      add.map(n=>'<button class="lbrick" data-act="go" data-to="h/'+encodeURIComponent(n)+'">'+ic('plus',10)+esc(n)+'</button>').join('')+'</div></div>'
    : '<p class="hint" style="margin-top:8px">기본방 구성 그대로입니다 — 더한 약재가 없어요.</p>';
  return '<div class="lego">'+(bases||'<div class="legobase"><span class="lb-k">구성</span><b>군약 중심</b><span class="lb-h">'+(f.herbs||[]).slice(0,3).map(h=>esc(h[0])).join(' · ')+'</span></div>')+
    '<div class="lego-flow">'+ic('down',14)+'</div>'+addHtml+'</div>';
}
function viewFormula(id){
  const f=FB[id];
  if(!f) return topbar('처방', true)+'<div class="main"><div class="empty">처방을 찾을 수 없어요</div></div>';
  const memo=S.memos[f.id]||'';
  const rec=S.review['f:'+f.id];
  const done=!!S.visited[f.id];
  const lec=lectureFor(f.name);
  let steps=ytStepsFor(f.name);
  let stepApprox=false;
  if(!steps.length){ const fb=fallbackStep(f); if(fb){ steps=[fb]; stepApprox=true; } }
  const sec=(n,t,body)=>'<div class="f-sec"><h4><span class="n">'+n+'</span>'+t+'</h4>'+body+'</div>';

  const hero='<div class="f-hero">'+
      '<div><span class="f-nm">'+esc(f.name)+'</span>'+(f.hanja?'<span class="f-hj">'+esc(f.hanja)+'</span>':'')+'</div>'+
      '<p class="f-sb">'+esc(f.sub||'')+'</p>'+
      '<p class="f-src">'+esc(f.src||'')+'</p>'+
      '<div class="f-tags">'+kindBadges(f)+(f.axis&&AXIS_BY_ID[f.axis]?'<span class="badge gray">'+esc(AXIS_BY_ID[f.axis].label)+' 축</span>':'')+(done?'<span class="badge">'+ic('check',11)+' 학습 완료</span>':'')+(rec?'<span class="badge">복습 '+((rec.stage||0)+1)+'단계</span>':'')+(S.bookmarks.includes(f.id)?'<span class="badge out">북마크</span>':'')+'</div>'+
    '</div>';

  const coords=sec(1,'성질 · 좌표 · 배지',
    '<div class="naturebox"><span class="nb-t">'+esc(f.nature.temp)+'</span><span class="nb-x">'+esc(f.nature.xu)+'</span>'+
      '<span class="nb-h">온성 약재 '+f.nature.warm+' · 한성 약재 '+f.nature.cold+'</span></div>'+
    '<div class="coordwrap">'+coordChips(f)+'</div>'+
    (f.otc? '<div class="otcbox"><div class="ob-h">'+ic('flask',13)+'OTC 완제</div>'+
      '<p class="ob-p"><b>'+esc(f.otcRep||'')+'</b>'+(f.otcForms?'<span class="hint"> · 제형 '+esc(f.otcForms)+'</span>':'')+'</p>'+
      ((f.otcProducts||[]).length>1? '<p class="hint" style="margin-top:5px">예: '+(f.otcProducts||[]).slice(1).map(p=>esc(p.name)).join(' · ')+'</p>':'')+
      (f.otcNote? '<p class="hint" style="margin-top:4px">'+esc(f.otcNote)+'</p>':'')+'</div>'
      : '<p class="hint" style="margin-top:8px">일반의약품 완제품 허가가 확인되지 않은 처방입니다(전문의약품이거나 조제만).</p>'));

  const s2=sec(2,'레고 합방 구조', legoHtml(f)+
    '<p class="hint" style="margin-top:8px">기본방 위에 약재를 빼고 더해 만든 구조입니다. 약재를 누르면 본초 카드로 가요.</p>');

  const rows=(f.herbs||[]).map(h=>
    '<button class="hrow" data-act="go" data-to="h/'+encodeURIComponent(h[0])+'">'+
      '<span class="hr-n">'+esc(h[0])+'</span><span class="hr-d">'+esc(h[1]||'')+'</span>'+
      '<span class="hr-r">'+esc(h[2]||'')+'</span></button>').join('');
  const s3=sec(3,'약재 역할표 <span class="sub">'+((f.herbs||[]).length)+'미</span>',
    '<div class="herbtable"><div class="ht-head"><span>약재</span><span>용량</span><span>역할(약징)</span></div>'+
    rows.replace(/data-act="go"/g,'data-act="go"')+'</div>'+
    (f.ingNote?'<p class="hint" style="margin-top:8px">'+esc(f.ingNote)+'</p>':'')+
    '<p class="hint" style="margin-top:8px">약재를 누르면 그 본초의 성미·귀경과 다른 처방에서의 역할로 이동합니다.</p>');

  const s4=sec(4,'적응증 · 감별 · 안전/복약',
    ((f.signs||[]).length? '<div class="signchips">'+(f.signs||[]).map(x=>'<span class="signchip">'+esc(x)+'</span>').join('')+'</div>':'')+
    (f.path? '<p style="margin-top:9px">'+esc(f.path)+'</p>':'')+
    ((f.ask||[]).length? '<div class="askbox"><div class="ab-h">'+ic('talk',12)+'핵심 문진</div><ul>'+f.ask.map(a=>'<li>'+esc(a)+'</li>').join('')+'</ul></div>':'')+
    (f.period? '<p style="margin-top:9px"><b>투약 기간</b> — '+esc(f.period)+'</p>':'')+
    (f.stop? '<p style="margin-top:6px"><b>중단·전환</b> — '+esc(f.stop)+'</p>':'')+
    (f.modify? '<p style="margin-top:6px"><b>가감</b> — '+esc(f.modify)+'</p>':'')+
    (f.differ? '<p style="margin-top:6px"><b>감별</b> — '+esc(f.differ)+'</p>':'')+
    '<div class="cautbox"><div class="cb-h">'+ic('alert',12)+'주의 · 복약 체크</div>'+
      '<p>'+esc(f.caution||'등록된 주의는 없지만 임신·간신장 질환·복용 중인 양약은 항상 확인하세요.')+'</p>'+
      safeTable(f)+(f.safenote?'<p class="hint" style="margin-top:6px">'+esc(f.safenote)+'</p>':'')+'</div>');

  let s5='';
  if(lec||steps.length){
    s5=sec(5,'연결 강의',
      (lec? '<div class="ltie"><span class="badge">사례 강의</span><button class="ltie-t" data-act="go" data-to="l/'+lec.id+'">'+esc(lec.title)+'</button>'+
        '<p class="hint">'+esc(lec.sub)+'</p></div>':'')+
      (stepApprox?'<p class="hint" style="margin:0 0 7px">이 처방이 직접 나오는 스텝은 아직 없어, 같은 치법의 스텝을 붙였습니다.</p>':'')+
      steps.map(x=>'<div class="ltie"><span class="badge gray">트랙 '+x.trackNo+(x.approx?' · 관련':'')+'</span>'+
        '<button class="ltie-t" data-act="go" data-to="y/'+x.step.id+'">'+esc(x.step.title)+'</button>'+
        (x.links.length? '<div class="lticks">'+x.links.map(l=>'<a href="'+esc(l.u)+'" target="_blank" rel="noopener">'+ic('play',10)+esc(l.t)+'</a>').join('')+'</div>':'')+
        (x.cards.length? '<div class="lticks">'+x.cards.map(c=>'<a href="'+esc(c.u||'#')+'" target="_blank" rel="noopener">'+ic('play',10)+esc(c.n)+'</a>').join('')+'</div>':'')+
        '</div>').join('')+
      '<a class="lticks all" href="https://drchoi2019.github.io/study/index.html?lang=ko" target="_blank" rel="noopener">'+ic('link',11)+'교수님 강의노트에서 「'+esc(f.name)+'」 관련 표 보기</a>');
  } else {
    s5=sec(5,'연결 강의','<p class="hint">이 처방에 바로 연결된 30처방 노트·유튜브 스텝은 아직 없습니다. 처방 이름으로 채널을 검색해 보세요.</p>'+
      '<a class="lticks all" href="https://www.youtube.com/@acupunctureclass/search?query='+encodeURIComponent(f.name)+'" target="_blank" rel="noopener">'+ic('play',11)+'@acupunctureclass에서 「'+esc(f.name)+'」 검색</a>');
  }

  return topbar(f.name, true)+'<div class="main">'+hero+coords+s2+s3+s4+s5+
    studyBox(f.id, 'f:'+f.id)+
    sec('+','내 필기장',
      '<div class="memo"><textarea id="fmemo" data-fid="'+f.id+'" placeholder="내 환자에서 본 반응, 헷갈린 점, 다음에 확인할 것">'+esc(memo)+'</textarea>'+
      '<div class="memo-foot"><span id="fmemoCount">'+memo.length+'자</span><span class="saved" id="fmemoSaved">자동 저장됨</span></div></div>'+
      '<div style="display:flex;gap:8px;margin-top:10px">'+
        '<button class="btn btn-ghost" style="flex:1" data-act="bookmark" data-id="'+f.id+'">'+ic('star',15)+' '+(S.bookmarks.includes(f.id)?'북마크 해제':'북마크')+'</button></div>')+
    '<div style="height:8px"></div></div>';
}

/* ---------- 본초 목록 ---------- */
const HCATS = ['보기','보혈','활혈','이수','화담','이기','청열','해표','온리','기타'];
const hm2 = { q:'', cat:'all' };
function hmList(){
  return HERBS_ALL.filter(h=> (hm2.cat==='all'||h.cat===hm2.cat)
    && (!hm2.q || norm([h.name,h.hanja,h.jing,h.effect,h.meridian,h.cat,(h.alias||[]).join(' ')].join(' ')).includes(norm(hm2.q))));
}
function hmListHtml(){
  const list=hmList();
  return '<div class="listcount"><h3>'+(hm2.cat==='all'?'본초 전체':esc(hm2.cat)+' 본초')+'</h3><span>'+list.length+'종</span></div>'+
    (list.length? '<div class="groupcard"><div class="list">'+list.map(h=>{
      const n=herbFormulas(h.name).length;
      return '<button class="li" data-act="go" data-to="h/'+encodeURIComponent(h.name)+'">'+
        '<span class="txt"><span class="tt">'+esc(h.name)+(h.hanja?'<span class="han">'+esc(h.hanja)+'</span>':'')+'</span>'+
          '<span class="ss">'+esc((h.jing||'').split('.')[0])+'</span>'+
          '<span class="rowbadges"><span class="badge gray">'+esc(h.nature)+' · '+esc(h.flavor)+'</span>'+
          '<span class="badge out">'+esc(h.meridian)+'</span>'+
          (n?'<span class="badge">'+n+'처방</span>':'')+'</span></span>'+
        ic('chev',16)+'</button>';
    }).join('')+'</div></div>'
    : '<div class="empty">'+ic('leaf',22)+'<div style="margin-top:8px">찾는 본초가 없어요</div></div>');
}
function viewHerbs(){
  return topbar('본초', false)+'<div class="main">'+
    '<div class="pillarhead"><p class="eyebrow">본초 · 약징 색인</p>'+
      '<h1 class="h1" style="font-size:21px;margin-top:3px">본초 사전 '+HERBS_ALL.length+'종</h1>'+
      '<p class="hint" style="margin-top:6px">성미·귀경 · 약징 · 대약(짝꿍) · 들어가는 처방까지. 218방에 나오는 본초를 빠짐없이 담았습니다.</p></div>'+
    '<div class="search">'+ic('search',17)+
      '<input id="hmq" type="search" inputmode="search" placeholder="본초 · 약징 · 효능 검색 (예: 자한, 담, 습)" value="'+esc(hm2.q)+'" autocomplete="off">'+
      '<button data-act="hmclearq" aria-label="지우기" style="display:'+(hm2.q?'grid':'none')+'">'+ic('x',15)+'</button></div>'+
    '<div class="chips wrap">'+
      '<button class="chip '+(hm2.cat==='all'?'on':'')+'" data-act="hmcat" data-id="all">전체 <b>'+HERBS_ALL.length+'</b></button>'+
      HCATS.map(c=>'<button class="chip '+(hm2.cat===c?'on':'')+'" data-act="hmcat" data-id="'+c+'">'+c+' <b>'+HERBS_ALL.filter(h=>h.cat===c).length+'</b></button>').join('')+
    '</div>'+
    '<button class="rev-strip" style="margin-top:10px;background:linear-gradient(135deg,#0f766e,#0d9488)" data-act="go" data-to="t/hq">'+
      '<span class="rs-ico">'+ic('brain',18)+'</span>'+
      '<span><span class="rs-t">약징 퀴즈</span><span class="rs-n" style="font-size:13.5px">약징만 보고 본초 맞히기</span></span>'+
      '<span class="rs-go">10문항 '+ic('chev',14)+'</span></button>'+
    '<div id="hmlist">'+hmListHtml()+'</div>'+
    '<p class="hint" style="margin:10px 4px 2px">약징은 그 약재를 쓰는 증상의 표지입니다. 들어가는 처방에서의 역할까지 함께 보세요.</p>'+
    '<div style="height:6px"></div></div>';
}

/* ---------- 본초 상세 ---------- */
function viewHerb(name){
  const key=canonHerb(name);
  const h=HERB_BY_NAME[key] || HERB_BY_NAME[name];
  if(!h) return topbar('본초', true)+'<div class="main"><div class="empty">본초를 찾을 수 없어요</div></div>';
  const links=herbFormulas(h.name);
  const rec=S.review['h:'+h.name];
  const done=!!S.visited['h:'+h.name];
  const sec=(n,t,body)=>'<div class="f-sec"><h4><span class="n">'+n+'</span>'+t+'</h4>'+body+'</div>';
  return topbar(h.name, true)+'<div class="main">'+
    '<div class="f-hero"><div><span class="f-nm">'+esc(h.name)+'</span>'+(h.hanja?'<span class="f-hj">'+esc(h.hanja)+'</span>':'')+'</div>'+
      '<p class="f-sb">'+esc(h.cat)+' · '+esc(h.effect)+'</p>'+
      '<div class="f-tags"><span class="badge gray">'+esc(h.nature)+' 성</span><span class="badge gray">'+esc(h.flavor)+' 미</span>'+
      '<span class="badge out">'+esc(h.meridian)+'</span>'+(done?'<span class="badge">'+ic('check',11)+' 학습 완료</span>':'')+(rec?'<span class="badge">복습 '+((rec.stage||0)+1)+'단계</span>':'')+'</div>'+
      ((h.alias||[]).length? '<p class="hint" style="margin-top:6px">다른 표기 — '+h.alias.map(esc).join(' · ')+'</p>':'')+
    '</div>'+
    sec(1,'약징 — 언제 이 약을 쓰나','<p>'+esc(h.jing)+'</p>')+
    sec(2,'본초학 강의 — 작용 & 대약(짝꿍)',
      '<p><b>작용</b> — '+esc(h.effect)+'</p>'+
      (h.pair? '<p style="margin-top:7px"><b>대약</b> — '+esc(h.pair)+'</p>':'')+
      '<p class="hint" style="margin-top:7px">같은 약도 어느 처방에 들어가느냐로 역할이 달라집니다. 아래 처방별 역할을 함께 보세요.</p>')+
    sec(3,'들어가는 처방 <span class="sub">'+links.length+'개</span>',
      links.length? '<div class="hlinks">'+links.map(x=>
        '<button class="hlink" data-act="go" data-to="f/'+x.f.id+'">'+
          '<span class="hl-top"><b>'+esc(x.f.name)+'</b>'+(x.g?'<span class="hg">'+esc(x.g)+'</span>':'')+
            '<span class="hl-b">'+kindBadges(x.f)+'</span>'+ic('chev',13)+'</span>'+
          '<span class="hl-role">'+esc(x.role)+'</span></button>').join('')+'</div>'
        : '<p class="hint">아직 연결된 처방이 없어요.</p>')+
    sec(4,'용량 · 주의',
      '<p><b>용량</b> — '+esc(h.dose||'원문 확인')+'</p>'+(h.caution?'<p style="margin-top:6px">'+esc(h.caution)+'</p>':''))+
    studyBox('h:'+h.name, 'h:'+h.name, '약징을 읽기만 해서는 진도·오늘 완료·복습에 들어가지 않습니다. 이 본초를 외웠을 때 직접 표시해 주세요.')+
    '<div style="display:flex;gap:8px;margin-top:14px">'+
      '<button class="btn btn-soft" style="flex:1" data-act="go" data-to="t/hq">'+ic('brain',15)+' 약징 퀴즈</button></div>'+
    '<div style="height:8px"></div></div>';
}
