/* ===== 한약 공부방 v2 · 한의학강의 실전훈련 · 약징 퀴즈 · 교수님 퀴즈 =====
   718c981의 한의학강의 기둥(#/yt/train)에서 쓰는 훈련 화면만 옮겼다.
   레고·카운터·한 줄 설명은 probe.js, 스텝 확인 문제는 probe.js의 gate*, 여기는 라우터와 약징 퀴즈·교수님 퀴즈. */

function viewTrain(sub){
  const modes={hq:'약징 퀴즈', counter:'카운터 손님 시뮬', lego:'레고 조립 퍼즐', explain:'한 줄 내 말로 설명'};
  if(!sub||!modes[sub]) return viewYt('train');
  let body='';
  if(sub==='counter') body=viewCounter();
  else if(sub==='lego') body=viewLego();
  else if(sub==='explain') body=viewExplain();
  else body=renderHq();
  return topbar(modes[sub], true)+'<div class="main" id="trainbody">'+body+'<div style="height:8px"></div></div>';
}

/* ---------- 약징 퀴즈 ---------- */
function hqBuild(){
  const pool=shuffle(HERBS).slice(0,10);
  return pool.map((h,i)=>{
    const others=shuffle(HERBS.filter(x=>x.name!==h.name)).slice(0,3).map(x=>x.name);
    const opts=shuffle([h.name,...others]);
    const jing=h.jing.split('. ')[0];
    return { id:'hq:'+h.name, h, q:jing, opts, ans:opts.indexOf(h.name) };
  });
}
function hqQueue(){ if(!ui.hqList) ui.hqList=hqBuild(); return ui.hqList; }
function renderHq(){
  const list=hqQueue();
  if(ui.hqPos>=list.length){
    const ok=list.filter(x=>S.cards[x.id]&&S.cards[x.id].ok).length;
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

/* ---------- 교수님 사이트 퀴즈 (306문항) ---------- */
const DQ_ROUND = 15;
function dqState(cat){
  const src=(DRCHOI[cat]||{items:[]}).items;
  if(!ui.dq || ui.dq.cat!==cat){
    ui.dq={cat:cat, order:seededShuffle(src.map((_,i)=>i), daySeed()+strSeed(cat)), pos:0, picked:null, ok:0, done:0};
  }
  return ui.dq;
}
function dqItem(cat, i){ const c=DRCHOI[cat]; return c && c.items[i]; }
function viewDq(cat){
  const c=DRCHOI[cat];
  if(!c) return topbar('퀴즈', true)+'<div class="main"><div class="empty">퀴즈를 찾을 수 없어요</div></div>';
  const st=dqState(cat);
  const order=st.order;
  const start=Math.floor(st.pos/DQ_ROUND)*DQ_ROUND;
  const round=order.slice(start, start+DQ_ROUND);
  const rel=st.pos-start;
  const totalAll=order.length;
  if(st.pos>=order.length){
    const answered=round.filter(i=>S.quiz['d:'+cat+':'+i]).length;
    const ok=round.filter(i=>S.quiz['d:'+cat+':'+i]&&S.quiz['d:'+cat+':'+i].ok).length;
    return topbar(c.title, true)+'<div class="main">'+
      '<div class="card done-card"><div class="d-ico">'+ic('check',26)+'</div><h3>'+c.title+' 끝</h3>'+
      '<p>이번 '+answered+'문항 · 정답 '+ok+(answered?' · '+Math.round(ok/answered*100)+'%':'')+'</p>'+
      '<div class="qfoot" style="margin-top:14px"><button class="btn btn-soft" data-act="dqrestart" data-cat="'+cat+'">새로 섞어서</button>'+
      '<button class="btn btn-ghost" data-act="back">훈련 목록</button></div></div></div>';
  }
  const idx=order[st.pos];
  const it=c.items[idx];
  const ans=it.answer;
  const picked=st.picked;
  const answered=picked!=null;
  const good=picked===ans;
  const lastInRound = rel>=round.length-1;
  const lastAll = st.pos>=order.length-1;
  return topbar(c.title, true)+'<div class="main">'+
    '<div class="listcount"><h3>'+esc(c.title)+'</h3><span>'+(st.pos+1)+' / '+totalAll+'</span></div>'+
    '<div class="stepdots">'+Array.from({length:Math.min(DQ_ROUND,totalAll)},(_,i)=>'<i class="'+(i<=rel?'on':'')+'"></i>').join('')+'</div>'+
    '<section class="card qcard" style="margin-top:12px"><div><span class="qn">'+esc(c.title)+(it.difficulty?' · 난이도 '+esc(it.difficulty):'')+'</span></div>'+
      '<p class="qtext">'+esc(it.question)+'</p>'+
      '<div class="opts'+(answered?' locked':'')+'">'+it.options.map((o,i)=>{
        let cls='opt';
        if(answered){ if(i===ans) cls+=' right'; else if(i===picked) cls+=' wrong'; }
        return '<button class="'+cls+'" data-act="dqopt" data-id="'+i+'" '+(answered?'disabled':'')+'>'+
          '<span class="ol">'+String.fromCharCode(65+i)+'</span><span>'+esc(o)+'</span><span class="om">'+ic(i===ans?'check':'x',15)+'</span></button>';
      }).join('')+'</div>'+
      (answered? '<div class="exp '+(good?'':'bad')+'"><div class="eh">'+ic(good?'check':'alert',13)+(good?'정답':'오답')+' · 해설</div>'+esc(it.explanation||'')+
        (it.herbDataName&&HERB_BY_NAME[canonHerb(it.herbDataName)]?'<div style="margin-top:7px"><button class="badge" style="border:0" data-act="go" data-to="h/'+encodeURIComponent(canonHerb(it.herbDataName))+'">'+esc(canonHerb(it.herbDataName))+' 본초 카드 '+ic('chev',11)+'</button></div>':'')+
        '</div>'+
        '<div class="qfoot"><button class="btn btn-pri" data-act="dqnext">'+(lastAll?'결과 보기':lastInRound?'다음 15문항':'다음 문제')+' '+ic('chev',14)+'</button></div>':'')+
    '</section>'+
    '<p class="hint" style="margin:11px 2px 2px">맞힌 문항은 복습 주기로, 틀린 문항은 오늘 복습으로 올려 다시 만납니다.</p>'+
    '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-act="back">훈련 목록</button></div>';
}
