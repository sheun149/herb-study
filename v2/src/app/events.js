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
    S.ui=Object.assign({},S.ui,{variant:+id, picked:true}); save();
    ui.keepScroll=false;
    const cur=parseHash()[0]||'home';
    if(cur==='home') route(); else go('home');
    return;
  }
  if(act==='seg'){
    S.ui=Object.assign({},S.ui,{seg:id}); save();
    route(); return;
  }
  if(act==='daycheck'){
    const p=dailyPlan();
    const it=planItems();
    const cur=(id==='yt')? it.yt.done : it.rx.done;
    p.done=Object.assign({},p.done); p.done[id]=!cur;
    save(); ui.keepScroll=true;
    toast(!cur?(id==='yt'?'한의학강의 오늘 완료':'30처방 오늘 완료'):'완료를 풀었어요');
    route(); return;
  }
  if(act==='reveal'){
    if(ui.revOpen.has(id)) ui.revOpen.delete(id); else ui.revOpen.add(id);
    ui.keepScroll=true; route(); return;
  }
  if(act==='revq'){
    reviewDone(id, t.dataset.ok==='1');
    ui.revOpen.delete(id);
    const r=S.review[id];
    toast(t.dataset.ok==='1'
      ? '기억함 · 다음은 '+stageLabel(r?r.stage:0)+' 복습'
      : '다시 볼래요 · 오늘 복습에 남겼어요');
    ui.keepScroll=true; route(); return;
  }
  if(act==='minimode'){
    S.ui=Object.assign({},S.ui,{mini:id}); save();
    ui.keepScroll=true; route(); return;
  }
  if(act==='axisf'){ ui.axis=id; var el=document.getElementById('flist'); if(el){ el.innerHTML=formulaListHtml(el.dataset.nohead==='1'); } else { route(); } 
    document.querySelectorAll('[data-act="axisf"]').forEach(b=>b.classList.toggle('on', b.dataset.id===id)); return; }
  if(act==='fmkind'){ fm.kind=id; ui.keepScroll=true; route(); return; }
  if(act==='fmopen'){ openFmFilter(); return; }
  if(act==='fmset'){
    if(t.dataset.k==='mine') fm.mine=(id==='1'); else fm[t.dataset.k]=id;
    ui.keepScroll=true; route(); openFmFilter(); return;
  }
  if(act==='fmclear'){
    if(t.dataset.k==='mine') fm.mine=false; else fm[t.dataset.k]='all';
    ui.keepScroll=true; route(); return;
  }
  if(act==='fmreset'){
    fm.q=''; fm.wei='all'; fm.xing='all'; fm.matter='all'; fm.method='all'; fm.kind='all'; fm.mine=false;
    closeSheet(); ui.keepScroll=true; route(); return;
  }
  if(act==='fmclearq'){ fm.q=''; ui.keepScroll=true; route(); return; }
  if(act==='hmcat'){ hm2.cat=id; ui.keepScroll=true; route(); return; }
  if(act==='hgrp'){
    const card=t.closest('.hgrp-card');
    if(card) card.classList.toggle('open');
    return;
  }
  if(act==='hmclearq'){ hm2.q=''; ui.keepScroll=true; route(); return; }
  if(act==='hcat'){ ui.hcat=id; var el2=document.getElementById('hlist'); if(el2){ el2.innerHTML=herbListHtml(el2.dataset.nohead==='1'); }
    document.querySelectorAll('[data-act="hcat"]').forEach(b=>b.classList.toggle('on', b.dataset.id===id)); return; }
  if(act==='axis'){ ui.axis=id; go('formulas'); return; }
  if(act==='axisc'){ ui.axis=id; ui.q=''; go('rx/f'); return; }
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
  if(act==='addrev'){ enqueue(id); toast('복습에 넣었어요 · 1·3·7·21·45일 뒤 다시'); return; }
  if(act==='studydone'){
    const key=t.dataset.key||'';
    const rkey=t.dataset.rkey||key;
    if(!key) return;
    const on=!S.visited[key];
    if(on){
      S.visited[key]=todayISO(); markStudy();
      if(!S.review[rkey]){ probeMark(rkey, true); } else { save(); }
      toast('학습 완료로 기록했어요 · 복습에도 넣었어요');
    } else {
      delete S.visited[key];
      toast('학습 완료를 해제했어요 (복습 등록은 그대로)');
      save();
    }
    ui.keepScroll=true; route(); return;
  }
  if(act==='ytdone'){
    const willDone=!(S.cur[id]&&S.cur[id].done);
    if(willDone){
      const hit=ytStepById(id);
      const gs=hit?gateState(hit.step):null;
      if(!gs||!gs.qs.length||!gs.pass){
        toast('확인 문제 '+(gs?gs.n+'/'+gs.qs.length:'0/0')+' — 모두 맞혀야 완료할 수 있어요');
        if(hit && parseHash()[0]!=='y'){ ui.keepScroll=false; go('y/'+id); }
        return;
      }
    }
    S.cur[id]=Object.assign({},S.cur[id],{done:willDone});
    if(willDone){ markStudy(); probeMark('y:'+id, true); }
    save(); ui.keepScroll=true; route(); return;
  }
  if(act==='gateans'){
    const stepId=t.dataset.step, qi=+t.dataset.qi, oi=+t.dataset.oi;
    const hit=ytStepById(stepId); if(!hit) return;
    const qs=gateQuestions(hit.step);
    const rec=S.cur[stepId]||{};
    const g=Array.isArray(rec.gate)?rec.gate.slice():[];
    if(g[qi]!=null && g[qi]===qs[qi].ans) return;
    g[qi]=oi; rec.gate=g; S.cur[stepId]=rec;
    const ok=oi===qs[qi].ans;
    probeMark('y:'+stepId, ok);
    if(ok && qs.every((q,i)=>g[i]===q.ans)) toast(qs.length+'문항 통과 · 이제 완료로 표시할 수 있어요');
    save(); ui.keepScroll=true; route(); return;
  }
  if(act==='kcpick'){
    if(!ui.kc) ui.kc={idx:0,picked:null,showed:false};
    const k=COUNTER[ui.kc.idx%COUNTER.length];
    ui.kc.picked=+id; ui.kc.showed=false;
    probeMark('f:'+k.ref, +id===k.ans);
    save(); ui.keepScroll=true; route(); return;
  }
  if(act==='kcshow'){
    const k=COUNTER[ui.kc.idx%COUNTER.length];
    const ta=document.getElementById('kcguide');
    if(ta) S.memos['kc:'+k.id]=ta.value;
    ui.kc.showed=true; save(); ui.keepScroll=true; route(); return;
  }
  if(act==='kcnext'){
    ui.kc={idx:(ui.kc?ui.kc.idx+1:1), picked:null, showed:false, draft:null};
    route(); return;
  }
  if(act==='legooff'){
    const st=legoState();
    if(st.off.has(id)) st.off.delete(id); else st.off.add(id);
    st.checked=false; ui.keepScroll=true; route(); return;
  }
  if(act==='legoadd'){
    const st=legoState();
    if(st.add.has(id)) st.add.delete(id); else st.add.add(id);
    st.checked=false; ui.keepScroll=true; route(); return;
  }
  if(act==='legocheck'){
    const d=legoViewData();
    d.st.checked=true; d.st.ok=d.okNow;
    if(d.okNow) probeMark('f:'+d.target.id, true);
    save(); ui.keepScroll=true; route(); return;
  }
  if(act==='legosel'){
    const st=legoState(); st.idx=+id; legoInit(); route(); return;
  }
  if(act==='legoreset'){
    legoInit(); ui.keepScroll=true; route(); return;
  }
  if(act==='legonext'){
    const st=legoState(); st.idx=(st.idx+1)%LEGO.length; legoInit(); route(); return;
  }
  if(act==='saycheck'){
    const e=EXPLAIN[ui.ex.idx%EXPLAIN.length];
    const ta=document.getElementById('saytext');
    const txt=ta?ta.value:'';
    if(ta) S.memos['ex:'+e.id]=txt;
    ui.ex.draft=txt; ui.ex.shown=true;
    const hits=e.keys.filter(k=>txt.includes(k)).length;
    probeMark(e.key, hits>=2);
    save(); ui.keepScroll=true; route(); return;
  }
  if(act==='saynext'){
    ui.ex={idx:(ui.ex?ui.ex.idx+1:1), shown:false, draft:null};
    route(); return;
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
  if(act==='dqopt'){
    const cat=(parseHash()[1]||''); const st=dqState(cat);
    const idx=st.order[st.pos]; const it=dqItem(cat,idx); if(!it||st.picked!=null) return;
    const picked=+id; st.picked=picked;
    if(picked===it.answer){ st.ok=(st.ok||0)+1; }
    st.done=(st.done||0)+1;
    S.quiz['d:'+cat+':'+idx]={pick:picked, ok:picked===it.answer, at:todayISO()};
    probeMark('d:'+cat+':'+idx, picked===it.answer);
    save(); ui.keepScroll=true; route(); return;
  }
  if(act==='dqnext'){
    const cat=(parseHash()[1]||''); const st=dqState(cat);
    st.pos++; st.picked=null; ui.keepScroll=true; route(); return;
  }
  if(act==='dqrestart'){
    ui.dq=null; ui.keepScroll=false; route(); return;
  }
  if(act==='qopt'){ answerQuiz(t); return; }
  if(act==='qnext'){ ui.qPos++; ui.qPicked=null; route(); return; }
  if(act==='qrestart'){ ui.qQueue=null; ui.qFilter='all'; ui.qPos=0; ui.qPicked=null; route(); return; }
  if(act==='qwrong'){ ui.qQueue=null; ui.qFilter='wrong'; ui.qPos=0; ui.qPicked=null; route(); return; }
  if(act==='retry'){
    const q=QUIZ.find(x=>x.id===id);
    ui.qQueue=q?[q]:QUIZ.slice(); ui.qPos=0; ui.qPicked=null; go('t/quiz'); return;
  }
  if(act==='hqopt'){
    const item=hqQueue()[ui.hqPos]; if(!item) return;
    const ok=(+id)===item.ans;
    ui.hqPicked=+id;
    S.cards[item.id]={ok:ok, at:todayISO()};
    probeMark('h:'+item.h.name, ok);
    save(); refreshTrainBody(); return;
  }
  if(act==='hqnext'){ ui.hqPos++; ui.hqPicked=null; route(); return; }
  if(act==='hqrestart'){ ui.hqList=null; ui.hqPos=0; ui.hqPicked=null; route(); return; }
  if(act==='revshow'){ ui.revShown=true; route(); return; }
  if(act==='revyes'||act==='revno'){
    const key=revQueue()[0]; if(!key) return;
    reviewDone(key, act==='revyes'); ui.revShown=false; route(); return;
  }
  if(act==='lq'){ ui.lq[t.dataset.lid+'|'+t.dataset.qi]=+t.dataset.oi; ui.keepScroll=true; route(); return; }
  if(act==='pairs'){ openPairs(); return; }
  if(act==='pair'){ openPair(id); return; }
  if(act==='features'){ openFeatures(); return; }
  if(act==='datasheet'){ openDataSheet(); return; }
});

document.addEventListener('input', function(e){
  const t=e.target;
  if(t.id==='fq'){
    ui.q=t.value;
    const list=document.getElementById('flist'); if(list) list.innerHTML=formulaListHtml(list.dataset.nohead==='1');
    const btn=t.parentNode.querySelector('[data-act="clearq"]'); if(btn) btn.style.display=t.value?'grid':'none';
  }
  if(t.id==='hq'){
    ui.hq=t.value;
    const list=document.getElementById('hlist'); if(list) list.innerHTML=herbListHtml(list.dataset.nohead==='1');
    const btn=t.parentNode.querySelector('[data-act="clearhq"]'); if(btn) btn.style.display=t.value?'grid':'none';
  }
  if(t.id==='fmq'){
    fm.q=t.value;
    const list=document.getElementById('fmlist'); if(list) list.innerHTML=fmListHtml();
    const btn=t.parentNode.querySelector('[data-act="fmclearq"]'); if(btn) btn.style.display=t.value?'grid':'none';
  }
  if(t.id==='hmq'){
    hm2.q=t.value;
    const list=document.getElementById('hmlist'); if(list) list.innerHTML=hmListHtml();
    const btn=t.parentNode.querySelector('[data-act="hmclearq"]'); if(btn) btn.style.display=t.value?'grid':'none';
  }
  if(t.id==='saytext'){
    const c=t.parentNode.querySelector('.memo-foot span');
    if(c) c.textContent=t.value.length+'자 · 이 기기에만 저장';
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
