/* ===== 한약 공부방 · 교재판 (events) ===== */

document.addEventListener('click', function(e){
  const t=e.target.closest('[data-act]');
  if(!t) return;
  const act=t.dataset.act, id=t.dataset.id;
  if(act==='go'){ closeSheet(); go(t.dataset.to); return; }
  if(act==='back'){ if(history.length>1) history.back(); else go('home'); return; }
  if(act==='channels'){ go('channels'); return; }
  if(act==='closesheet'){ closeSheet(); return; }
  if(act==='datasheet'){ openDataSheet(); return; }

  /* --- 교재 --- */
  if(act==='bkanchor'){
    const el=document.getElementById(t.dataset.to);
    if(el){
      const y=el.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({top:y, behavior:'smooth'});
    }
    return;
  }
  if(act==='bkwait'){ bkWaitSheet(id); return; }
  if(act==='bkans'){
    const stepId=t.dataset.id, qi=+t.dataset.qi, oi=+t.dataset.oi;
    const qs=BOOK_QUIZ[stepId]||[]; const q=qs[qi];
    if(!q) return;
    const rec=S.cur[stepId]||{};
    const g=Array.isArray(rec.gate)?rec.gate.slice():[];
    if(g[qi]!=null && g[qi]===q.ans) return;      // 이미 맞힌 문제는 그대로
    g[qi]=oi; rec.gate=g; S.cur[stepId]=rec;
    const ok = oi===q.ans;
    probeMark('b:'+stepId, ok);
    if(ok && qs.every((x,i)=>g[i]===x.ans)) toast(qs.length+'문항 통과 · 이제 완료로 표시할 수 있어요');
    save(); ui.keepScroll=true; route(); return;
  }
  if(act==='bkdone'){
    const st=bookStepById(id); if(!st) return;
    const done=bkDone(st);
    if(!done){
      const g=bkGate(id);
      if(!g.pass){
        toast('확인 문제 '+g.n+'/'+g.qs.length+' — 모두 맞히면 완료할 수 있어요');
        return;
      }
      S.cur[id]=Object.assign({}, S.cur[id]||{}, {done:true, at:todayISO()});
      markStudy(); probeMark('b:'+id, true);
      toast('학습 완료로 표시했어요 · 복습 1·3·7·21·45일');
    } else {
      S.cur[id]=Object.assign({}, S.cur[id]||{}, {done:false});
      toast('완료를 풀었어요');
    }
    save(); ui.keepScroll=true; route(); return;
  }

  /* --- 복습 --- */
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
  if(act==='revshow'){ ui.revShown=true; route(); return; }
  if(act==='revyes'||act==='revno'){
    const key=revQueue()[0]; if(!key) return;
    reviewDone(key, act==='revyes'); ui.revShown=false; route(); return;
  }

  /* --- 처방·본초 사전 --- */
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
  if(act==='axisf'){ ui.axis=id; var el=document.getElementById('flist'); if(el){ el.innerHTML=formulaListHtml(el.dataset.nohead==='1'); } else { route(); }
    document.querySelectorAll('[data-act="axisf"]').forEach(b=>b.classList.toggle('on', b.dataset.id===id)); return; }
  if(act==='clearq'){ ui.q=''; route(); return; }
  if(act==='clearhq'){ ui.hq=''; route(); return; }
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
