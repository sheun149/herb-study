/* ===== 한약 공부방 v2 · 기록 (기기 간 동기화 · JSON 내보내기/가져오기) =====
   서버: Supabase herb_study_rooms (room_code, state, updated_at)
   - 열람과 무관하게, 학습 기록만 주고받는다. 사람 정보(이름·연락처)는 담지 않는다.
   - 방 코드를 모르면 남의 기록에 닿지 않는다. 코드는 길게 무작위로 만든다.
   - 서버가 이 기기보다 오래된 기록일 때는 확인 없이 덮지 않는다. */

const SB = {
  url:'https://oagkbgwttywmkyiilxnw.supabase.co',
  key:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9hZ2tiZ3d0dHl3bWt5aWlseG53Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwMTM5MTcsImV4cCI6MjExMTU4OTkxN30.74OAsbSCyph46bdusZUBACrJseNLm9NGWYdiBmooydI',
  table:'herb_study_rooms'
};
let syncState={status:'local', msg:''};
let syncTimer=null, syncing=false;

/* ---------- 상태 문구 ---------- */
function syncRoom(){ return (S.sync && S.sync.room) || ''; }
function setSync(st, msg){
  syncState.status=st; syncState.msg=msg||'';
  const el=document.getElementById('syncLine');
  if(el) el.outerHTML=syncLineHtml();
}
function syncLineHtml(){
  let txt=syncState.msg;
  if(!txt){
    if(syncState.status==='ok') txt='서버에 올라가 있어요';
    else if(syncState.status==='busy') txt='서버와 확인하는 중…';
    else if(syncState.status==='err') txt='서버에 연결하지 못했어요 (이 기기에만 저장)';
    else txt = syncRoom() ? '이 기기에 저장 · 아직 서버에 안 올림' : '이 기기에만 저장';
  }
  return '<div class="syncline '+syncState.status+'" id="syncLine" role="status"><i></i><span>'+esc(txt)+'</span></div>';
}
function syncStatusText(){
  if(syncState.status==='ok') return '동기화됨';
  if(syncState.status==='busy') return '확인 중';
  if(syncState.status==='err') return '연결 실패';
  return S.sync&&S.sync.room ? '방 코드 있음' : '이 기기만';
}
function syncCardSub(){
  const room=syncRoom();
  if(!room) return '방 코드를 만들면 다른 기기와 기록을 맞춥니다 · JSON 내보내기/가져오기';
  const auto=(S.sync&&S.sync.auto)?' · 자동':'';
  return '방 코드 '+room+(S.sync&&S.sync.verified?' · 동기화됨':' · 아직 안 올림')+auto+' · JSON 백업';
}
function localHasData(){
  return Object.keys(S.visited).length>0
    || Object.keys(S.lessons).some(k=>S.lessons[k]&&S.lessons[k].done)
    || Object.keys(S.review).length>0
    || Object.keys(S.memos).some(k=>String(S.memos[k]||'').trim())
    || Object.keys(S.cur).some(k=>S.cur[k]&&S.cur[k].done)
    || Object.keys(S.quiz).length>0 || Object.keys(S.cards).length>0;
}
function recordStats(st){
  st=st||S;
  const rx=Object.keys(st.visited||{}).filter(k=>!k.includes(':')).length;
  const cur=Object.keys(st.cur||{}).filter(k=>st.cur[k]&&st.cur[k].done).length;
  const rev=Object.keys(st.review||{}).length;
  const memo=Object.keys(st.memos||{}).filter(k=>String(st.memos[k]||'').trim()).length;
  return [['읽은 처방',rx+'방'],['스텝',cur+'개'],['복습',rev+'건'],['필기',memo+'개']];
}
function statChips(st){
  return '<div class="sbstat">'+recordStats(st).map(x=>'<span>'+esc(x[0])+' '+esc(x[1])+'</span>').join('')+'</div>';
}

/* ---------- 서버 ---------- */
function sbHeaders(extra){
  const h={'apikey':SB.key,'Authorization':'Bearer '+SB.key};
  return Object.assign(h, extra||{});
}
function exportState(){
  const c=JSON.parse(JSON.stringify(S));
  delete c.sync;
  return c;
}
function sbPull(room){
  return fetch(SB.url+'/rest/v1/'+SB.table+'?room_code=eq.'+encodeURIComponent(room)+'&select=room_code,state,updated_at',{headers:sbHeaders()})
    .then(r=>{ if(!r.ok) throw new Error('pull_'+r.status); return r.json(); });
}
function sbPeek(room){
  return fetch(SB.url+'/rest/v1/'+SB.table+'?room_code=eq.'+encodeURIComponent(room)+'&select=updated_at',{headers:sbHeaders()})
    .then(r=>{ if(!r.ok) throw new Error('peek_'+r.status); return r.json(); });
}
function sbPush(room, silent, force, localAt){
  const send=()=>fetch(SB.url+'/rest/v1/'+SB.table,{
    method:'POST',
    headers:sbHeaders({'Content-Type':'application/json','Prefer':'resolution=merge-duplicates,return=minimal'}),
    body:JSON.stringify([{room_code:room, state:exportState(), updated_at:new Date().toISOString()}])
  }).then(r=>{
    if(!r.ok) throw new Error('push_'+r.status);
    S.sync.room=room; S.sync.verified=true; S.sync.lastAt=new Date().toISOString();
    save({noSync:true});            /* verified 를 먼저 세우고 저장 — 세션에도 남는다 */
    setSync('ok');
    if(!silent) toast('서버에 올렸어요 · 다른 기기에서 같은 방 코드로 가져올 수 있어요');
    return true;
  });
  if(force) return send();
  /* 올리기 전에 서버가 더 새 기록인지 본다 — 덮어쓰기 사고 방지 */
  const mine = localAt || S.updatedAt;
  return sbPeek(room).then(rows=>{
    const rAt=rows && rows[0] ? String(rows[0].updated_at||'') : '';
    if(rAt && mine && new Date(rAt) > new Date(mine)){
      if(silent){ setSync('local','서버에 더 새 기록이 있어요 — 가져오기 필요'); return false; }
      openPushConfirm(room, rAt, mine);
      return false;
    }
    return send();
  });
}
function scheduleSyncPush(){
  if(!S.sync || !S.sync.auto || !S.sync.verified || !syncRoom()) return;
  if(syncing) return;
  clearTimeout(syncTimer);
  syncTimer=setTimeout(()=>{
    const room=syncRoom();
    syncing=true;
    sbPush(room, true).catch(()=>setSync('err')).finally(()=>{ syncing=false; });
  }, 1800);
}
function applyRemote(remote, rAt, quiet){
  const keep=Object.assign({}, S.sync||{});
  S=normalizeState(remote);
  S.sync=keep; S.sync.verified=true; S.sync.lastAt=new Date().toISOString();
  save({noSync:true});
  setSync('ok');
  closeSheet();
  ui.revOpen.clear(); ui.keepScroll=false;
  route();
  toast(quiet?'서버의 최신 기록을 불러왔어요':'서버 기록을 가져왔어요');
}

/* ---------- 방 코드 ---------- */
function genRoomCode(){
  const A='abcdefghjkmnpqrstuvwxyz23456789';
  let s=''; for(let i=0;i<12;i++) s+=A[Math.floor(Math.random()*A.length)];
  return 'herb-'+s.slice(0,6)+'-'+s.slice(6);
}
function copyText(txt){
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(txt); toast('방 코드를 복사했어요'); return; }
  }catch(e){}
  toast('길게 눌러 복사해 주세요 — '+txt);
}

/* ---------- 시트 ---------- */
function openSyncSheet(){
  const room=syncRoom();
  const auto=!!(S.sync&&S.sync.auto);
  const body=
    syncLineHtml()+
    (S.demo? '<div class="notice" style="margin-bottom:10px;background:#fff7ed;border-color:#fed7aa;color:#9a3412">이 기기의 기록은 예전 <b>예시 기록</b>으로 시작된 상태예요. 실제로 공부하지 않은 처방·필기가 섞여 있을 수 있으니, 아래 <b>이 기기의 학습 기록 지우기</b>로 0부터 시작하는 편이 좋아요.</div>':'')+
    '<p class="hint" style="margin:-2px 0 12px">같은 방 코드를 넣은 기기끼리 학습 기록이 오갑니다. 서버에는 학습 기록만 올라가고 이름·전화번호는 담기지 않습니다.</p>'+
    '<label class="sblab" for="sbRoom">방 코드</label>'+
    '<div class="sbrow"><input id="sbRoom" class="sbin" value="'+esc(room)+'" placeholder="예: herb-7k3m9q-x2p8" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text">'+
      '<button class="btn btn-ghost btn-sm" data-act="syncgen" style="height:42px">새 코드</button></div>'+
    (room? '<p class="hint" style="margin:6px 2px 0">이 코드를 다른 기기에 그대로 넣으면 같은 기록을 봅니다. <button class="mini-link" data-act="synccopy" style="display:inline">코드 복사'+ic('chev',11)+'</button></p>'
         : '<p class="hint" style="margin:6px 2px 0">처음이면 <b>새 코드</b>를 눌러 만들어 두고, 그 코드를 다른 기기에 적어 주세요.</p>')+
    '<div class="sbrow" style="margin-top:11px">'+
      '<button class="btn btn-pri" style="flex:1" data-act="syncpush">'+ic('sync',14)+' 지금 올리기</button>'+
      '<button class="btn btn-out" style="flex:1" data-act="syncpull">서버에서 가져오기</button></div>'+
    '<button class="sbtoggle '+(auto?'on':'')+'" style="margin-top:11px" data-act="syncauto">'+
      '<span>자동 동기화</span><span class="hint" style="margin:0">'+(auto?'켜짐 · 기록이 바뀌면 알아서 올려요':'꺼짐 · 직접 올리기만 해요')+'</span><span class="sw"></span></button>'+
    '<div style="margin-top:11px">'+statChips(S)+'</div>'+
    (S.sync&&S.sync.lastAt? '<p class="hint" style="margin:8px 2px 0">마지막 동기화 — '+esc(new Date(S.sync.lastAt).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}))+'</p>':'')+

    '<div class="section-t" style="margin:18px 0 8px"><h2>파일로 백업</h2><span class="tiny muted">JSON</span></div>'+
    '<div class="sbrow">'+
      '<button class="btn btn-soft" style="flex:1" data-act="exportjson">'+ic('down',14)+' 내보내기</button>'+
      '<button class="btn btn-ghost" style="flex:1" data-act="importjson">'+ic('plus',14)+' 가져오기</button></div>'+
    '<p class="hint" style="margin:7px 2px 0">내보낸 파일은 이 브라우저 밖에 보관됩니다. 가져오면 지금 기록을 그 파일로 바꿉니다.</p>'+
    '<input type="file" id="sbFile" accept="application/json,.json" style="display:none">'+

    '<div class="section-t" style="margin:18px 0 8px"><h2>이 기기 기록</h2><span class="tiny muted">서버는 그대로</span></div>'+
    '<button class="btn btn-ghost btn-block" style="color:#b91c1c" data-act="resetask">이 기기의 학습 기록 지우기</button>';
  openSheet('기록 · 동기화', body);
}

function openPullConfirm(row, remote, rAt, lAt){
  openSheet('서버 기록이 이 기기보다 오래됐어요',
    '<div class="notice" style="background:#fff7ed;border-color:#fed7aa;color:#9a3412">서버 기록 <b>'+esc(fmtStamp(rAt))+'</b> · 이 기기 <b>'+esc(fmtStamp(lAt))+'</b></div>'+
    '<p class="hint" style="margin-top:10px">그대로 가져오면 이 기기에서 더 최근에 공부한 기록이 서버 기록으로 덮입니다. 먼저 이 기기 기록을 파일로 내보내 두면 되돌릴 수 있어요.</p>'+
    '<div style="margin-top:10px">'+statChips(remote)+'<p class="hint" style="margin:5px 2px 0">↑ 서버에 있는 기록</p></div>'+
    '<button class="btn btn-soft btn-block" style="margin-top:12px" data-act="exportjson">이 기기 기록 먼저 내보내기</button>'+
    '<button class="btn btn-pri btn-block" style="margin-top:8px" data-act="syncforce">서버 기록으로 덮어쓰기</button>'+
    '<button class="btn btn-ghost btn-block" style="margin-top:7px" data-act="closesheet">취소</button>');
}
function openPushConfirm(room, rAt, lAt){
  openSheet('서버에 더 새 기록이 있어요',
    '<div class="notice" style="background:#fff7ed;border-color:#fed7aa;color:#9a3412">서버 기록 <b>'+esc(fmtStamp(rAt))+'</b> · 이 기기 <b>'+esc(fmtStamp(lAt))+'</b></div>'+
    '<p class="hint" style="margin-top:10px">서버에 더 최근에 공부한 기록이 있습니다. 그대로 올리면 서버 기록이 이 기기 기록으로 덮입니다.</p>'+
    '<button class="btn btn-pri btn-block" style="margin-top:12px" data-act="syncpull">서버 기록 가져오기</button>'+
    '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-act="pushforce" data-room="'+esc(room)+'">이 기기 기록으로 올리기</button>'+
    '<button class="btn btn-ghost btn-block" style="margin-top:7px" data-act="closesheet">취소</button>');
}
function fmtStamp(s){
  if(!s) return '—';
  try{ const d=new Date(s); return d.toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}); }
  catch(e){ return String(s); }
}

/* ---------- 동작 ---------- */
function readRoomInput(){
  const el=document.getElementById('sbRoom');
  const v=el? String(el.value||'').trim() : syncRoom();
  return v;
}
function pushNow(){
  let room=readRoomInput();
  if(!room){ room=genRoomCode(); S.sync.room=room; S.sync.verified=false; }
  else if(room!==S.sync.room){ S.sync.room=room; S.sync.verified=false; }
  const localAt=S.updatedAt;
  save({noSync:true});
  setSync('busy');
  openSyncSheet();
  sbPush(room, false, false, localAt).then(ok=>{ if(ok!==false) openSyncSheet(); })
    .catch(err=>{ setSync('err'); toast('서버에 올리지 못했어요 — 방 코드와 연결을 확인해 주세요'); openSyncSheet(); });
}
function pullNow(force){
  const room=readRoomInput();
  if(!room){ toast('방 코드를 먼저 만들거나 입력해 주세요'); return; }
  if(room!==S.sync.room){ S.sync.room=room; S.sync.verified=false; save({noSync:true}); }
  setSync('busy'); openSyncSheet();
  sbPull(room).then(rows=>{
    if(!rows.length || !rows[0] || !rows[0].state){
      setSync('ok','서버에 저장된 기록이 없어요'); toast('서버에 저장된 기록이 없어요');
      openSyncSheet(); return;
    }
    const row=rows[0];
    const remote=normalizeState(row.state);
    const rAt=String(row.updated_at||remote.updatedAt||'');
    const lAt=String(S.updatedAt||'');
    const remoteOlder = rAt && lAt && new Date(rAt) < new Date(lAt);
    if(!force && localHasData() && remoteOlder){ setSync('ok'); openPullConfirm(row, remote, rAt, lAt); return; }
    applyRemote(remote, rAt, false);
  }).catch(err=>{ setSync('err'); toast('서버에 연결하지 못했어요'); openSyncSheet(); });
}
function bootSync(){
  if(!S.sync || !S.sync.auto || !S.sync.verified || !syncRoom()) { setSync('local'); return; }
  sbPull(syncRoom()).then(rows=>{
    if(rows && rows[0] && rows[0].state){
      const row=rows[0]; const remote=normalizeState(row.state);
      const rAt=String(row.updated_at||remote.updatedAt||'');
      const lAt=String(S.updatedAt||'');
      if(rAt && lAt && new Date(rAt) > new Date(lAt)) applyRemote(remote, rAt, true);
      else { S.sync.verified=true; setSync('ok'); }
    } else { sbPush(syncRoom(), true).catch(()=>setSync('err')); }
  }).catch(()=>setSync('err'));
}

/* ---------- JSON ---------- */
function exportJSON(){
  const data={app:'herb-study', schema:2, exportedAt:new Date().toISOString(), state:exportState()};
  const blob=new Blob([JSON.stringify(data,null,1)],{type:'application/json'});
  const a=document.createElement('a');
  const url=URL.createObjectURL(blob);
  a.href=url; a.download='한약공부방-기록-'+todayISO()+'.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000);
  toast('JSON 파일로 내보냈어요');
}
function openImportConfirm(st, meta, name){
  openSheet('파일을 가져올까요',
    '<div class="notice">'+esc(name||'선택한 파일')+(meta?' · 내보낸 때 '+esc(fmtStamp(meta)):'')+'</div>'+
    '<div style="margin-top:11px">'+statChips(st)+'</div>'+
    '<p class="hint" style="margin-top:10px">가져오면 이 기기의 지금 기록이 이 파일 내용으로 바뀝니다. 필요하면 먼저 내보내 두세요.</p>'+
    '<button class="btn btn-soft btn-block" style="margin-top:12px" data-act="exportjson">지금 기록 먼저 내보내기</button>'+
    '<button class="btn btn-pri btn-block" style="margin-top:8px" data-act="importapply">이 파일로 바꾸기</button>'+
    '<button class="btn btn-ghost btn-block" style="margin-top:7px" data-act="closesheet">취소</button>');
  ui.pendingImport={st:st, meta:meta, name:name};
}
function applyImport(){
  const p=ui.pendingImport; if(!p) return;
  const keep=Object.assign({}, S.sync||{});
  S=normalizeState(p.st);
  S.sync=keep; S.sync.verified=false;   /* 다른 기기·파일 기록이므로 서버 확인은 다시 */
  save({noSync:true});
  ui.pendingImport=null;
  closeSheet(); ui.revOpen.clear(); ui.keepScroll=false;
  route(); toast('파일에서 기록을 가져왔어요');
  if(S.demo) setTimeout(()=>toast('이 기록은 예전 예시 기록으로 시작된 상태예요 · 기록에서 지울 수 있어요'),1800);
}

/* ---------- 저장 손상 안내 ---------- */
function openLoadIssueSheet(){
  const it=loadIssue; if(!it) return;
  openSheet('저장된 기록을 읽지 못했어요',
    '<div class="notice" style="background:#fff7ed;border-color:#fed7aa;color:#9a3412">이 브라우저에 저장돼 있던 기록을 불러오지 못했습니다 ('+esc(it.msg||'형식 오류')+'). 덮어쓰지 않고 원본을 따로 보관해 두었어요.</div>'+
    '<p class="hint" style="margin-top:10px">지금은 빈 기록으로 열렸습니다. 원본을 파일로 받아 두면 나중에 복구를 시도할 수 있고, 서버에 올려 둔 기록이 있으면 방 코드로 가져올 수 있어요.</p>'+
    '<button class="btn btn-soft btn-block" style="margin-top:12px" data-act="brokenexport">보관한 원본 파일로 받기</button>'+
    '<button class="btn btn-pri btn-block" style="margin-top:8px" data-act="datasheet">방 코드로 서버 기록 가져오기</button>'+
    '<button class="btn btn-ghost btn-block" style="margin-top:7px" data-act="brokenclear">보관한 원본 지우고 빈 기록으로 시작</button>');
}
function exportBroken(){
  let raw=null;
  try{ raw=localStorage.getItem(BROKEN_KEY); }catch(e){}
  if(!raw){ toast('보관한 원본이 없어요'); return; }
  const blob=new Blob([raw],{type:'application/json'});
  const a=document.createElement('a'); const url=URL.createObjectURL(blob);
  a.href=url; a.download='한약공부방-보관원본-'+todayISO()+'.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000);
  toast('원본을 파일로 받았어요');
}
function resetAsk(){
  openSheet('이 기기 기록을 지울까요',
    '<div class="notice">서버에 올려 둔 기록은 그대로 남습니다. 지운 뒤에도 방 코드로 다시 가져올 수 있어요.</div>'+
    '<button class="btn btn-soft btn-block" style="margin-top:12px" data-act="exportjson">먼저 JSON으로 내보내기</button>'+
    '<button class="btn btn-pri btn-block" style="margin-top:8px;background:#b91c1c" data-act="resetdata">지우고 빈 기록으로 시작</button>'+
    '<button class="btn btn-ghost btn-block" style="margin-top:7px" data-act="closesheet">취소</button>');
}

/* ---------- 클릭 · 파일 ---------- */
document.addEventListener('click', function(e){
  const t=e.target.closest('[data-act]');
  if(!t) return;
  const act=t.dataset.act;
  if(act==='syncgen'){
    const room=genRoomCode();
    S.sync.room=room; S.sync.verified=false; save({noSync:true});
    openSyncSheet(); toast('방 코드를 만들었어요 — '+room);
    return;
  }
  if(act==='synccopy'){ const r=syncRoom(); if(r) copyText(r); return; }
  if(act==='syncpush'){ pushNow(); return; }
  if(act==='pushforce'){ const room=t.dataset.room||syncRoom(); setSync('busy'); sbPush(room, false, true).then(()=>openSyncSheet()).catch(()=>{ setSync('err'); openSyncSheet(); }); return; }
  if(act==='syncpull'){ pullNow(false); return; }
  if(act==='syncforce'){ pullNow(true); return; }
  if(act==='syncauto'){
    const room=readRoomInput();
    if(room) S.sync.room=room;
    S.sync.auto=!S.sync.auto;
    if(S.sync.auto && !syncRoom()) S.sync.room=genRoomCode();
    save({noSync:true});
    if(S.sync.auto && !S.sync.verified){ pushNow(); return; }
    openSyncSheet();
    toast(S.sync.auto?'자동 동기화를 켰어요':'자동 동기화를 껐어요');
    return;
  }
  if(act==='exportjson'){ exportJSON(); return; }
  if(act==='importjson'){ const f=document.getElementById('sbFile'); if(f) f.click(); return; }
  if(act==='importapply'){ applyImport(); return; }
  if(act==='resetask'){ resetAsk(); return; }
  if(act==='resetdata'){
    const keep=Object.assign({}, S.sync||{}); keep.verified=false; keep.auto=false;
    S=defaultState(); S.sync=keep;
    save({noSync:true});
    closeSheet(); ui.revOpen.clear(); ui.keepScroll=false;
    route(); toast('이 기기의 기록을 지웠어요');
    return;
  }
  if(act==='brokenexport'){ exportBroken(); return; }
  if(act==='brokenclear'){
    try{ localStorage.removeItem(BROKEN_KEY); }catch(e){}
    loadIssue=null; closeSheet(); toast('보관한 원본을 지웠어요');
    return;
  }
});
document.addEventListener('change', function(e){
  if(e.target && e.target.id==='sbFile'){
    const f=e.target.files && e.target.files[0];
    e.target.value='';
    if(!f) return;
    const fr=new FileReader();
    fr.onload=function(){
      try{
        const o=JSON.parse(String(fr.result));
        const st=(o && o.state) ? o.state : o;
        if(!st || typeof st!=='object' || Array.isArray(st)) throw new Error('shape');
        openImportConfirm(normalizeState(st), o && o.exportedAt, f.name);
      }catch(err){ toast('읽지 못했어요 — 한약 공부방에서 내보낸 JSON인지 확인해 주세요'); }
    };
    fr.onerror=function(){ toast('파일을 읽지 못했어요'); };
    fr.readAsText(f);
  }
});

/* ---------- 시작 ---------- */
function bootData(){
  /* route()가 먼저 그려진 뒤에 연다 (DOMContentLoaded 순서 때문에 창이 바로 닫히지 않게) */
  setTimeout(function(){ if(loadIssue) openLoadIssueSheet(); }, 80);
  setTimeout(bootSync, 600);
}
if(document.readyState!=='loading') bootData();
else document.addEventListener('DOMContentLoaded', bootData);
