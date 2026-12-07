/* ===== 한약 공부방 v2 preview · events ===== */

function refreshTrainBody(){
  const el=document.getElementById('trainbody');
  if(!el){ route(); return; }
  const p=parseHash(); const sub=p[1]||'';
  const y=window.scrollY;
  let html='';
  if(sub==='sx') html=renderSX();
  else if(sub==='reaction') html=renderReaction();
  else if(sub==='card') html=renderCards();
  else if(sub==='quiz') html=renderQuiz();
  else if(sub==='wrong') html=renderWrong();
  else if(sub==='hq') html=renderHq();
  el.innerHTML=html+'<div style="height:8px"></div>';
  window.scrollTo({top:y});
}

document.addEventListener('click', function(e){
  const t=e.target.closest('[data-act]');
  if(!t) return;
  const act=t.dataset.act, id=t.dataset.id;
  if(act==='go'){ closeSheet(); go(t.dataset.to); return; }
  if(act==='back'){ if(history.length>1) history.back(); else go('home'); return; }
  if(act==='channels'){ go('channels'); return; }
  if(act==='closesheet'){ closeSheet(); return; }
  if(act==='variant'){
    S.ui=Object.assign({},S.ui,{variant:+id}); save();
    ui.keepScroll=false;
    const cur=parseHash()[0]||'home';
    if(cur==='home') route(); else go('home');
    return;
  }
  if(act==='seg'){
    S.ui=Object.assign({},S.ui,{seg:id}); save();
    route(); return;
  }
  if(act==='axisf'){ ui.axis=id; var el=document.getElementById('flist'); if(el){ el.innerHTML=formulaListHtml(); } else { route(); } 
    document.querySelectorAll('[data-act="axisf"]').forEach(b=>b.classList.toggle('on', b.dataset.id===id)); return; }
  if(act==='hcat'){ ui.hcat=id; var el2=document.getElementById('hlist'); if(el2){ el2.innerHTML=herbListHtml(); }
    document.querySelectorAll('[data-act="hcat"]').forEach(b=>b.classList.toggle('on', b.dataset.id===id)); return; }
  if(act==='axis'){ ui.axis=id; go('rx'); return; }
  if(act==='only100'){ ui.only100=!ui.only100; route(); return; }
  if(act==='memoonly'){ ui.memoOnly=!ui.memoOnly; route(); return; }
  if(act==='hidebad'){ ui.hideBad=!ui.hideBad; route(); return; }
  if(act==='clearq'){ ui.q=''; route(); return; }
  if(act==='clearhq'){ ui.hq=''; route(); return; }
  if(act==='safety'){ openSafety(); return; }
  if(act==='cond'){
    const i=S.safety.indexOf(id);
    if(i>=0) S.safety.splice(i,1); else S.safety.push(id);
    save(); closeSheet(); ui.keepScroll=true; route(); openSafety(); return;
  }
  if(act==='bookmark'){ toggleBookmark(id); ui.keepScroll=true; route(); return; }
  if(act==='addrev'){ enqueue(id); toast('복습에 넣었어요 · 1·3·7·21일 뒤 다시'); return; }
  if(act==='ytdone'){
    S.cur[id]=Object.assign({},S.cur[id],{done:!(S.cur[id]&&S.cur[id].done)});
    if(S.cur[id].done) markStudy();
    save(); ui.keepScroll=true; route(); return;
  }
  if(act==='lessondone'){
    const rec=S.lessons[id]||{};
    S.lessons[id]=Object.assign({},rec,{done:!rec.done});
    if(!rec.done) markStudy();
    save(); ui.keepScroll=true; route(); return;
  }
  if(act==='syt'){
    if(ui.sx.has(id)) ui.sx.delete(id); else ui.sx.add(id);
    refreshTrainBody(); return;
  }
  if(act==='sxreset'){ ui.sx=new Set(); refreshTrainBody(); return; }
  if(act==='react'){
    const r=REACTIONS[ui.rIdx%REACTIONS.length];
    ui.rPicked=id; S.reactions[r.id]=id; markStudy(); save(); refreshTrainBody(); return;
  }
  if(act==='rnext'){
    ui.rIdx=(ui.rIdx+1)%REACTIONS.length; ui.rPicked=null; route(); return;
  }
  if(act==='flip'){ ui.flipped=!ui.flipped; refreshTrainBody(); return; }
  if(act==='cardyes'||act==='cardno'){
    const c=ui.deck[ui.dIdx]; if(!c) return;
    const ok=(act==='cardyes');
    S.cards[c.id]={ok:ok};
    if(!ok) enqueue('c:'+c.id);
    markStudy(); save();
    ui.dIdx++; ui.flipped=false; refreshTrainBody(); return;
  }
  if(act==='cdeck'){ ui.deck=shuffle(CARDS); ui.dIdx=0; ui.flipped=false; route(); return; }
  if(act==='qopt'){ answerQuiz(t); return; }
  if(act==='qnext'){ ui.qPos++; ui.qPicked=null; route(); return; }
  if(act==='qrestart'){ ui.qQueue=null; ui.qFilter='all'; ui.qPos=0; ui.qPicked=null; route(); return; }
  if(act==='qwrong'){ ui.qQueue=null; ui.qFilter='wrong'; ui.qPos=0; ui.qPicked=null; route(); return; }
  if(act==='retry'){
    const q=QUIZ.find(x=>x.id===id);
    ui.qQueue=q?[q]:QUIZ.slice(); ui.qPos=0; ui.qPicked=null; go('t/quiz'); return;
  }
  if(act==='hqopt'){
    const item=hqQueue()[ui.hqPos];
    ui.hqPicked=+id;
    S.cards['hq'+ui.hqPos]={ok:(+id)===item.ans};
    markStudy(); save(); refreshTrainBody(); return;
  }
  if(act==='hqnext'){ ui.hqPos++; ui.hqPicked=null; route(); return; }
  if(act==='hqrestart'){ ui.hqList=null; ui.hqPos=0; ui.hqPicked=null; route(); return; }
  if(act==='revshow'){ ui.revShown=true; route(); return; }
  if(act==='revyes'||act==='revno'){
    const key=dueList()[0]; if(!key) return;
    reviewDone(key, act==='revyes'); ui.revShown=false; route(); return;
  }
  if(act==='lq'){ ui.lq[t.dataset.lid+'|'+t.dataset.qi]=+t.dataset.oi; ui.keepScroll=true; route(); return; }
  if(act==='pairs'){ openPairs(); return; }
  if(act==='pair'){ openPair(id); return; }
  if(act==='features'){ openFeatures(); return; }
  if(act==='demo'){ openDemo(); return; }
  if(act==='demoreset'){
    S=defaultState(); S.demo=false; save(); closeSheet(); toast('예시 기록을 지웠어요'); route(); return;
  }
  if(act==='demoexpand'){ closeSheet(); return; }
});

document.addEventListener('input', function(e){
  const t=e.target;
  if(t.id==='fq'){
    ui.q=t.value;
    const list=document.getElementById('flist'); if(list) list.innerHTML=formulaListHtml();
    const btn=t.parentNode.querySelector('[data-act="clearq"]'); if(btn) btn.style.display=t.value?'grid':'none';
  }
  if(t.id==='hq'){
    ui.hq=t.value;
    const list=document.getElementById('hlist'); if(list) list.innerHTML=herbListHtml();
    const btn=t.parentNode.querySelector('[data-act="clearhq"]'); if(btn) btn.style.display=t.value?'grid':'none';
  }
  if(t.id==='fmemo'){
    const fid=t.dataset.fid; if(!fid) return;
    S.memos[fid]=t.value;
    const cnt=document.getElementById('fmemoCount'); if(cnt) cnt.textContent=t.value.length+'자';
    const sv=document.getElementById('fmemoSaved'); if(sv){ sv.classList.add('on'); clearTimeout(sv._t); sv._t=setTimeout(()=>sv.classList.remove('on'),1200); }
    if(t.value.trim()) markStudy();
    save();
  }
});

if(document.readyState!=='loading') route();
