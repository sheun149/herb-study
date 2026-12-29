/* ===== 한약 공부방 교재판 — 《30처방으로 보는 한방병리》(이종대) 1~3권 =====
   2026-12-16 전면 개편: 기존 유튜브 232편·7트랙 강의/목록 데이터를 모두 지우고,
   교재 목차(1권 30처방 · 2권 기초한방병리 · 3권 처방해설)로 커리큘럼을 다시 짰습니다.
   · 본문이 들어온 것은 1권 보중익기탕(p.17~29) 한 곳뿐입니다. 나머지는 자리만 잡고
     status:'wait' — "교재 사진 업로드 대기 중"으로만 표시하며 내용을 지어내지 않습니다.
   · 보중익기탕 본문·치험례·활용사례·감초 한마디는 수현님이 보낸 1권 사진 7장
     (attachments/2026-12-16/IMG_1073~1079)을 직접 판독해 옮겼습니다. */

const BOOK = {
  title: '《30처방으로 보는 한방병리》',
  author: '이종대',
  pub: '도서출판 정담 · 2010',
  note: '1권 한약의 경험 · 2권 기초한방병리 · 3권 처방해설'
};

/* 1권 — 한약의 경험 : 5장 13절 30처방 (본문/만화/치험사례/활용사례 쪽수는 1권 목차 그대로) */
const BOOK_V1_CH = [
  { id:'I', title:'에너지', secs:[
    { id:'I-1', title:'에너지부족(氣虛)', rx:[
      { id:'p01', name:'보중익기탕', hanja:'補中益氣湯', p:{body:17, comic:17, case:18, use:27}, ready:true,
        memo:'기운이 없고 쉬 피로하며 몸이 늘어질 때 · 목소리가 작을 때 · 위하수·탈항' }
    ]},
    { id:'I-2', title:'에너지원소화(氣滯)', rx:[
      { id:'p02', name:'대화중음', hanja:'大和中飮', p:{body:30, comic:30, case:31, use:38}, ready:true },
      { id:'p03', name:'평위산', hanja:'平胃散', p:{body:39, comic:39, case:40, use:51}, ready:true },
      { id:'p04', name:'소승기탕', hanja:'小承氣湯', p:{body:52, comic:52, case:53, use:62}, ready:true }
    ]}
  ]},
  { id:'II', title:'체열(열에너지)', secs:[
    { id:'II-1', title:'체열부족(陽虛)', rx:[
      { id:'p05', name:'계지탕', hanja:'桂枝湯', p:{body:63, comic:63, case:64, use:80}, ready:true },
      { id:'p06', name:'부자이중탕', hanja:'附子理中湯', p:{body:82, comic:82, case:83, use:91}, ready:true }
    ]},
    { id:'II-2', title:'체열과다(熱實)', rx:[
      { id:'p07', name:'백호탕', hanja:'白虎湯', p:{body:92, comic:92, case:93, use:104}, ready:true },
      { id:'p08', name:'황련해독탕', hanja:'黃連解毒湯', p:{body:105, comic:105, case:106, use:114}, ready:true },
      { id:'p09', name:'소시호탕', hanja:'小柴胡湯', p:{body:115, comic:115, case:116, use:124}, ready:true }
    ]}
  ]},
  { id:'III', title:'체액', secs:[
    { id:'III-1', title:'혈액부족(血虛)', rx:[
      { id:'p10', name:'사물탕', hanja:'四物湯', p:{body:126, comic:126, case:127, use:135}, ready:true }
    ]},
    { id:'III-2', title:'조직액과다', rx:[
      { id:'p11', name:'오령산', hanja:'五苓散', p:{body:136, comic:136, case:137, use:147}, ready:true },
      { id:'p12', name:'이진탕', hanja:'二陳湯', p:{body:148, comic:148, case:149, use:162}, ready:true }
    ]},
    { id:'III-3', title:'세포액부족(精虛)', rx:[
      { id:'p13', name:'청아환', hanja:'靑娥丸', p:{body:163, comic:163, case:164, use:170}, ready:true }
    ]}
  ]},
  { id:'IV', title:'순환', secs:[
    { id:'IV-1', title:'심장', rx:[
      { id:'p14', name:'귀비탕', hanja:'歸脾湯', p:{body:171, comic:171, case:172, use:181}, ready:true },
      { id:'p15', name:'귀기탕', hanja:'歸芪湯', p:{body:183, comic:183, case:184, use:193}, ready:true }
    ]},
    { id:'IV-2', title:'혈관', rx:[
      { id:'p16', name:'서각지황탕', hanja:'犀角地黃湯', p:{body:194, comic:194, case:195, use:201}, ready:true },
      { id:'p17', name:'용석산', hanja:'龍石散', p:{body:202, comic:202, case:203, use:210}, ready:true },
      { id:'p18', name:'사위탕', hanja:'瀉胃湯', p:{body:211, comic:211, case:212, use:219}, ready:true },
      { id:'p19', name:'소풍탕', hanja:'疎風湯', p:{body:220, comic:220, case:221, use:230}, ready:true }
    ]}
  ]},
  { id:'V', title:'형체', secs:[
    { id:'V-1', title:'긴장', rx:[
      { id:'p20', name:'소건중탕', hanja:'小建中湯', p:{body:231, comic:231, case:232, use:239}, ready:true },
      { id:'p21', name:'향소산', hanja:'香蘇散', p:{body:241, comic:241, case:242, use:250}, ready:true },
      { id:'p22', name:'승마갈근탕', hanja:'升麻葛根湯', p:{body:251, comic:251, case:252, use:262}, ready:true },
      { id:'p23', name:'인삼패독산', hanja:'人蔘敗毒散', p:{body:263, comic:263, case:264, use:275}, ready:true },
      { id:'p24', name:'마황탕', hanja:'麻黃湯', p:{body:276, comic:276, case:277, use:285}, ready:true }
    ]},
    { id:'V-2', title:'이완', rx:[
      { id:'p25', name:'사군자탕', hanja:'四君子湯', p:{body:286, comic:286, case:287, use:295}, ready:true },
      { id:'p26', name:'육미지황원', hanja:'六味地黃元', p:{body:297, comic:297, case:298, use:307}, ready:true },
      { id:'p27', name:'육화탕', hanja:'六和湯', p:{body:310, comic:310, case:311, use:321}, ready:true },
      { id:'p28', name:'태음조위탕', hanja:'太陰調胃湯', p:{body:322, comic:322, case:323, use:338}, ready:true }
    ]},
    { id:'V-3', title:'감염', rx:[
      { id:'p29', name:'탁리소독음', hanja:'托裏消毒飮', p:{body:339, comic:339, case:340, use:349}, ready:true }
    ]},
    { id:'V-4', title:'손상', rx:[
      { id:'p30', name:'당귀수산', hanja:'當歸鬚散', p:{body:350, comic:350, case:351, use:359}, ready:true }
    ]}
  ]}
];

/* 2권 — 기초한방병리 : 개요·이해·상호관계·문답 + 5축 단원 (쪽수는 2권 목차 그대로) */
const BOOK_V2_CH = [
  { id:'v2a', title:'한방병리의 개요', desc:'개념 정의와 생리·병리를 위한 도표 1~4', units:[
    { id:'v2a-1', name:'개념 정의', page:17 },
    { id:'v2a-2', name:'생리, 병리를 위한 도표 1', page:18 },
    { id:'v2a-3', name:'생리, 병리를 위한 도표 2', page:19 },
    { id:'v2a-4', name:'생리, 병리를 위한 도표 3', page:20 },
    { id:'v2a-5', name:'생리, 병리를 위한 도표 4', page:21 }
  ]},
  { id:'v2b', title:'한방병리의 이해', desc:'다섯 축을 하나씩 — 에너지·체열·체액·순환·형체', units:[
    { id:'v2b-1', name:'에너지(氣)', page:22 },
    { id:'v2b-2', name:'체열(열에너지)', page:25 },
    { id:'v2b-3', name:'체액(體液)', page:27 },
    { id:'v2b-4', name:'순환', page:29 },
    { id:'v2b-5', name:'형체', page:31 }
  ]},
  { id:'v2c', title:'상호 관계', desc:'축과 축이 서로 어떻게 얽히는가', units:[
    { id:'v2c-1', name:'에너지와 상호관계', page:35 },
    { id:'v2c-2', name:'체열(열에너지)과 상호관계', page:37 },
    { id:'v2c-3', name:'체액과 상호관계', page:39 },
    { id:'v2c-4', name:'순환과 상호관계', page:41 },
    { id:'v2c-5', name:'형체와 상호관계', page:42 }
  ]},
  { id:'v2d', title:'문답으로 이해하는 한방병리', desc:'문답으로 병리와 처방을 잇는 방법', units:[
    { id:'v2d-1', name:'생리, 병리를 위한 도표 5', page:44 },
    { id:'v2d-2', name:'생리, 병리를 위한 도표 6', page:45 },
    { id:'v2d-3', name:'생리, 병리를 위한 도표 7', page:46 },
    { id:'v2d-4', name:'한방병리와 30처방 도표', page:48 },
    { id:'v2d-5', name:'30처방의 증상신병 도표', page:49 }
  ]},
  { id:'v2e', title:'I. 에너지', desc:'', units:[
    { id:'v2e-1', name:'에너지부족(氣虛)', page:50 },
    { id:'v2e-2', name:'에너지원소화(氣滯)', page:55 }
  ]},
  { id:'v2f', title:'II. 체열(열에너지)', desc:'', units:[
    { id:'v2f-1', name:'체열부족(陽虛)', page:63 },
    { id:'v2f-2', name:'체열과다(熱實)', page:71 }
  ]},
  { id:'v2g', title:'III. 체액', desc:'', units:[
    { id:'v2g-1', name:'혈액부족(血虛)', page:78 },
    { id:'v2g-2', name:'조직액과다', page:84 },
    { id:'v2g-3', name:'세포액부족(精虛)', page:93 }
  ]},
  { id:'v2h', title:'IV. 순환', desc:'', units:[
    { id:'v2h-1', name:'심장', page:98 },
    { id:'v2h-2', name:'혈관', page:109 }
  ]},
  { id:'v2i', title:'V. 형체', desc:'', units:[
    { id:'v2i-1', name:'긴장', page:120 },
    { id:'v2i-2', name:'이완', page:127 },
    { id:'v2i-3', name:'감염', page:136 },
    { id:'v2i-4', name:'손상', page:140 }
  ]}
];

/* 3권 — 처방해설 : 30처방 × (처방설명 / 단방·복방 / 병·신·상·증 / 계통처방 / 도표) */
const BOOK_V3 = [
  ['p01','보중익기탕',[26,31,41,42,43]], ['p02','대화중음',[44,46,51,52,53]],
  ['p03','평위산',[54,57,61,62,63]],     ['p04','소승기탕',[64,67,71,72,73]],
  ['p05','계지탕',[74,79,85,86,87]],     ['p06','부자이중탕',[90,94,100,101,102]],
  ['p07','백호탕',[104,106,110,111,112]],['p08','황련해독탕',[114,117,123,124,125]],
  ['p09','소시호탕',[127,131,135,136,137]],['p10','사물탕',[138,142,147,148,149]],
  ['p11','오령산',[150,154,158,159,160]],['p12','이진탕',[161,164,168,169,170]],
  ['p13','청아환',[171,174,177,178,179]],['p14','귀비탕',[180,185,190,191,192]],
  ['p15','귀기탕',[194,197,201,202,203]],['p16','서각지황탕',[204,207,210,211,212]],
  ['p17','용석산',[213,215,218,219,220]],['p18','사위탕',[221,224,231,232,233]],
  ['p19','소풍탕',[234,237,243,244,245]],['p20','소건중탕',[246,249,252,253,254]],
  ['p21','향소산',[255,259,261,262,263]],['p22','승마갈근탕',[265,268,271,272,273]],
  ['p23','인삼패독산',[274,277,282,283,284]],['p24','마황탕',[285,289,293,294,295]],
  ['p25','사군자탕',[298,302,305,306,307]],['p26','육미지황원',[308,312,316,317,318]],
  ['p27','육화탕',[319,322,327,328,329]],['p28','태음조위탕',[331,335,341,342,343]],
  ['p29','탁리소독음',[345,348,354,355,356]],['p30','당귀수산',[357,360,364,365,366]]
];

/* ---------- 단계(스텝) 색인 ---------- */
const BOOK_HANJA = {};
const BOOK_STEPS = [];
const BOOK_STEP_BY_ID = {};
BOOK_V1_CH.forEach(ch=>{
  ch.secs.forEach(sec=>{
    sec.rx.forEach(rx=>{
      BOOK_HANJA[rx.id] = rx.hanja;
      const st = {
        id: rx.id, vol:1, volName:'1권 한약의 경험',
        chapNo: ch.id, chap: ch.title, sec: sec.title,
        title: rx.name, hanja: rx.hanja, memo: rx.memo || '',
        p: rx.p, ready: !!rx.ready, kind:'rx'
      };
      BOOK_STEPS.push(st); BOOK_STEP_BY_ID[st.id] = st;
    });
  });
});
BOOK_V2_CH.forEach(ch=>{
  ch.units.forEach(u=>{
    const st = { id:u.id, vol:2, volName:'2권 기초한방병리',
      chapNo: ch.id, chap: ch.title, sec:'', title:u.name, hanja:'',
      memo:'', p:{body:u.page}, ready:true, kind:'unit' };
    BOOK_STEPS.push(st); BOOK_STEP_BY_ID[st.id] = st;
  });
});
BOOK_V3.forEach(([id,name,p])=>{
  const st = { id:'q'+id, vol:3, volName:'3권 처방해설',
    chapNo:'', chap:'처방해설', sec:'', title:name, hanja: BOOK_HANJA[id]||'',
    memo:'처방설명 p.'+p[0]+' · 단방·복방 p.'+p[1]+' · 병·신·상·증 p.'+p[2]+' · 계통처방 p.'+p[3]+' · 도표 p.'+p[4],
    p:{body:p[0], parts:p}, ready:true, kind:'v3rx' };
  BOOK_STEPS.push(st); BOOK_STEP_BY_ID[st.id] = st;
});

const BOOK_RX30 = BOOK_STEPS.filter(s=>s.vol===1);
const BOOK_BY_VOL = { 1:BOOK_STEPS.filter(s=>s.vol===1), 2:BOOK_STEPS.filter(s=>s.vol===2), 3:BOOK_STEPS.filter(s=>s.vol===3) };
const BOOK_READY = BOOK_STEPS.filter(s=>s.ready);

function bookStepById(id){ return BOOK_STEP_BY_ID[id] || null; }
function bookVolNo(st){ return st ? st.vol : 0; }
function bookWhere(st){
  if(!st) return '';
  if(st.vol===1) return '1권 '+st.chapNo+'. '+st.chap+' · '+st.sec;
  if(st.vol===2) return '2권 '+st.chap;
  return '3권 처방해설';
}
function bookV3For(rxId){ return BOOK_STEP_BY_ID['q'+rxId] || null; }

/* =====================================================================
   1권 1강 — 보중익기탕 (p.17~29)
   ===================================================================== */

/* 도식 1 — 기허에서 네 가지 증상으로 갈라지는 줄기 */
const BK_SVG_CORE = '<svg class="ls-svg" viewBox="0 0 340 330" role="img" aria-label="기허에서 신축력 저하를 거쳐 기핍·졸림·소변빈삭·장기하수로 이어지는 도식">'+
  '<rect x="62" y="4" width="216" height="40" rx="12" fill="#0f766e"/>'+
  '<text x="170" y="21" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">기허(氣虛) — 에너지 부족</text>'+
  '<text x="170" y="36" text-anchor="middle" font-size="11" fill="#ccfbf1">쓸 에너지가 모자란 상태</text>'+
  '<path d="M170 44 L170 64" stroke="#94a3b8" stroke-width="2"/><path d="M165 59 L170 66 L175 59" fill="#94a3b8"/>'+
  '<rect x="34" y="66" width="272" height="40" rx="12" fill="#ecfdf5" stroke="#99f6e4"/>'+
  '<text x="170" y="83" text-anchor="middle" font-size="13" font-weight="700" fill="#115e59">근육의 신축력·긴장도 저하</text>'+
  '<text x="170" y="98" text-anchor="middle" font-size="11" fill="#0f766e">조여야 할 곳이 조여지지 않는다</text>'+
  '<path d="M170 106 L170 126" stroke="#94a3b8" stroke-width="2"/><path d="M165 121 L170 128 L175 121" fill="#94a3b8"/>'+
  '<rect x="4" y="128" width="332" height="44" rx="10" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="24" cy="150" r="11" fill="#0f766e"/><text x="24" y="154" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">1</text>'+
  '<text x="44" y="146" font-size="12.5" font-weight="700" fill="#0f172a">기핍 · 무기력</text>'+
  '<text x="44" y="163" font-size="11" fill="#475569">움직이기 싫고 눕고만 싶으며, 말하기도 싫고 목소리가 가늘다</text>'+
  '<rect x="4" y="178" width="332" height="44" rx="10" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="24" cy="200" r="11" fill="#0f766e"/><text x="24" y="204" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">2</text>'+
  '<text x="44" y="196" font-size="12.5" font-weight="700" fill="#0f172a">졸림</text>'+
  '<text x="44" y="213" font-size="11" fill="#475569">뇌로 기운이 올라가지 못해 졸고, 졸음운전까지</text>'+
  '<rect x="4" y="228" width="332" height="44" rx="10" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="24" cy="250" r="11" fill="#0f766e"/><text x="24" y="254" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">3</text>'+
  '<text x="44" y="246" font-size="12.5" font-weight="700" fill="#0f172a">소변빈삭 · 잔뇨감</text>'+
  '<text x="44" y="263" font-size="11" fill="#475569">괄약근이 못 조여 요실금·허증 방광염까지</text>'+
  '<rect x="4" y="278" width="332" height="44" rx="10" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="24" cy="300" r="11" fill="#b91c1c"/><text x="24" y="304" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">4</text>'+
  '<text x="44" y="296" font-size="12.5" font-weight="700" fill="#0f172a">장기하수</text>'+
  '<text x="44" y="313" font-size="11" fill="#475569">무게를 못 이겨 위하수 · 탈항 · 음탈</text>'+
'</svg>';

/* 도식 2 — 소변빈삭이 생기는 사슬 */
const BK_SVG_URINE = '<svg class="ls-svg" viewBox="0 0 340 208" role="img" aria-label="에너지가 적어져 괄약근과 방광근이 이완되고 빈뇨·잔뇨감·요실금·방광염이 생기는 사슬">'+
  '<rect x="30" y="4" width="280" height="34" rx="10" fill="#f1f5f9" stroke="#e2e8f0"/>'+
  '<text x="170" y="26" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">에너지가 적어진다</text>'+
  '<path d="M170 38 L170 52" stroke="#94a3b8" stroke-width="2"/><path d="M165 47 L170 54 L175 47" fill="#94a3b8"/>'+
  '<rect x="17" y="54" width="147" height="46" rx="10" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="90" y="72" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">괄약근 이완</text>'+
  '<text x="90" y="88" text-anchor="middle" font-size="11" fill="#475569">조일 힘이 미약해짐</text>'+
  '<rect x="176" y="54" width="147" height="46" rx="10" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="249" y="72" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">방광근 신축력 저하</text>'+
  '<text x="249" y="88" text-anchor="middle" font-size="11" fill="#475569">수축 힘이 약해짐</text>'+
  '<path d="M90 100 L90 112 M249 100 L249 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M52 112 L288 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M52 112 L52 122 M170 112 L170 122 M288 112 L288 122" stroke="#94a3b8" stroke-width="2"/>'+
  '<rect x="4" y="124" width="96" height="76" rx="10" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="52" y="142" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">소변빈삭</text>'+
  '<text x="52" y="158" text-anchor="middle" font-size="10.5" fill="#475569">조금만 차도</text>'+
  '<text x="52" y="171" text-anchor="middle" font-size="10.5" fill="#475569">마려워짐</text>'+
  '<rect x="108" y="124" width="124" height="76" rx="10" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="170" y="142" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">잔뇨감</text>'+
  '<text x="170" y="158" text-anchor="middle" font-size="10.5" fill="#475569">남아 있는 것</text>'+
  '<text x="170" y="171" text-anchor="middle" font-size="10.5" fill="#475569">같은 느낌</text>'+
  '<rect x="240" y="124" width="96" height="76" rx="10" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="288" y="142" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">요실금</text>'+
  '<text x="288" y="158" text-anchor="middle" font-size="10.5" fill="#475569">점막이 벌어져</text>'+
  '<text x="288" y="171" text-anchor="middle" font-size="10.5" fill="#475569">대장균 침입</text>'+
  '<text x="288" y="186" text-anchor="middle" font-size="10.5" fill="#b91c1c">→ 방광염</text>'+
'</svg>';

/* 도식 3 — 장기하수 (위·직장·자궁이 아래로) */
const BK_SVG_PROLAPSE = '<svg class="ls-svg" viewBox="0 0 340 176" role="img" aria-label="위하수·탈항·음탈로 장기가 아래로 처지는 도식">'+
  '<rect x="4" y="4" width="332" height="28" rx="8" fill="#f1f5f9"/>'+
  '<text x="170" y="23" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">근육이 무력해져 무게를 이기지 못한다</text>'+
  '<rect x="18" y="48" width="90" height="40" rx="8" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="63" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">위(胃)</text>'+
  '<text x="63" y="82" text-anchor="middle" font-size="10.5" fill="#475569">아래로 처짐</text>'+
  '<rect x="125" y="48" width="90" height="40" rx="8" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="170" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">직장(直腸)</text>'+
  '<text x="170" y="82" text-anchor="middle" font-size="10.5" fill="#475569">끝이 빠져나옴</text>'+
  '<rect x="232" y="48" width="90" height="40" rx="8" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="277" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">자궁(膣)</text>'+
  '<text x="277" y="82" text-anchor="middle" font-size="10.5" fill="#475569">밖으로 빠져나옴</text>'+
  '<path d="M63 90 L63 110 M170 90 L170 110 M277 90 L277 110" stroke="#b91c1c" stroke-width="2"/>'+
  '<path d="M58 105 L63 112 L68 105 M165 105 L170 112 L175 105 M272 105 L277 112 L282 105" fill="#b91c1c"/>'+
  '<rect x="18" y="116" width="90" height="50" rx="8" fill="#fef2f2" stroke="#fecaca"/>'+
  '<text x="63" y="136" text-anchor="middle" font-size="12" font-weight="700" fill="#b91c1c">위하수(胃下垂)</text>'+
  '<text x="63" y="152" text-anchor="middle" font-size="10.5" fill="#7f1d1d">늘어져 처짐</text>'+
  '<rect x="125" y="116" width="90" height="50" rx="8" fill="#fef2f2" stroke="#fecaca"/>'+
  '<text x="170" y="136" text-anchor="middle" font-size="12" font-weight="700" fill="#b91c1c">탈항(脫肛)</text>'+
  '<text x="170" y="152" text-anchor="middle" font-size="10.5" fill="#7f1d1d">항문이 빠짐</text>'+
  '<rect x="232" y="116" width="90" height="50" rx="8" fill="#fef2f2" stroke="#fecaca"/>'+
  '<text x="277" y="136" text-anchor="middle" font-size="12" font-weight="700" fill="#b91c1c">음탈(陰脫)</text>'+
  '<text x="277" y="152" text-anchor="middle" font-size="10.5" fill="#7f1d1d">질이 빠짐</text>'+
'</svg>';

/* 도식 4 — 쓰인 용량 3단계 */
const BK_SVG_DOSE = '<svg class="ls-svg" viewBox="0 0 340 168" role="img" aria-label="보중익기탕 황기 용량을 원방 1.5돈·3배량 4.5돈·4배량 6돈으로 늘려 쓴 도식">'+
  '<text x="4" y="18" font-size="11.5" fill="#64748b">황기 1일 용량 (돈)</text>'+
  '<text x="4" y="46" font-size="12" font-weight="700" fill="#0f172a">원방</text>'+
  '<rect x="54" y="34" width="64" height="18" rx="4" fill="#99f6e4"/><text x="60" y="47" font-size="11" fill="#115e59">1.5돈</text>'+
  '<text x="126" y="47" font-size="11" fill="#475569">치험례 1-1 · 2</text>'+
  '<text x="4" y="86" font-size="12" font-weight="700" fill="#0f172a">3배량</text>'+
  '<rect x="54" y="74" width="192" height="18" rx="4" fill="#2dd4bf"/><text x="60" y="87" font-size="11" fill="#0b3b37">4.5돈</text>'+
  '<text x="254" y="87" font-size="11" fill="#475569">치험례 1-2</text>'+
  '<text x="4" y="126" font-size="12" font-weight="700" fill="#0f172a">4배량</text>'+
  '<rect x="54" y="114" width="256" height="18" rx="4" fill="#0f766e"/><text x="60" y="127" font-size="11" fill="#ffffff">6돈</text>'+
  '<text x="60" y="152" font-size="11" fill="#64748b">황기가 늘면 인삼·백출·감초·당귀·진피·승마·시호도 같은 배수로 늘립니다.</text>'+
'</svg>';


/* ---------- 2026-12-30 전면 동기화: 내용 자료는 60_v1·70_v2·80_v3·85_extra 가 채운다 ---------- */
const BK_CASES = [];
const BOOK_USE = {};
const BOOK_LESSONS = {};
const BOOK_QUIZ = {};
const BOOK_CARDS = {};
const BK_C = (h2,sub,blocks,foot)=>({ t:'concept', h2:h2, sub:sub, blocks:blocks||[], foot:foot||'' });
const BOOK_EXTRA = [];

/* 1강 보중익기탕 — 확인 문제·카드(옛 그대로) */
BOOK_QUIZ.p01 = [
    { q:'교재가 말하는 기핍(氣乏)의 정의는?',
      opts:['생명 유지에 필요한 양보다 에너지가 부족한 상태','열이 위로 떠오른 상태','체액이 한곳에 몰린 상태','혈관이 막힌 상태'], ans:0,
      why:'p.17 — “에너지가 생명 유지를 위해 필요로 하는 양보다도 부족해 있을 때, 이를 에너지의 결핍 즉 기핍(氣乏)이라고 하지.”' },
    { q:'보중익기탕의 원방(『방약합편』 상통22)에서 황기 용량은?',
      opts:['1.5돈','3돈','4.5돈','6돈'], ans:0,
      why:'원방은 황기 1.5돈 · 인삼 백출 감초 각1돈 · 당귀신 진피 각0.5돈 · 승마 시호 각0.3돈입니다. 4.5돈은 3배량, 6돈은 4배량입니다.' },
    { q:'방광염이 잘 생기는 이유로 교재가 든 것은?',
      opts:['괄약근 힘이 약해져 요도 점막이 벌어져 대장균 침입이 쉬워져서','소변량이 줄어 농축되기 때문에','방광이 과하게 수축하기 때문에','열이 방광으로 몰리기 때문에'], ans:0,
      why:'p.17 — “요도와 방광을 조여주는 괄약근의 힘이 약해지면 요실금도 잘 생기고, 요도의 점막이 잘 벌어져 대장균 등의 침입이 쉬워져 방광염이 잘 걸릴 수 있는 상태가 되기도 하지.”' },
    { q:'치험례 2(근무 중 졸음)에서 교재가 붙인 변증 이름은?',
      opts:['청양불승(淸陽不升)','중기하함(中氣下陷)','기허발열(氣虛發熱)','음허화왕'], ans:0,
      why:'뇌에 혈액이 잘 공급되지 않아 졸음이 오거나 머리가 맑지 못한 증상을 청양불승이라 하고, 그 원인을 에너지 부족으로 보았습니다.' },
    { q:'치험례 4(탈항)에서 원방에 더한 약재는?',
      opts:['가자 · 육두구 · 지실','황련 · 황금','계지 · 작약','맥문동 · 오미자'], ans:0,
      why:'“보중익기탕(1-022)에 가자, 육두구, 지실을 넣어 한 제 투약하였다.” 활용사례 3-10·4-4 등에 보이는 탈·소화 쪽 가감과 같은 결입니다.' },
    { q:'활용사례에서 가장 많은 묶음(1-x)은?',
      opts:['무기력 · 피로 (27건)','비염 (8건)','콧물감기 (10건)','현훈 (5건)'], ans:0,
      why:'1-1~1-27이 무기력·피로 묶음입니다. 그다음이 소화기(3-x, 14건), 콧물감기(8-x, 10건), 비염(9-x, 8건), 소변(4-x, 7건) 순입니다.' }
  ];
BOOK_CARDS.p01 = [
    BK_C('보중익기탕 한 장 요약','에너지가 모자라 몸이 늘어지는 상태를 되돌리는 처방',[
      { t:'rows', title:'한눈에', k:'1권 1강', items:[
        ['이름','보중익기탕 補中益氣湯'],['출전','『방약합편』 상통22'],['겨냥','기핍 · 졸림 · 소변빈삭 · 장기하수'],['단위','10일분 20첩']
      ]},
      { t:'bul', items:['교재 본문 p.17 — 만화 4컷과 기전 설명','치험례 4건 + 감초 한마디 2개','활용사례 93건(15묶음)'] }
    ],'교재 p.17~29 · 1권 I. 에너지'),
    { t:'qa', h2:'보중익기탕이 겨냥하는 상태는?', n:4,
      opts:['기허(에너지 부족)','어혈(피가 막힘)','담음(물이 고임)','열실(열이 과함)'], ans:0,
      why:'교재 1권 I장 1절이 ‘에너지부족(氣虛)’입니다. 보기제로 에너지를 증강시켜 활동을 되돌립니다.',
      foot:'정답 +20 XP' },
    BK_C('기핍(氣乏)이란','생명 유지에 필요한 양보다 에너지가 부족한 상태',[
      { t:'bul', items:['움직이기가 싫고 눕고만 싶다','말하기 싫고 목소리가 가늘어진다','더 심하면 눈뜨기도 싫다'] },
      { t:'note', kind:'tip', title:'교재 문장', text:'“에너지가 생명 유지를 위해 필요로 하는 양보다도 부족해 있을 때, 이를 에너지의 결핍 즉 기핍(氣乏)이라고 하지.”' },
      { t:'p', text:'보기제를 쓰면 에너지가 증강되어 기운이 나고 정상적인 활동을 할 수 있게 된다 — 교재 p.17.' }
    ]),
    BK_C('한 줄기로 꿰는 기전','기허 → 근육의 신축력·긴장도 저하 → 네 갈래 증상',[
      { t:'fig', title:'보중익기탕이 겨냥하는 자리', svg:BK_SVG_CORE, cap:'네 증상은 따로가 아니라 한 뿌리에서 갈라집니다.' }
    ],'이 도식 하나면 1강의 절반입니다'),
    { t:'blank', h2:'기허가 심해지면 근육의 ( )과 긴장도가 떨어진다', n:4, line:'기허 → 근육의 <span class="blank">?</span> · 긴장도 저하',
      opts:['신축력','투과성','점성','산도'], ans:0,
      why:'p.17 — “에너지가 적어지면 근육의 신축력과 긴장도가 떨어지지.” 이완되면 조여야 할 곳이 조여지지 않습니다.' },
    BK_C('졸림 — 청양불승','충분히 자도 졸린다면 에너지가 뇌까지 못 올라가는 것',[
      { t:'bul', items:['점심 뒤뿐 아니라 평소에도, 수업 중에도 꾸벅꾸벅','졸음운전까지 — 인체가 ‘쉬고 싶다’고 보내는 표현','기면증도 같은 결로 보고 보기제를 씀'] },
      { t:'note', kind:'', title:'치험례 2', text:'28세 회사원, 오전 근무 중 자신도 모르게 조는 증상. 검사비 120만원이 부담되어 검사 없이 왔고, 보중익기탕 원방 10일분을 한 달에 나눠 복용해 호전.' }
    ]),
    { t:'ox', h2:'보중익기탕은 허증의 콧물감기에도 쓴다', claim:'교재는 황기가 더해져 사군자탕보다 기허가 현저할 때 쓰고, 허증 콧물감기에도 많이 쓴다고 했다.', ans:true,
      why:'p.19 — “보중익기탕은 황기가 더해져 사군자탕보다 기허가 더 현저할 때 사용할 수가 있고, 또한 허증의 콧물감기에도 많이 사용하고 있으므로.”' },
    BK_C('소변빈삭 — 못 조여서','괄약근과 방광근의 신축력이 떨어져 생기는 네 가지',[
      { t:'tiles', title:'하나의 뿌리, 네 결과', items:[
        { a:'①', n:'소변빈삭', d:'조금만 차도 마렵다' },
        { a:'②', n:'잔뇨감', d:'남아 있는 느낌' },
        { a:'③', n:'요실금', d:'조이는 힘이 약해' },
        { a:'④', n:'방광염', d:'점막이 벌어져 대장균 침입' }
      ]},
      { t:'p', text:'“요도나 방광의 괄약근도 마찬가지로 이완이 되면 신축력이 약해져 수축되는 힘이 미약해지고, 방광에 조금만 소변이 차도 소변이 마려워지지.”' }
    ]),
    { t:'match', h2:'증상과 기전을 이어 보세요', pairs:[
      ['기핍','활동량이 줄고 눕고만 싶음'],
      ['졸림','뇌로 기운이 못 올라감'],
      ['소변빈삭','괄약근·방광근 이완'],
      ['장기하수','무게를 못 이겨 아래로 처짐']
    ], why:'네 증상 모두 ‘기허 → 신축력·긴장도 저하’ 한 줄기에서 나옵니다.', hint:'왼쪽 하나, 오른쪽 하나', foot:'한 쌍 +15 XP' },
    BK_C('장기하수 — 못 버텨서','위하수 · 탈항 · 음탈은 같은 뿌리',[
      { t:'p', text:'“이완으로 무력해져서, 이것이 지속되면 무게를 못 이겨 아래로 처지게 되는 거야.”' },
      { t:'fig', title:'처지는 세 곳', svg:BK_SVG_PROLAPSE, cap:'근육의 무력이 계속되면 위·직장·자궁이 아래로 처집니다.' }
    ]),
    { t:'qa', h2:'탈항의 원인을 교재는 무엇으로 보았나?', n:4,
      opts:['중기하함(中氣下陷) — 기력이 부족해 장기가 하수','습열이 아래로 몰림','어혈이 항문을 막음','열이 위로 뜸'], ans:0,
      why:'치험례 4 — 기운이 없어지자 항문을 조이는 직장괄약근과 항문괄약근이 이완되어 직장 끝이 빠져나온 것으로 보았습니다.' },
    BK_C('치험례 1-1 — 사군자탕에서 갈아탄 이유','기허가 심하고 감기까지 겹쳤을 때',[
      { t:'bul', items:['남 32세 자취 대학생 · 과로 + 불규칙한 식사','무기력·식욕 없음·눈뜰 힘 없음·콧물감기','사군자탕으로는 부족하다고 여겨 보중익기탕 검토'] },
      { t:'note', kind:'tip', title:'경과', text:'복용 뒤 잠이 편해지고 식욕·기력이 돌아왔으며, 무기력·눈뜨기 싫음·말하기 싫음이 모두 사라지고 감기까지 저절로 나았습니다.' }
    ],'원방 10일분 20첩'),
    { t:'qa', h2:'1-1에서 사군자탕 대신 보중익기탕을 고른 까닭은?', n:4,
      opts:['황기가 더해져 기허가 현저할 때 쓰고 허증 콧물감기에도 쓰므로','사군자탕이 100처방이 아니므로','감기에 마황이 필요하므로','변비가 있어서'], ans:0,
      why:'p.19 — 기허 상태가 심하고 감기까지 치료한다는 측면에서 사군자탕만으로는 부족하다고 보아 보중익기탕을 택했습니다.' },
    BK_C('치험례 1-2 — 3배량, 네 번','위하수 · 위 무력 · 변비',[
      { t:'rows', title:'사례', k:'p.20~21', items:[
        ['누가','여 51세 소음인 주부 · 마른 체구'],['주증상','위하수 진단 · 무기력 · 현훈 · 변비 · 설사'],
        ['변증','중기하함 · 기허발열'],['투약','3배량 10일분 20첩 × 4회']
      ]},
      { t:'p', text:'“충분한 용량이 필요하다고 보고” 3배량으로 시작해, 4개월·8개월·2개월 간격으로 다시 지어 주며 증상 소실을 확인했습니다.' }
    ]),
    { t:'blank', h2:'3배량에서 황기는?', n:4, line:'황기 <span class="blank">?</span> (원방 1.5돈의 3배)',
      opts:['4.5돈','3돈','6돈','1.5돈'], ans:0,
      why:'3배량은 황기 4.5돈·백출 인삼 감초 3돈·당귀 진피 1.5돈·승마 시호 0.9돈입니다.' },
    BK_C('치험례 3 — 4배량','60세 할머니 · 무기력 · 소·대변 빈삭 · 슬통',[
      { t:'bul', items:['“기운이 없어 시간만 있으면 눕는다”','하루 수도 없이 화장실 — 변의는 있으나 나오지 않음','기허로 인한 방광근 무력 · 직장 수축력 약화로 봄'] },
      { t:'note', kind:'warn', title:'2제 뒤', text:'몸은 좋아졌지만 입이 마르고 몸이 차고 머리가 멍하다고 해, 약량이 많아 일시적으로 나타난 현상으로 보고 줄여 복용하도록 권했습니다.' },
      { t:'rows', title:'12일 뒤', k:'경과', items:[['기운','좀 남'],['손 저림','덜함'],['화장실','1시간 간격으로 줄어듦'],['무릎·허리','아픈 것 소실']] }
    ],'4배량 10일분 × 3회'),
    BK_C('치험례 4 — 탈항에 가감','원방 + 가자 · 육두구 · 지실',[
      { t:'rows', title:'무엇이 나았나', k:'p.26', items:[
        ['탈항','다 들어가서 나음'],['눈 충혈','없어짐'],['얼굴 붉음(면적)','없어짐'],['기운·목소리','힘이 들어감']
      ]},
      { t:'p', text:'충혈과 면적은 허로로 인한 허열이 뜬 것으로 보고, 원인은 과로와 스트레스로 보았습니다.' }
    ]),
    { t:'ox', h2:'보중익기탕은 위하수·탈항 같은 장기하수에도 쓴다', claim:'교재는 위(胃)·직장·질이 아래로 처지는 것을 신축력·긴장도 저하로 보고, 보기제로 조직의 신축력과 긴장도를 올려 늘어진 장기가 돌아온다고 했다.', ans:true,
      why:'p.17 — “이럴 때 보중익기탕과 같은 보기제를 사용하면 조직의 신축력과 긴장도가 증가되어서 늘어진 장기가 원래대로 돌아가 치료가 되는 것이지.”' },
    { t:'blank', h2:'졸음이 뇌에 혈액이 잘 공급되지 않아 생기는 것을 무엇이라 하나', n:4, line:'<span class="blank">?</span> — 淸陽不升',
      opts:['청양불승','중기하함','기허발열','허로'], ans:0,
      why:'치험례 2 — 뇌에 혈액이 잘 공급되지 않아 졸음이 오거나 머리가 맑지 못한 증상을 청양불승(淸陽不升)이라 하고, 보중익기탕증으로 보았습니다.' },
    BK_C('용량은 세 단계로 쓰였다','원방 1.5돈 · 3배량 4.5돈 · 4배량 6돈(황기 기준)',[
      { t:'fig', title:'황기 용량으로 본 세 단계', svg:BK_SVG_DOSE, cap:'1-1·2는 원방, 1-2는 3배량, 3은 4배량.' }
    ]),
    BK_C('활용사례 93건의 지도','증상별로 15묶음',[
      { t:'rows', title:'많은 순서', k:'1-1~15', items:[
        ['1-x','무기력·피로 27건'],['3-x','식욕부진·소화기 14건'],['8-x','콧물감기 10건'],
        ['9-x','비염 8건'],['4-x','소변 7건'],['2-x','현훈 5건'],['6-x','땀 5건']
      ]},
      { t:'p', text:'무기력·피로 다음으로 소화기, 콧물감기(허증 감기), 비염, 소변 순 — 교재 본문의 네 증상과 겹칩니다.' }
    ]),
    BK_C('부작용도 함께 실려 있다','14-1 · 14-2 ‘감기 오치’ · 15 실패례',[
      { t:'rows', title:'교재가 같이 실은 세 건', k:'활용사례', items:[
        ['14-1','감기오치(感氣誤治) — 보중익기탕 부작용 · 여 13세 소음인 160cm'],
        ['14-2','감기 오치 — 보중익기탕 부작용 · 남 37세 소음인'],
        ['15','실패례 · 남 39세 소음인']
      ]},
      { t:'p', text:'활용사례 마지막 묶음에 보중익기탕을 쓴 뒤 탈이 난 사례와 실패례가 함께 실려 있습니다. 잘 듣는 처방일수록 쓸 때와 쓰지 말 때를 같이 봐야 합니다.' }
    ],'교재 p.27~29'),
    BK_C('감초 한마디가 남긴 것','기허가 심하면 생존에 필요한 최소 기능까지 아낀다',[
      { t:'quote', text:'눈뜨고 감는 것은 안륜근의 역할인데, 에너지가 많이 부족하면 안륜근의 신축력도 약해져서 눈뜨기도 싫어지고, 기허가 심해지면 어떤 경우에는 눈꺼풀이 내려앉아 눈을 못 뜨는 경우도 있지요.', by:'감초 한마디 · p.19' },
      { t:'p', text:'그래서 교재는 “평소 보약을 많이 먹고 적당히 운동도 하며 근원적인 체력을 보강”하라고 맺습니다.' }
    ]),
    { t:'final', h2:'한 장 정리 — 1강에서 남길 세 줄', sub:'보중익기탕 · 1권 I. 에너지', blocks:[
      { t:'bul', items:['기허(에너지 부족) 하나가 기핍·졸림·소변빈삭·장기하수 네 증상으로 갈라진다','기전은 근육의 신축력·긴장도 저하 — 조여야 할 곳이 조여지지 않는 것','같은 처방을 원방·3배량·4배량으로, 탈항에는 가자·육두구·지실을 더해 썼다'] },
      { t:'note', kind:'tip', title:'다음 강', text:'1권 I-2 에너지원소화(氣滯) — 대화중음 · 평위산 · 소승기탕. 교재 사진이 오면 이 자리에 본문이 들어갑니다.' }
    ]}
  ];
