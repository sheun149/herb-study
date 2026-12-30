/* ===== 한약 공부방 · 교재판 (공용 UI — 시트·북마크) ===== */

let sheetOnClose=null;
function openSheet(title, body, center, onClose){
  closeSheet();
  sheetOnClose = (typeof onClose==='function') ? onClose : null;
  const m=document.createElement('div');
  m.className='mask'+(center?' center':'');
  m.id='mask';
  m.innerHTML='<section class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div>'+
    '<div class="sheet-h"><div class="st">'+esc(title)+'</div><button class="iconbtn" data-act="closesheet">'+ic('x',18)+'</button></div>'+
    '<div>'+body+'</div></section>';
  m.addEventListener('click', e=>{ if(e.target===m) closeSheet(); });
  document.body.appendChild(m);
}
function closeSheet(){
  const m=document.getElementById('mask'); if(m) m.remove();
  if(sheetOnClose){ const f=sheetOnClose; sheetOnClose=null; try{ f(); }catch(e){} }
}

function toggleBookmark(id){
  const i=S.bookmarks.indexOf(id);
  if(i>=0) S.bookmarks.splice(i,1); else S.bookmarks.push(id);
  save(); toast(i>=0?'북마크에서 뺐어요':'북마크에 담았어요');
}
function openDataSheet(){
  try{ openSyncSheet(); }
  catch(e){ openSheet('기록 · 동기화', '<p class="hint">기록 설정을 열지 못했어요: '+esc(String(e&&e.message||e))+'</p>'); }
}
