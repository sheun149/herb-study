/* ===== 한약 공부방 v2 preview · 실전 훈련 (확인 문제 통과 · 카운터 · 레고 · 한 줄 설명) ===== */

/* ---------- 공통 ---------- */
function trainRec(){
  return DAILY_TRAIN[daySeed()%DAILY_TRAIN.length];
}
const DAILY_TRAIN=[
  {k:'counter', name:'카운터 손님 시뮬', to:'t/counter', desc:'손님 호소를 듣고 처방·OTC를 고르고 복약지도 한 줄', mins:4, tag:'유튜브 실무'},
  {k:'lego',    name:'레고 조립 퍼즐',   to:'t/lego',    desc:'기본방에서 빼고 더해 다른 처방으로 조립', mins:4, tag:'유튜브 실무'},
  {k:'explain', name:'한 줄 내 말로 설명', to:'t/explain', desc:'처방을 내 말로 한 줄, 모범 설명과 비교', mins:3, tag:'유튜브 실무'},
  {k:'sx',      name:'문진 역추적',      to:'t/sx',      desc:'증상 조합으로 축 점수와 후보 처방 좁히기', mins:5, tag:'30처방 · 유튜브 공통'},
  {k:'reaction',name:'재진 반응',        to:'t/reaction',desc:'복용 후 반응으로 계속·감량·중단 판단', mins:3, tag:'30처방 실무'},
  {k:'hq',      name:'약징 퀴즈',        to:'t/hq',      desc:'약징 설명만 보고 본초 맞히기', mins:3, tag:'30처방 · 유튜브 공통'}
];

/* =========================================================
   ① 유튜브 스텝 확인 문제 통과제
   ========================================================= */
function gateAllSteps(){
  const out=[]; CURRICULUM.forEach(t=>t.steps.forEach(s=>out.push({t:t, s:s})));
  return out;
}
function gateFind(stepId){
  for(const t of CURRICULUM){ const i=t.steps.findIndex(s=>s.id===stepId); if(i>=0) return {t:t, s:t.steps[i], i:i}; }
  return null;
}
function gateQuestions(step){
  /* 1순위: 스텝 본문 블록(LESSON_STEPS)에 실린 실제 3문항 (ans는 0부터) */
  const ls = (typeof LESSON_STEPS!=='undefined') && LESSON_STEPS ? LESSON_STEPS[step.id] : null;
  if(ls && (ls.quiz||[]).length){
    return ls.quiz.map(q=>({
      k: q.k || '확인',
      q: q.q,
      opts: q.opts,
      ans: Math.max(0, Math.min(q.opts.length-1, q.ans!=null ? q.ans : 0)),
      explain: q.explain || ''
    }));
  }
  /* 2순위: 예전 줄글 본문(LESSON_BODY)의 확인 문제 (정답은 1-based → 0-based) */
  const lec = (typeof LESSON_BODY!=='undefined') && LESSON_BODY ? LESSON_BODY[step.id] : null;
  if(lec && (lec.quiz||[]).length){
    return lec.quiz.map((q,i)=>({
      k: (lec.keyTakeaways&&lec.keyTakeaways[i%3]) ? '핵심' : '확인',
      q: q.q,
      opts: q.options,
      ans: Math.max(0, Math.min(q.options.length-1, (q.answer||1)-1)),
      why: q.explain||''
    }));
  }
  const seed=strSeed(step.id);
  const loc=gateFind(step.id);
  const tno=loc?loc.t.no:0, sno=loc?loc.i+1:1;
  const all=gateAllSteps().filter(x=>x.s.id!==step.id);
  const pick=(n,salt)=>seededShuffle(all, seed+salt).slice(0,n);
  const first=t=>String(t||'').split('. ')[0];

  /* Q1 — 이 스텝의 핵심 요약 */
  const right1=first(step.memo);
  const wrong1=pick(2,11).map(x=>first(x.s.memo));
  const o1=seededShuffle([right1].concat(wrong1), seed+12);
  const q1={k:'핵심 요약', q:'이 스텝의 핵심을 옳게 정리한 것은?', opts:o1, ans:o1.indexOf(right1)};

  /* Q2 — 이 스텝에서 보는 영상 */
  let q2=null;
  const links=step.links||[];
  if(links.length){
    const right2=links[seed%links.length].t;
    const wrong2=pick(10,21).filter(x=>(x.s.links||[]).length).slice(0,3).map(x=>x.s.links[0].t);
    const all2=seededShuffle([right2].concat(wrong2), seed+22);
    q2={k:'영상 확인', q:'이 스텝에서 실제로 보는 영상은?', opts:all2, ans:all2.indexOf(right2)};
  } else if((step.cards||[]).some(c=>c.u)){
    const withU=step.cards.filter(c=>c.u);
    const right2=withU[seed%withU.length].n;
    const wrong2=pick(14,25).filter(x=>(x.s.cards||[]).some(c=>c.u)).slice(0,3).map(x=>x.s.cards.filter(c=>c.u)[0].n);
    const all2=seededShuffle([right2].concat(wrong2), seed+23);
    q2={k:'영상 확인', q:'이 스텝의 처방 카드 영상에 나오는 것은?', opts:all2, ans:all2.indexOf(right2)};
  }

  /* Q3 — 이 스텝의 처방 카드 또는 커리큘럼에서의 자리 */
  let q3=null;
  if(step.cards&&step.cards.length){
    const right3=step.cards[0].n;
    const inStep=step.cards.map(c=>c.n);
    const wrong3=seededShuffle(FORMULAS.filter(f=>!inStep.includes(f.name)).map(f=>f.name), seed+31).slice(0,3);
    const o3=seededShuffle([right3].concat(wrong3), seed+32);
    q3={k:'처방 카드', q:'이 스텝에서 다루는 처방 카드는?', opts:o3, ans:o3.indexOf(right3)};
  } else {
    const mk=(a,b)=>'트랙 '+a+' · Step '+b;
    const right3=mk(tno+1, sno);
    const wrong=[mk(tno+1, sno+1), mk(tno+2, sno), mk(tno, sno)];
    const o3=seededShuffle([right3].concat(wrong), seed+33);
    q3={k:'커리큘럼 위치', q:'이 스텝의 자리로 맞는 것은?', opts:o3, ans:o3.indexOf(right3)};
  }
  return [q1,q2,q3].filter(Boolean);
}
function gateState(step){
  const rec=S.cur[step.id]||{};
  const qs=gateQuestions(step);
  const g=Array.isArray(rec.gate)?rec.gate.slice():[];
  const okList=qs.map((q,i)=>g[i]===q.ans);
  return {qs:qs, g:g, okList:okList, pass:qs.every((q,i)=>okList[i]), n:okList.filter(Boolean).length};
}
function gateBlock(step){
  const st=gateState(step);
  const done=!!(S.cur[step.id]&&S.cur[step.id].done);
  if(done && st.pass){
    return '<div class="gate done"><div class="gate-h">'+ic('checkc',15)+'<b>'+st.qs.length+'문항 통과</b><span>이 스텝은 검증을 마쳤어요</span></div></div>';
  }
  return '<div class="gate">'+
    '<div class="gate-h">'+ic('clip',15)+'<b>'+(done?'다시 확인 ':'완료 전 ')+st.qs.length+'문항</b><span class="gate-cnt'+(st.pass?' on':'')+'">'+st.n+' / '+st.qs.length+' 통과</span></div>'+
    '<p class="gate-lead">'+(done?'이미 완료한 스텝입니다. 기억이 남아 있는지 다시 확인해 보세요.':'영상을 봤다면 답할 수 있는 것만 물었습니다. 다 맞히면 완료로 넘어가요.')+'</p>'+
    st.qs.map((q,qi)=>{
      const picked=st.g[qi];
      const answered=picked!=null;
      const ok=answered&&picked===q.ans;
      return '<div class="gq'+(ok?' ok':'')+'">'+
        '<div class="gq-h"><span class="gq-k">'+esc(q.k)+'</span><span class="gq-n">Q'+(qi+1)+'</span>'+(ok?'<span class="gq-ok">'+ic('check',11)+'</span>':'')+'</div>'+
        '<p class="gq-q">'+esc(q.q)+'</p>'+
        '<div class="gq-opts">'+q.opts.map((o,oi)=>{
          let cls='gopt';
          if(answered&&oi===q.ans&&ok) cls+=' right';
          else if(answered&&oi===picked&&!ok) cls+=' wrong';
          return '<button class="'+cls+'" data-act="gateans" data-step="'+step.id+'" data-qi="'+qi+'" data-oi="'+oi+'"'+((ok)?' disabled':'')+'>'+
            '<span class="gol">'+String.fromCharCode(65+oi)+'</span><span>'+esc(o)+'</span></button>';
        }).join('')+'</div>'+
        (ok && (q.explain || q.why)? '<div class="gq-ex">'+esc(q.explain || q.why)+'</div>':'')+
      '</div>';
    }).join('')+
  '</div>';
}

/* =========================================================
   ② 카운터 손님 시뮬레이션
   ========================================================= */
const COUNTER=[
  { id:'kc1', who:'40대 여성 · 약국 카운터',
    line:'“아침에 일어나면 얼굴과 다리가 부어요. 몸이 무겁고 소변도 시원치 않아요. 물은 잘 마시는데 붓기가 안 빠져요.”',
    opts:['오령산','보중익기탕','마황탕','마황탕 OTC'], ans:0,
    why:'맑은 물이 고여 붓고 무겁고 소변량이 줄어든 모습은 수습(水濕)이라 오령산의 자리입니다. 계지가 기화를 도와 물이 돌게 합니다.',
    guide:'오령산 1일 3회 식간 복용, 하루 물은 나눠서 충분히. 3~5일 붓기와 소변량을 보시고, 소변이 급격히 줄거나 열·옆구리 통증이 있으면 진료를 먼저 받으세요.',
    keys:['오령산','식간','물','소변'], ref:'oryeong' },
  { id:'kc2', who:'30대 남성 · 약국 카운터',
    line:'“어제 회식하고 나서 배가 꽉 막힌 것 같고 트림이 나요. 누르면 배가 아프지는 않은데 밥 생각이 없어요. 설태가 두꺼워요.”',
    opts:['평위산','사군자탕','마황탕 OTC','보중익기탕'], ans:0,
    why:'먹은 것에 얹히고 트림·두터운 설태·압통이 없는 그득함은 습담·식적이라 평위산입니다. 창출이 군약입니다.',
    guide:'평위산 1일 3회 식후, 1~2주가 기준입니다. 기름진 음식과 술은 잠시 줄이시고, 변이 나오면 3~5일 더 드시다 끊으세요.',
    keys:['평위산','식후','기름','술'], ref:'pyeongwi' },
  { id:'kc3', who:'50대 여성 · 약국 카운터',
    line:'“배가 은근히 아프고 손으로 눌러 주면 오히려 편해요. 손발이 차고 변이 묽어요. 찬 음료 마시면 더 아파요.”',
    opts:['소건중탕','소승기탕(100처방)','황련해독탕','평위산'], ans:0,
    why:'눌러서 편해지고 손발이 찬 허한 복통은 소건중탕입니다. 교이가 중초를 세우고 작약·감초가 긴장을 풉니다.',
    guide:'소건중탕 1일 3회 식전 온복, 3~5일 반응을 보세요. 교이(엿)가 들어가니 당뇨가 있으면 감량·상담이 먼저입니다.',
    keys:['소건중탕','온복','당뇨','식전'], ref:'sogeonjung' },
  { id:'kc4', who:'60대 남성 · 고혈압약 복용',
    line:'“감기 초기에 오한이 심하고 땀이 안 나요. 집에 있던 감기약을 달라고 하는데, 혈압약을 먹고 있어요.”',
    opts:['계지탕 — 마황은 피하고 혈압 확인','마황탕 — 땀이 안 나면 그대로','태음조위탕 — 마황 있어도 무관','마황탕 OTC — 한 번만'], ans:0,
    why:'마황은 고혈압·부정맥·갑상선 항진·임신에 금기입니다. 땀이 없는 표실이라도 마황 대신 계지탕 쪽으로 방향을 바꾸고 혈압을 확인합니다.',
    guide:'계지탕 1일 3회 식후 온복, 2~3일. 복용 전후 혈압을 재 보고, 두근거림·두통이 생기면 즉시 중단하세요.',
    keys:['계지탕','혈압','중단','온복'], ref:'gyeji' }
];
function viewCounter(){
  if(!ui.kc) ui.kc={idx:0, picked:null, guide:null, showed:false};
  const k=COUNTER[ui.kc.idx%COUNTER.length];
  const picked=ui.kc.picked;
  const ok=picked===k.ans;
  const saved=(S.memos['kc:'+k.id]||'');
  const answered=picked!=null;
  return '<div class="listcount"><h3>카운터 손님 시뮬</h3><span>'+(ui.kc.idx%COUNTER.length+1)+' / '+COUNTER.length+'</span></div>'+
    '<div class="counter">'+
      '<div class="ct-top"><span class="ct-who">'+ic('talk',12)+esc(k.who)+'</span><span class="ct-live">손님</span></div>'+
      '<p class="ct-line">'+esc(k.line)+'</p>'+
    '</div>'+
    '<p class="hint" style="margin:10px 2px 6px">① 어떤 처방·OTC로 답하시겠어요?</p>'+
    '<div class="ct-opts">'+k.opts.map((o,i)=>{
      let cls='co';
      if(answered){ if(i===k.ans) cls+=' right'; else if(i===picked) cls+=' wrong'; }
      return '<button class="'+cls+'" data-act="kcpick" data-id="'+i+'"'+(answered?' disabled':'')+'>'+
        '<span class="gol">'+String.fromCharCode(65+i)+'</span><span>'+esc(o)+'</span></button>';
    }).join('')+'</div>'+
    (answered? '<div class="mini-exp'+(ok?'':' bad')+'"><b>'+ic(ok?'check':'alert',11)+(ok?'정답':'다시 볼 지점')+'</b>'+esc(k.why)+
      '<button class="mini-link" data-act="go" data-to="f/'+k.ref+'">'+esc(FB[k.ref].name)+' 노트 '+ic('chev',11)+'</button></div>' : '')+
    (answered? '<p class="hint" style="margin:14px 2px 6px">② 복약지도를 한 줄로 적어 주세요 — 용법·기간·주의.</p>'+
      '<div class="memo"><textarea id="kcguide" data-kid="'+k.id+'" placeholder="예: 1일 3회 식후, 5일 드시고 붓기와 소변량을 보세요. 열이 나면 중단.">'+esc(ui.kc.draft!=null?ui.kc.draft:saved)+'</textarea>'+
      '<div class="memo-foot"><span>직접 쓴 문장은 이 기기에만 저장됩니다</span></div></div>'+
      '<div style="display:flex;gap:7px;margin-top:9px"><button class="btn btn-soft" style="flex:1" data-act="kcshow">모범 복약지도 보기</button>'+
      '<button class="btn btn-ghost" style="flex:1" data-act="kcnext">다음 손님 '+ic('chev',13)+'</button></div>'+
      (ui.kc.showed? '<div class="model"><div class="model-h">'+ic('check',12)+'모범 복약지도</div><p>'+esc(k.guide)+'</p>'+
        '<div class="model-k">꼭 들어가야 할 것 — '+k.keys.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div></div>' : '')
      : '')+
    '<p class="hint" style="margin:12px 2px 2px">틀리면 그 처방이, 맞히면 다음 되살이기 날짜가 복습 큐에 들어갑니다.</p>';
}

/* =========================================================
   ③ 레고 조립 퍼즐 (기본방 + 가감)
   ========================================================= */
const LEGO=[
  { id:'lg1', base:'mahuang', target:'gyeji',
    why:'마황·행인(표를 여는 약)을 덜어내고 작약·생강·대조를 더하면, 땀이 나는 표를 조화하는 계지탕이 됩니다.' },
  { id:'lg2', base:'pyeongwi', target:'hyangso',
    why:'습을 내리는 후박·생강·대조를 덜고, 기를 소통시키는 향부자·자소엽을 더하면 향소산입니다.' },
  { id:'lg3', base:'samul', target:'danggwi',
    why:'혈을 보하는 사물탕에 활혈·행기 약재(도인·홍화·현호색 등)를 더한 것이 당귀수산입니다.' }
];
const HERB_ALIAS={'백작약':'작약'};
const herbKey = n => HERB_ALIAS[n]||n;
function legoHerbs(id){ const f=FB[id]; return f? f.herbs.map(h=>h[0]) : []; }
function legoState(){
  if(!ui.lg) ui.lg={idx:0, off:new Set(), add:new Set(), checked:false, ok:false};
  return ui.lg;
}
function legoInit(){
  const st=legoState();
  st.off=new Set(); st.add=new Set(); st.checked=false; st.ok=false;
  return st;
}
function legoViewData(){
  const st=legoState();
  const z=LEGO[st.idx%LEGO.length];
  const base=FB[z.base], target=FB[z.target];
  const bHerbs=legoHerbs(z.base), tHerbs=legoHerbs(z.target);
  const bk=bHerbs.map(herbKey);
  const tk=new Set(tHerbs.map(herbKey));
  const adds=tHerbs.filter(n=>!bk.includes(herbKey(n)));
  const distr=seededShuffle(HERBS.map(h=>h.name).filter(n=>!tHerbs.includes(n)&&!bHerbs.includes(n)), strSeed(z.id)+5).slice(0,4);
  const keep=bHerbs.filter(n=>!st.off.has(n));
  const cur=keep.concat(Array.from(st.add));
  const okNow=cur.length===tHerbs.length && cur.every(n=>tk.has(herbKey(n)));
  return {st,z,base,target,bHerbs,tHerbs,tk,adds,distr,pool:adds.concat(distr),cur,okNow};
}
function viewLego(){
  const d=legoViewData();
  const st=d.st, z=d.z, base=d.base, target=d.target, bHerbs=d.bHerbs, tHerbs=d.tHerbs, pool=d.pool, cur=d.cur;
  return '<div class="listcount"><h3>레고 조립 퍼즐</h3><span>'+(st.idx%LEGO.length+1)+' / '+LEGO.length+'</span></div>'+
    '<div class="legopick">'+LEGO.map((x,i)=>
      '<button class="lp'+(i===st.idx%LEGO.length?' on':'')+'" data-act="legosel" data-id="'+i+'">'+esc(FB[x.base].name)+' → '+esc(FB[x.target].name)+'</button>').join('')+'</div>'+
    '<div class="lego-head">'+
      '<div class="lh-cell"><span class="lh-k">기본방</span><b>'+esc(base.name)+'</b><span class="lh-n">'+bHerbs.length+'미</span></div>'+
      '<span class="lh-arrow">'+ic('chev',16)+'</span>'+
      '<div class="lh-cell to"><span class="lh-k">목표</span><b>'+esc(target.name)+'</b><span class="lh-n">'+tHerbs.length+'미</span></div>'+
      '<span class="lh-prog">'+cur.length+' / '+tHerbs.length+'</span>'+
    '</div>'+
    '<div class="section-t" style="margin:14px 2px 7px"><h2>기본방에서 빼기</h2><span class="tiny muted">누르면 빠져요</span></div>'+
    '<div class="bricks">'+bHerbs.map(n=>{
      const off=st.off.has(n);
      return '<button class="brick'+(off?' off':'')+'" data-act="legooff" data-id="'+esc(n)+'">'+(off?ic('x',11):ic('check',11))+esc(n)+'</button>';
    }).join('')+'</div>'+
    '<div class="section-t" style="margin:16px 2px 7px"><h2>더 넣기</h2><span class="tiny muted">'+esc(target.name)+'에 필요한 약재</span></div>'+
    '<div class="bricks">'+pool.map(n=>{
      const on=st.add.has(n);
      return '<button class="brick add'+(on?' on':'')+'" data-act="legoadd" data-id="'+esc(n)+'">'+ic('plus',11)+esc(n)+'</button>';
    }).join('')+'</div>'+
    '<div style="display:flex;gap:7px;margin-top:14px">'+
      '<button class="btn btn-ghost" style="flex:1" data-act="legoreset">처음으로</button>'+
      '<button class="btn btn-pri" style="flex:1.3" data-act="legocheck">조립 확인</button>'+
    '</div>'+
    (st.checked? (st.ok
      ? '<div class="model good"><div class="model-h">'+ic('check',12)+esc(target.name)+' 완성</div><p>'+esc(z.why)+'</p>'+
        '<div style="display:flex;gap:7px;margin-top:9px"><button class="btn btn-soft btn-sm" style="flex:1" data-act="go" data-to="f/'+target.id+'">처방 노트</button>'+
        '<button class="btn btn-ghost btn-sm" style="flex:1" data-act="legonext">다음 퍼즐 '+ic('chev',12)+'</button></div></div>'
      : '<div class="model bad"><div class="model-h">'+ic('alert',12)+'아직 '+esc(target.name)+'이 아니에요</div>'+
        '<p>'+cur.filter(n=>!d.tk.has(herbKey(n))).length+'미는 목표에 없고, '+tHerbs.filter(n=>!cur.map(herbKey).includes(herbKey(n))).length+'미가 비어 있어요. 빼기와 넣기를 다시 보세요.</p></div>')
      : '')+
    '<p class="hint" style="margin:11px 2px 2px">맞히면 목표 처방이 복습 큐에 들어가 내일(1일 차) 되살이기로 나옵니다.</p>';
}

/* =========================================================
   ④ 한 줄 내 말로 설명하기
   ========================================================= */
const EXPLAIN=[
  { id:'ex1', key:'f:bojung', title:'보중익기탕', ask:'어떤 사람의 무엇을 하는 처방인가?',
    keys:['기','올','탈항','처짐','피곤'],
    model:'기가 아래로 처지는 사람(피곤·식후 졸림·탈항·무른 변)의 기를 올려 세우는 처방. 황기가 군약이고 승마·시호가 끌어올린다.' },
  { id:'ex2', key:'f:oryeong', title:'오령산', ask:'무엇이 어떻게 된 상태에 쓰나?',
    keys:['물','수습','부종','소변','기화'],
    model:'맑은 물이 고여 붓고 무겁고 소변이 줄어든 수습에, 물길을 열어 소변으로 빼는 처방. 계지가 기화를 돕는다.' },
  { id:'ex3', key:'f:samul', title:'사물탕', ask:'어떤 상태를 채우나?',
    keys:['혈','보','창백','어지','생리'],
    model:'혈이 모자라 창백하고 어지럽고 손발이 저린 혈허를 채우는 기본 처방. 숙지황·당귀·백작약·천궁 네 가지.' },
  { id:'ex4', key:'y:b0-3', title:'변증의 기본 — 한열허실', ask:'네 글자를 어떻게 가르나?',
    keys:['한','열','허','실','손발','갈증'],
    model:'증상 이름이 아니라 성질로 가른다. 손발·갈증·대변으로 한열을, 눌러서 편한지 아픈지로 허실을 나눈다.' }
];
function viewExplain(){
  if(!ui.ex) ui.ex={idx:0, shown:false};
  const e=EXPLAIN[ui.ex.idx%EXPLAIN.length];
  const saved=S.memos['ex:'+e.id]||'';
  const txt=(ui.ex.draft!=null?ui.ex.draft:saved)||'';
  const hits=e.keys.filter(k=>txt.includes(k));
  const score=Math.min(3, hits.length);
  return '<div class="listcount"><h3>한 줄 내 말로 설명하기</h3><span>'+(ui.ex.idx%EXPLAIN.length+1)+' / '+EXPLAIN.length+'</span></div>'+
    '<div class="say-card"><span class="say-k">'+ic('pen',12)+'설명할 것</span>'+
      '<p class="say-t">'+esc(e.title)+'</p><p class="say-q">'+esc(e.ask)+'</p></div>'+
    '<div class="memo" style="margin-top:10px"><textarea id="saytext" data-eid="'+e.id+'" placeholder="한 줄로 적어 보세요. 외운 문장보다 내 말로.">'+esc(txt)+'</textarea>'+
      '<div class="memo-foot"><span>'+txt.length+'자 · 이 기기에만 저장</span></div></div>'+
    '<div style="display:flex;gap:7px;margin-top:9px">'+
      '<button class="btn btn-pri" style="flex:1.2" data-act="saycheck">모범 설명과 비교</button>'+
      '<button class="btn btn-ghost" style="flex:1" data-act="saynext">다음 '+ic('chev',13)+'</button>'+
    '</div>'+
    (ui.ex.shown? '<div class="model"><div class="model-h">'+ic('check',12)+'모범 설명</div><p>'+esc(e.model)+'</p>'+
      '<div class="model-k">들어간 핵심어 — '+e.keys.map(k=>'<span class="'+(txt.includes(k)?'hit':'')+'">'+esc(k)+'</span>').join('')+'</div>'+
      '<div class="say-score">내 답에 핵심어 <b>'+hits.length+'</b>개 · '+(score>=2?'좋아요, 그대로 굳히면 됩니다':score===1?'한 가지가 더 필요해요':'핵심어를 다시 확인해 보세요')+'</div>'+
      (e.key?'<button class="mini-link" data-act="go" data-to="'+e.key+'">원문 보기 '+ic('chev',11)+'</button>':'')+
    '</div>' : '')+
    '<p class="hint" style="margin:11px 2px 2px">핵심어가 2개 이상이면 설명한 것으로 보고, 되살이기 복습에 넣습니다.</p>';
}
