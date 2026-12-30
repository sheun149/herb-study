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
/* 30처방(교재 1권) 안에 있는 처방이면 그 강의로, 아니면 3권 처방해설 목차를 안내한다 */
function bookRxFor(name){
  const hit = BOOK_STEPS.find(x=>x.vol===1 && x.title===name);
  if(hit) return hit;
  const hit3 = BOOK_STEPS.find(x=>x.vol===3 && x.title===name);
  return hit3 || null;
}
/* 718c981 유튜브 232편 — 이 처방이 나오는 강의 스텝(본문·링크·처방 카드에 이름이 있으면) */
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
  const bx=bookRxFor(f.name);
  let steps=ytStepsFor(f.name);
  let stepApprox=false;
  if(!steps.length){ const fb=fallbackStep(f); if(fb){ steps=[fb]; stepApprox=true; } }
  const sec=(n,t,body)=>'<div class="f-sec"><h4><span class="n">'+n+'</span>'+t+'</h4>'+body+'</div>';

  const hero='<div class="f-hero">'+
      '<div><span class="f-nm">'+esc(f.name)+'</span>'+(f.hanja?'<span class="f-hj">'+esc(f.hanja)+'</span>':'')+'</div>'+
      '<p class="f-sb">'+esc(f.sub||'')+'</p>'+
      '<p class="f-src">'+esc(f.src||'')+'</p>'+
      '<div class="f-tags">'+kindBadges(f)+(done?'<span class="badge">'+ic('check',11)+' 학습 완료</span>':'')+(rec?'<span class="badge">복습 '+((rec.stage||0)+1)+'단계</span>':'')+(S.bookmarks.includes(f.id)?'<span class="badge out">북마크</span>':'')+'</div>'+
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
  {
    const bookHtml = bx
      ? '<div class="ltie"><span class="badge">'+(bx.vol===1?'1권 '+bx.chapNo+'. '+bx.chap+' · '+bx.sec:'3권 처방해설')+'</span>'+
          '<button class="ltie-t" data-act="go" data-to="pdf/'+bx.id+'">'+esc(bx.title)+(bx.hanja?' '+esc(bx.hanja):'')+'</button>'+
          '<p class="hint">'+esc((BOOK_LESSONS[bx.id]||{}).lead || '교재 사진 업로드 대기 중')+'</p></div>'
      : '<p class="hint" style="margin-bottom:7px">교재 1·3권의 30처방에는 들지 않은 처방입니다. 처방 사전의 성질·좌표·구성으로만 정리해 두었습니다.</p>';
    const ytHtml = (steps.length
      ? (stepApprox?'<p class="hint" style="margin:0 0 7px">이 처방이 직접 나오는 스텝은 아직 없어, 같은 치법의 스텝을 붙였습니다.</p>':'')+
        steps.map(x=>'<div class="ltie"><span class="badge gray">트랙 '+x.trackNo+(x.approx?' · 관련':'')+'</span>'+
          '<button class="ltie-t" data-act="go" data-to="y/'+x.step.id+'">'+esc(x.step.title)+'</button>'+
          (x.links.length? '<div class="lticks">'+x.links.map(l=>'<a href="'+esc(l.u)+'" target="_blank" rel="noopener">'+ic('play',10)+esc(l.t)+'</a>').join('')+'</div>':'')+
          (x.cards.length? '<div class="lticks">'+x.cards.map(c=>'<a href="'+esc(c.u||'#')+'" target="_blank" rel="noopener">'+ic('play',10)+esc(c.n)+'</a>').join('')+'</div>':'')+
          '</div>').join('')
      : '<p class="hint" style="margin-bottom:7px">이 처방에 바로 연결된 유튜브 스텝은 아직 없습니다. 처방 이름으로 채널을 검색해 보세요.</p>'+
        '<a class="lticks all" href="https://www.youtube.com/@acupunctureclass/search?query='+encodeURIComponent(f.name)+'" target="_blank" rel="noopener">'+ic('play',11)+'@acupunctureclass에서 「'+esc(f.name)+'」 검색</a>')+
      '<a class="lticks all" href="https://drchoi2019.github.io/study/index.html?lang=ko" target="_blank" rel="noopener">'+ic('link',11)+'교수님 강의노트에서 「'+esc(f.name)+'」 관련 표 보기</a>';
    s5=sec(5,'교재 · 연결 강의', bookHtml +
      '<p class="hint" style="margin:9px 0 2px">《30처방으로 보는 한방병리》에 실린 처방은 교재 화면에서 본문·치험례·활용사례를 봅니다.</p>'+
      '<div style="margin-top:10px;padding-top:3px;border-top:1px solid var(--soft2)">'+ytHtml+'</div>');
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

/* ---------- 본초 상세 · '들어가는 처방' 역할별 묶음 ---------- */
/* 감초 전용 다듬은 묶음 — 1안 시안 그대로 */
const HGRP_GC = {
  '중을 조화하고 급한 통증을 푼다':'A', '중을 조화하고 통증을 푼다':'A', '완급지통하고 약을 조화한다':'A',
  '중을 조화한다':'B', '약을 조화하고 중을 지킨다':'B',
  '약을 조화한다':'C', '영위를 조화하고 약을 묶는다':'C',
  '보기하고 약을 조화한다':'D', '군 — 급한 긴장을 풀고 중을 보한다':'D', '중을 조화하고 진액을 보호한다':'D',
  '보기·청열해독·완급지통·조화제약':'E'
};
const HGRP_GC_META = {
  A:{name:'완급지통', tag:'통증·긴장', quote:'중을 조화하고 급한 통증을 푼다', gloss:'근육의 긴장과 경련을 풀어 급한 통증을 줄인다.'},
  B:{name:'중초 조화', tag:'비위 보호', quote:'중을 조화한다', gloss:'약이 위(중초)를 상하지 않게 받쳐 준다.'},
  C:{name:'제약', tag:'약 묶기', quote:'약을 조화한다', gloss:'여러 약의 성질을 맞추고 독성을 눌러 묶는다.'},
  D:{name:'보기·진액 보호', tag:'기운·진액', quote:'보기하고 약을 조화한다', gloss:'기운을 돕고 진액을 지켜 군약을 받친다.'},
  E:{name:'기본 효능', tag:'역할 미수록', quote:'보기·청열해독·완급지통·조화제약', gloss:'완제품 정보만 있어 처방별 역할이 아직 수록되지 않았다.'}
};
/* 일반 본초 — 역할 문장의 낱말로 묶음 */
const HGRP_RULES = [
  ['군약','군약','대표 약', /군\s*—|군약/],
  ['조화','조화·제약','약 묶기', /(중|약)을?\s*조화|조화하고\s*(중|약)|중을 지킨|완급지통하고 약을|약을 묶/],
  ['보익','보익','기혈·정', /보기|보혈|보음|보양|보중|보신|대보|익기|익정|익폐|자보|자음|온보|보해|보한다/],
  ['수렴','수렴·고삽','새는 것', /수렴|고삽|지사|지혈|삽정|거두|굳게/],
  ['청열','청열·해독','열·독', /청열|사열|열을|량혈|해독|열독/],
  ['거담','거담·평천','담·기침', /거담|화담|담을|기침|평천|가래|인후|천식/],
  ['이수','이수·거습','습·수', /이수|삼습|습을|수습|부종|소변|통림|림/],
  ['행기','행기·소적','기 체', /행기|기를|소적|소식|체기|복만|완복/],
  ['활혈','활혈·거어','혈 흐름', /활혈|어혈|혈을|통경|축어/],
  ['해표','해표·거풍','표·풍', /발한|해표|표를|거풍|풍을|산풍|해기/],
  ['온리','온리','찬 기운', /온중|온리|온양|온폐|데우|회양|산한|한을/],
  ['안신','안신','마음', /안신|진정|불면|번조|신을 안정/]
];
function hgrpKey(role){
  for(const r of HGRP_RULES){ if(r[3].test(role)) return r[0]; }
  return '기타';
}
function hgrpSort(list){
  const tier = x => x.f.m30 ? 0 : ((x.f.kind||[]).includes('기초·핵심') ? 1 : ((x.f.kind||[]).includes('100처방') ? 2 : 3));
  return list.slice().sort((a,b)=> tier(a)-tier(b) || a.f.name.localeCompare(b.f.name,'ko'));
}
function hgrpGcKey(role){
  if(HGRP_GC[role]) return HGRP_GC[role];
  if(/통증|긴장|완급|경련/.test(role)) return 'A';
  if(/진액|보기하고|보음을|보호/.test(role)) return 'D';
  if(/청열해독|약을 조화|약을 묶|묶는다|독을 줄여|인후를 조화|폐를 조화/.test(role)) return 'C';
  if(role.indexOf('조화')>=0) return 'B';
  return 'E';
}
function hgrpGroups(herbName, links){
  if(herbName==='감초'){
    const order=['A','B','C','D','E'];
    return order.map(k=>{
      const items=links.filter(x=>hgrpGcKey(x.role||'')===k);
      if(!items.length) return null;
      const meta=HGRP_GC_META[k];
      const seen={}, alts=[];
      items.forEach(x=>{ if(x.role!==meta.quote){ (seen[x.role]=seen[x.role]||[]).push(x.f.name); } });
      Object.keys(seen).forEach(r=>alts.push({role:r, names:seen[r]}));
      return Object.assign({key:k, items:hgrpSort(items), alts}, meta);
    }).filter(Boolean);
  }
  const buckets={}, order=[];
  links.forEach(x=>{
    const k=hgrpKey(x.role||'');
    if(!buckets[k]){ buckets[k]={key:k, items:[], roles:{}}; order.push(k); }
    buckets[k].items.push(x);
    buckets[k].roles[x.role||'']=(buckets[k].roles[x.role||'']||0)+1;
  });
  const meta={};
  HGRP_RULES.forEach(r=>meta[r[0]]={name:r[1], tag:r[2]});
  meta['기타']={name:'그 밖의 역할', tag:'기타'};
  const groups = order.map(k=>{
    const b=buckets[k];
    const quote=Object.keys(b.roles).sort((a,b2)=>b.roles[b2]-b.roles[a])[0]||'';
    const alts=Object.keys(b.roles).filter(r=>r!==quote).map(r=>({role:r, names:b.items.filter(x=>x.role===r).map(x=>x.f.name)}));
    return Object.assign({key:k, items:hgrpSort(b.items), alts, quote, gloss:''}, meta[k]);
  });
  groups.sort((a,b)=> b.items.length-a.items.length);
  return groups;
}
function hgrpChip(x){
  return '<button class="hgrp-chip'+(x.f.m30?' core':'')+'" data-act="go" data-to="f/'+x.f.id+'">'+esc(x.f.name)+(x.g?'<i>'+esc(x.g)+'</i>':'')+'</button>';
}
function hgrpAlt(g){
  if(!g.alts.length) return '';
  return '<div class="hgrp-alt"><b>표기가 다른 방</b><span>'+g.alts.map(a=>'“'+esc(a.role)+'” — '+a.names.map(esc).join(', ')).join('<br>')+'</span></div>';
}
function herbSec3(links, herbName){
  if(!links.length) return '<p class="hint">아직 연결된 처방이 없어요.</p>';
  const anyNote = links.some(x=>x.f.m30);
  const key = anyNote? '<div class="hgrp-key"><span><i class="sw"></i>30처방 노트</span><span class="r">이름을 누르면 그 처방으로</span></div>' : '';
  /* 처방이 적으면 묶지 않고 한 카드에 그대로 */
  if(links.length<=8){
    return '<div id="hgrpgroups">'+key+'<div class="hgrp-card flat"><div class="hgrp-chips">'+hgrpSort(links).map(hgrpChip).join('')+'</div></div></div>'+
      '<p class="hint" style="margin-top:8px">적힌 용량은 그 처방에서 이 약재의 1회(1일) 분량입니다.</p>';
  }
  const groups = hgrpGroups(herbName, links);
  return '<div id="hgrpgroups">'+key + groups.map(g=>
    '<section class="hgrp-card'+(g.key==='E'?' soft':'')+'" data-g="'+g.key+'">'+
      '<div class="hgrp-gh"><span class="hgrp-gn">'+esc(g.name)+'</span>'+(g.tag?'<span class="hgrp-gt">'+esc(g.tag)+'</span>':'')+
        '<span class="hgrp-gc"><b>'+g.items.length+'</b><i>방</i></span></div>'+
      (g.quote? '<p class="hgrp-gq">“'+esc(g.quote)+'”</p>':'')+
      (g.gloss? '<p class="hgrp-gd">'+esc(g.gloss)+'</p>':'')+
      '<div class="hgrp-chips">'+g.items.map(hgrpChip).join('')+'</div>'+
      hgrpAlt(g)+
      '<button class="hgrp-more" data-act="hgrp"><span data-lbl="closed">더 보기</span><span data-lbl="open">접기</span>'+ic('down',14)+'</button>'+
    '</section>').join('')+'</div>'+
    '<p class="hint" style="margin-top:9px">역할은 처방 안에서 이 약재가 맡는 몫입니다. 용량은 처방 구성(완제는 허가사항 1회분 × 1일 복용 횟수) 기준입니다.</p>';
}
function bindHerbGroups(){
  const root=document.getElementById('hgrpgroups');
  root.querySelectorAll('.hgrp-card').forEach(card=>{
    const wrap=card.querySelector('.hgrp-chips'), btn=card.querySelector('.hgrp-more');
    if(!btn) return;
    const H=108;
    const wr=wrap.getBoundingClientRect();
    const hidden=[].slice.call(wrap.querySelectorAll('.hgrp-chip'))
      .filter(c=>c.getBoundingClientRect().bottom > wr.top + H + 1).length;
    if(hidden<1){ wrap.style.maxHeight='none'; btn.remove(); return; }
    btn.dataset.hidden=hidden;
    const lbl=btn.querySelector('[data-lbl="closed"]');
    if(lbl) lbl.textContent='나머지 '+hidden+'방 보기';
  });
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
    sec(3,'들어가는 처방 <span class="sub">'+links.length+'개</span>', herbSec3(links, h.name))+
    sec(4,'용량 · 주의',
      '<p><b>용량</b> — '+esc(h.dose||'원문 확인')+'</p>'+(h.caution?'<p style="margin-top:6px">'+esc(h.caution)+'</p>':''))+
    studyBox('h:'+h.name, 'h:'+h.name, '약징을 읽기만 해서는 진도·오늘 완료·복습에 들어가지 않습니다. 이 본초를 외웠을 때 직접 표시해 주세요.')+
    '<div style="display:flex;gap:8px;margin-top:14px">'+
      '<button class="btn btn-soft" style="flex:1" data-act="go" data-to="t/hq">'+ic('brain',15)+' 약징 퀴즈</button></div>'+
    '<div style="height:8px"></div></div>';
}
