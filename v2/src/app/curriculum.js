/* ── 유튜브 강의 커리큘럼 (@acupunctureclass) ──
   7트랙 46스텝 232편. 스텝 ID·제목·메모·영상 URL·길이는 downloads/한약공부방_통합_커리큘럼_232편.md (2026-12-10) 그대로.
   교수님 사이트(drchoi2019.github.io/study) 링크는 스텝 재편에 맞춰 옮겨 붙였습니다.
   스텝 메모는 앱 정리(교과 표준)이며, 영상에서 말한 내용을 그대로 옮긴 것이 아닙니다. */

const YT_CH = "https://www.youtube.com/@acupunctureclass";
const CURRICULUM = [
 {
  "id": "t0",
  "no": 0,
  "title": "한의학 기초이론·진단",
  "sub": "음양·오행·오장·변증·진단",
  "desc": "음양·오행·오장에서 변증·진단까지. 처방을 읽기 전에 필요한 뼈대.",
  "steps": [
   {
    "id": "b0-1",
    "title": "Step 1 · 음양·오행·오장의 뼈대",
    "memo": "음양은 정도의 문제, 오행은 관계의 문제, 오장은 기능의 묶음입니다. 셋을 따로 외우지 말고 \"이 병은 어느 축이 흔들렸나\"로 연결합니다.",
    "vids": 3,
    "links": [
     {
      "t": "10분간 기초 리뷰 - 음양",
      "u": "https://www.youtube.com/watch?v=HuGWNEdcLm0",
      "d": "16:18"
     },
     {
      "t": "10분 한의학 기초 - 오행과 오장",
      "u": "https://www.youtube.com/watch?v=znm02zbFy9k",
      "d": "18:36"
     },
     {
      "t": "오장의 기능: 임상적으로 중요한 것만 요약",
      "u": "https://www.youtube.com/watch?v=UlX4VtMI0os",
      "d": "23:52"
     },
     {
      "t": "음양 태극도 — 음양은 실체가 아니라 기울기",
      "u": "https://drchoi2019.github.io/study/yinyang_gram.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "오행(五行) 인터랙티브 도식",
      "u": "https://drchoi2019.github.io/study/five_diagram.html?lang=ko",
      "d": "표"
     },
     {
      "t": "오장육부 기능 인포그래픽",
      "u": "https://drchoi2019.github.io/study/five_organs_k.html?lang=ko",
      "d": "표"
     },
     {
      "t": "장상론 — 뇌가 없는데 뇌병을 치료하는 이유",
      "u": "https://drchoi2019.github.io/study/organ_theory.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "음양 퀴즈",
      "u": "https://drchoi2019.github.io/study/yinyang_k.html?lang=ko",
      "d": "퀴즈"
     },
     {
      "t": "오행 탑 쌓기(게임)",
      "u": "https://drchoi2019.github.io/study/5_tower.html?lang=ko",
      "d": "퀴즈"
     }
    ]
   },
   {
    "id": "b0-2",
    "title": "Step 2 · 정기신혈과 오장의 순환",
    "memo": "정·기·신·혈은 오장이 만들고 저장하고 쓰는 네 가지 자원입니다. 무엇이 모자라면 어떤 증상이 오는지 한 줄씩 적어 둡니다.",
    "vids": 3,
    "links": [
     {
      "t": "10분간 기초 리뷰 - 정기신혈",
      "u": "https://www.youtube.com/watch?v=fTHfiFHpm1A",
      "d": "8:57"
     },
     {
      "t": "내경과 동의보감의 꿈과 오장",
      "u": "https://www.youtube.com/watch?v=ttf3YfRgCXo",
      "d": "4:02"
     },
     {
      "t": "간이란 무엇인가? 오장의 개념",
      "u": "https://www.youtube.com/watch?v=CVZYuDUqX3M",
      "d": "9:06"
     },
     {
      "t": "기의 형성과 순환",
      "u": "https://drchoi2019.github.io/study/qi_letter.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "음양상호소모",
      "u": "https://drchoi2019.github.io/study/yinyang_consum_k.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "오장육부 기능 인포그래픽",
      "u": "https://drchoi2019.github.io/study/five_organs_k.html?lang=ko",
      "d": "표"
     },
     {
      "t": "장상론 — 뇌가 없는데 뇌병을 치료하는 이유",
      "u": "https://drchoi2019.github.io/study/organ_theory.html?lang=ko",
      "d": "노트"
     }
    ]
   },
   {
    "id": "b0-3",
    "title": "Step 3 · 변증의 기본 — 한열허실",
    "memo": "변증(1)→(2)→(3)→혼란 케이스 순으로 바로잡았습니다(기존: (1)→혼란→(3)→(2)). 뒤에 '허실 오해'와 '열 많은 체질' 판별을 붙여 한열·허실 감각을 닫습니다.",
    "vids": 6,
    "links": [
     {
      "t": "변증(1)-한약을 처방하는 세가지 다른 관점들",
      "u": "https://www.youtube.com/watch?v=EBVAzGEt8so",
      "d": "7:38"
     },
     {
      "t": "변증(2)-틀리기 쉬운 한열의 진단, 임상에서 한열 변증",
      "u": "https://www.youtube.com/watch?v=loV4QqqotcI",
      "d": "12:42"
     },
     {
      "t": "변증(3)-소증, 임상에서 한열의 진단",
      "u": "https://www.youtube.com/watch?v=IERxZIy6KjM",
      "d": "10:12"
     },
     {
      "t": "한열허실의 진단이 혼란스러운 경우 꼭 보세요(한방진단)",
      "u": "https://www.youtube.com/watch?v=RNF-KRdSSc8",
      "d": "15:36"
     },
     {
      "t": "자주 틀리는 '허실' 개념, 간(목)의 기운이 세면 실증인가?",
      "u": "https://www.youtube.com/watch?v=27WADUtRbRs",
      "d": "5:03"
     },
     {
      "t": "나는 열이 많은 체질일까? 한열의 진단",
      "u": "https://www.youtube.com/watch?v=w0BGWCguwUw",
      "d": "9:28"
     },
     {
      "t": "변증 기초",
      "u": "https://drchoi2019.github.io/study/pattern_basic_k.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "증(證)과 증(症)의 분화",
      "u": "https://drchoi2019.github.io/study/symptom_pattern.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "16패턴(변증) 정리",
      "u": "https://drchoi2019.github.io/study/16pattern.html?lang=ko",
      "d": "표"
     },
     {
      "t": "음허열(허열)의 다섯 특징",
      "u": "https://drchoi2019.github.io/study/empty_heat_k.html?lang=ko",
      "d": "노트"
     }
    ]
   },
   {
    "id": "b0-4",
    "title": "Step 4 · 장부변증 — 오장으로 좁히기",
    "memo": "개론→심→간→신→폐→비 순으로 바로잡았습니다(기존: 폐→개론→심→간→비→신). \"이 증상 묶음은 어느 장부인가\"를 먼저 정하면 처방 후보가 절반으로 줄어듭니다.",
    "vids": 6,
    "links": [
     {
      "t": "듣는 장부변증 - 변증논치, 장부변증이란?",
      "u": "https://www.youtube.com/watch?v=TummMTEJb_U",
      "d": "6:25"
     },
     {
      "t": "한의학, 오장 변증(1) -심장, 오장변증, 협심증, 부정맥등 심장병의 한방 진단, 변증시치",
      "u": "https://www.youtube.com/watch?v=OkncHBoChJo",
      "d": "30:02"
     },
     {
      "t": "한의학, 오장 변증(2) - 간의 변증론치, 고혈압, 중풍, 간풍내동, 간비불화, 목극토",
      "u": "https://www.youtube.com/watch?v=_HhzU1HYrFI",
      "d": "16:26"
     },
     {
      "t": "한의학, 오장 변증(3) - 신장 변증, 비뇨 생식기계, 비신양허, 신불납기 등등",
      "u": "https://www.youtube.com/watch?v=wUixBySS1Dc",
      "d": "20:56"
     },
     {
      "t": "한의학, 오장변증(4)-폐장, 호흡기질환의 변증",
      "u": "https://www.youtube.com/watch?v=8aiLfxnf0M4",
      "d": "15:59"
     },
     {
      "t": "한의학, 오장변증(5)-비장, 소화기 질환의 변증",
      "u": "https://www.youtube.com/watch?v=UsWjTuj7-PE",
      "d": "12:52"
     },
     {
      "t": "장부변증 요약표",
      "u": "https://drchoi2019.github.io/study/organ_pattern_table.html?lang=ko",
      "d": "표"
     },
     {
      "t": "장부변증 마인드맵",
      "u": "https://drchoi2019.github.io/study/organ_pattern_mindmap.html?lang=ko",
      "d": "표"
     },
     {
      "t": "장부변증 학습 카드",
      "u": "https://drchoi2019.github.io/study/organpattern_card.html?lang=ko",
      "d": "표"
     },
     {
      "t": "장부변증 조합 퀴즈",
      "u": "https://drchoi2019.github.io/study/organpattern_comb.html?lang=ko",
      "d": "퀴즈"
     },
     {
      "t": "장부변증 퀴즈(117문항)",
      "u": "https://drchoi2019.github.io/study/organpattern_quiz.html?lang=ko",
      "d": "퀴즈"
     },
     {
      "t": "근육은 비가 주관하나 간이 주관하나",
      "u": "https://drchoi2019.github.io/study/spleen_liver.html?lang=ko",
      "d": "노트"
     }
    ]
   },
   {
    "id": "b0-5",
    "title": "Step 5 · 진단법 — 설진·맥진·손톱·대변",
    "memo": "설진은 습열과 허실, 맥진은 한열·허실의 확인용, 손톱은 만성 영양·빈혈의 단서입니다. 대변·복진을 더해 변비 상담까지 진단으로 연결합니다.",
    "vids": 6,
    "links": [
     {
      "t": "설진, 기본적인 변증 연결",
      "u": "https://www.youtube.com/watch?v=QFT7We0CXQE",
      "d": "8:41"
     },
     {
      "t": "설진, 어디 까지 믿고 활용할 수 있을까? 설진의 배경",
      "u": "https://www.youtube.com/watch?v=SvHe0jJVVBg",
      "d": "12:52"
     },
     {
      "t": "맥상 기초, 초보 초보 맥진",
      "u": "https://www.youtube.com/watch?v=G-c_TwMZ2fo",
      "d": "13:39"
     },
     {
      "t": "진맥하는 법, 초보 초보 맥진",
      "u": "https://www.youtube.com/watch?v=nEND_QeEjKo",
      "d": "36:31"
     },
     {
      "t": "손톱으로 보는 건강, 진단 - 손톱 모양, 색, 조반월, 테리 손톱, 빈혈",
      "u": "https://www.youtube.com/watch?v=RS-9YiGqN64",
      "d": "47:40"
     },
     {
      "t": "한의학-대변진단,대변의 색, 모양,복진에 따른 변비 치료- 승기탕,육마탕,마자인환,제천전,윤장환",
      "u": "https://www.youtube.com/watch?v=EvcqNCmEpcs",
      "d": "14:10"
     },
     {
      "t": "설진 기초",
      "u": "https://drchoi2019.github.io/study/tongue101.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "맥진 기초",
      "u": "https://drchoi2019.github.io/study/pulse101.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "기본 변증의 맥진·설진",
      "u": "https://drchoi2019.github.io/study/pulse_tongue_k.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "복합 맥상 시각화",
      "u": "https://drchoi2019.github.io/study/pulse_vis_k.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "빈호맥학 퀴즈",
      "u": "https://drchoi2019.github.io/study/pulse_quiz_k.html?lang=ko",
      "d": "퀴즈"
     }
    ]
   },
   {
    "id": "b0-6",
    "title": "Step 6 · 보충 — 명문·면역, 신과 오장육부",
    "memo": "2단계 본초·이론 보충에서 넘어온 2편입니다. 명문(命門)이 무엇인지, 한의학에서 면역을 돕는다는 것이 왜 오장육부의 균형 회복인지 — Step 2 정기신혈·오장, Step 4 장부변증(신장)과 함께 들으면 좋습니다.",
    "vids": 2,
    "links": [
     {
      "t": "[엉터리 한의학] 명문이란 무엇일까?",
      "u": "https://www.youtube.com/watch?v=X66v_dgGUq4",
      "d": "8:51"
     },
     {
      "t": "면역이란? 한의학에서 면역을 돕는 것은 오장육부의 균형 회복",
      "u": "https://www.youtube.com/watch?v=Z8IGNW-X-fQ",
      "d": "9:33"
     }
    ]
   }
  ]
 },
 {
  "id": "t1",
  "no": 1,
  "title": "본초",
  "sub": "기운·성미·단미·본초의 역사",
  "desc": "효능 목록이 아니라 기운·성미·처방 속 역할로 읽는 트랙.",
  "steps": [
   {
    "id": "b1",
    "title": "Step 1 · 공부 관점 바꾸기",
    "memo": "본초를 효능 목록으로 외우면 금방 잊습니다. 증례 → 처방 → 약재 순으로 되짚는 습관을 먼저 들입니다.",
    "vids": 2,
    "links": [
     {
      "t": "방제학을 위한 기본 본초학, 이렇게 공부하세요",
      "u": "https://www.youtube.com/watch?v=shfteQ-6Bn0",
      "d": "23:43"
     },
     {
      "t": "본초 공부는 처방과 증례를 통해서",
      "u": "https://www.youtube.com/watch?v=53izcmj2wAw",
      "d": "10:07"
     },
     {
      "t": "방제학이란?",
      "u": "https://drchoi2019.github.io/study/what_formula_k.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "본초 정보 검색",
      "u": "https://drchoi2019.github.io/study/herb_index.html?lang=ko",
      "d": "표"
     },
     {
      "t": "본초 효능 퀴즈",
      "u": "https://drchoi2019.github.io/study/single_herb_quiz.html?lang=ko",
      "d": "퀴즈"
     },
     {
      "t": "흔히 잘못 이해되는 고대 한자 용어",
      "u": "https://drchoi2019.github.io/study/history_wrong_chinese.html?lang=ko",
      "d": "노트"
     }
    ]
   },
   {
    "id": "b2",
    "title": "Step 2 · 기운과 성미 이해",
    "memo": "한열만 보지 말고 승강조습취산 여섯 기운으로 약을 배치합니다. 같은 열을 내리는 약도 어디로 보내는지가 다릅니다.",
    "vids": 4,
    "links": [
     {
      "t": "기운으로 이해하는 한약 (1) - 한약은 한열만 중요한 것이 아니라, 기운이 중요, 승강조습취산",
      "u": "https://www.youtube.com/watch?v=OspA0ITYv7Q",
      "d": "26:57"
     },
     {
      "t": "기운으로 이해하는 한약과 처방 (2)",
      "u": "https://www.youtube.com/watch?v=p18-cYFGIKs",
      "d": "25:34"
     },
     {
      "t": "[엉터리 한의학] 기미론, 부자가 열을 내리는 약이라고?",
      "u": "https://www.youtube.com/watch?v=W87dqwQ5jG8",
      "d": "20:05"
     },
     {
      "t": "[엉터리 한의학] 이론에 사실을 끼워맞추는 나쁜 놈들, 왜 죽여의 귀경에 담이 들어갔나?",
      "u": "https://www.youtube.com/watch?v=A3VADiP4fhc",
      "d": "17:35"
     },
     {
      "t": "방풍 — 해표 그 이상의 의미",
      "u": "https://drchoi2019.github.io/study/fangfeng_k.html?lang=ko",
      "d": "표"
     },
     {
      "t": "오행, 오해된 번역과 철학",
      "u": "https://drchoi2019.github.io/study/term_wuxing.html?lang=ko",
      "d": "노트"
     }
    ]
   },
   {
    "id": "b3",
    "title": "Step 3 · 핵심 단미 20선 & 대약 13쌍",
    "memo": "단미 20개의 성질과 다용 조합 13쌍을 먼저 외웁니다. 30처방·100처방 해설의 뼈대가 되는 목록입니다.",
    "vids": 1,
    "links": [
     {
      "t": "처방 공부 시작시 먼저 꼭 외워야할 한약과 대약",
      "u": "https://www.youtube.com/watch?v=VhsU-9D9VUg",
      "d": "10:37"
     },
     {
      "t": "Interactive TCM — 방제수업 시작 필수 지식 (단미·조합 표)",
      "u": "https://drchoi2019.github.io/study/pre_formula.html?lang=ko",
      "d": "표"
     }
    ],
    "note": "b3"
   },
   {
    "id": "b4",
    "title": "Step 4 · 방제 속 약재 역할 변화",
    "memo": "같은 약이 처방마다 다른 일을 합니다. 계지의 3작용(해표·온리·활혈)이 가장 좋은 예입니다.",
    "vids": 1,
    "links": [
     {
      "t": "한가지 약의 다른 역할을 방제 속에서 이해하기",
      "u": "https://www.youtube.com/watch?v=IUUrCdDKJRg",
      "d": "10:41"
     },
     {
      "t": "방제 속 계지의 역할 — 계지 3작용",
      "u": "https://drchoi2019.github.io/study/guizhi_3_action.html?lang=ko",
      "d": "노트"
     }
    ],
    "note": "b4"
   },
   {
    "id": "b5",
    "title": "Step 5 · 본초의 역사 · 단미 — 방아잎·깻잎·시나몬",
    "memo": "본초와 한약이 어떻게 생겨났는지(한의학의 역사)로 배경을 잡고, 집에서 흔히 쓰는 단미 세 가지를 봅니다 — 방아잎(감기), 깻잎(배탈), 시나몬(계피와 시나몬의 차이·좋은 시나몬 고르는 법). 원래 제목이던 '실전 복습 · 교재 보완'은 영상 내용과 맞지 않아 바꿨습니다. 당뇨·혈당에 초점을 둔 계피·육계·뽕잎·꾸지뽕 4편은 트랙 3 c6b(대사·당뇨)로 옮겼습니다.",
    "vids": 3,
    "links": [
     {
      "t": "본초와 한약의 탄생, 한의학의 역사",
      "u": "https://www.youtube.com/watch?v=1CvMCw9RLz0",
      "d": "21:29"
     },
     {
      "t": "감기와 배탈을 치료하는 방아잎과 깻잎",
      "u": "https://www.youtube.com/watch?v=8p2IgbI0xzI",
      "d": "6:18"
     },
     {
      "t": "계피 시나몬 차이, 좋은 시나몬 고르는 법, 진짜 시나몬",
      "u": "https://www.youtube.com/watch?v=6cCONYIQ8ac",
      "d": "4:50"
     },
     {
      "t": "Interactive TCM 한의학 공부 (본초 퀴즈·검색)",
      "u": "https://drchoi2019.github.io/study/index.html?lang=ko",
      "d": "퀴즈"
     }
    ]
   }
  ]
 },
 {
  "id": "t2",
  "no": 2,
  "title": "방제",
  "sub": "총론·엄마 처방·변방·계통·보약·사상",
  "desc": "방제 총론 → 엄마 처방 8개 → 가감·변방 → 계통별(해표·청열·화해·사하·이뇨·온화수습) → 보약 → 사상체질.",
  "steps": [
   {
    "id": "m1",
    "title": "Step 1 · 방제학 총론(뼈대)",
    "memo": "\"방제학이란?\"(43분)부터 시작하도록 바로잡았습니다(기존에는 화해소양 28분 고급 이론이 총론 첫 강의였고, 그 강의는 m5로 옮겼습니다). 상한론 입문과 용량·구성 원리를 함께 두고, 맨 끝에 2단계 본초·이론 보충의 핀인(병음) 강의를 붙였습니다 — 중국 문헌·논문에서 처방명을 만났을 때 읽는 도구입니다.",
    "vids": 9,
    "links": [
     {
      "t": "방제학이란? 한약 구성의 기초, 이걸 알아야 처방을 할수 있습니다",
      "u": "https://www.youtube.com/watch?v=uwWohU03Mxk",
      "d": "43:55"
     },
     {
      "t": "상한론 공부 시작하기",
      "u": "https://www.youtube.com/watch?v=NA3bAmol5yc",
      "d": "9:05"
     },
     {
      "t": "처방 10개만으로 시작해보자",
      "u": "https://www.youtube.com/watch?v=xqo1HpXDnJo",
      "d": "22:25"
     },
     {
      "t": "한약 처방시 꼭 알아야할 기본 원칙, '이법방약'",
      "u": "https://www.youtube.com/watch?v=hHLGC2hkU8k",
      "d": "16:11"
     },
     {
      "t": "[엉터리한의학] 군신좌사(1) 억지 설명 그만 해야.역사적 근거도 없는 학설을 절대화하는 한의학의 악습, 산마중창, 군신좌사, 엉터리 이론들은 놓고 미래를 보아야 한다",
      "u": "https://www.youtube.com/watch?v=TQB_T4JHsVk",
      "d": "13:27"
     },
     {
      "t": "[엉터리 한의학] 군신좌사(2) - 한약 방제의 구성 이해하기",
      "u": "https://www.youtube.com/watch?v=4cZWeYS6GUE",
      "d": "13:19"
     },
     {
      "t": "[엉터리 한의학] 한약의 용량 결정, 한약 구성 이해하기",
      "u": "https://www.youtube.com/watch?v=W4npBg08C8M",
      "d": "13:33"
     },
     {
      "t": "한약 처방 꼭 원방대로 써야하나요? 원방만을 고집해서도 원방을 무시해서도 안됩니다.",
      "u": "https://www.youtube.com/watch?v=hHCDtHmjMok",
      "d": "9:49"
     },
     {
      "t": "한약처방 핀인(병음) 이름 이해하기",
      "u": "https://www.youtube.com/watch?v=znJARP1cf04",
      "d": "30:00"
     },
     {
      "t": "기본 처방",
      "u": "https://drchoi2019.github.io/study/formula_basic.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "처방 이름 뜯어보기",
      "u": "https://drchoi2019.github.io/study/hack_names.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "처방 이름 퀴즈",
      "u": "https://drchoi2019.github.io/study/formula_name_quiz.html?lang=ko",
      "d": "퀴즈"
     },
     {
      "t": "육경전변",
      "u": "https://drchoi2019.github.io/study/history_6_stages.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "방제학이란?",
      "u": "https://drchoi2019.github.io/study/what_formula_k.html?lang=ko",
      "d": "노트"
     }
    ]
   },
   {
    "id": "m2",
    "title": "Step 2 · 엄마 처방 8개 잡기",
    "memo": "계지탕·사군자탕·사물탕·이진탕·평위산·육미지황환·황련해독탕·사역산의 구성과 표지증을 입으로 설명할 수 있게 만드는 것이 1차 목표입니다. 구성 원리(계지탕·소건중탕)와 사물탕·보기제 강의를 앞에 세웠습니다.",
    "vids": 7,
    "links": [
     {
      "t": "기본 처방, 방제학 기초 재밌게 공부 하기",
      "u": "https://www.youtube.com/watch?v=RJST59A3xys",
      "d": "8:15"
     },
     {
      "t": "한약 처방 구성의 기본 원리를 담고 있는 계지탕, 소건중탕, 계지가작약탕",
      "u": "https://www.youtube.com/watch?v=EBEMPaCP3EA",
      "d": "6:45"
     },
     {
      "t": "레고 한약처방, 사물탕 - 기본처방 이해하기",
      "u": "https://www.youtube.com/watch?v=rIcN_63lImE",
      "d": "12:52"
     },
     {
      "t": "[필수처방] 사물탕과 파생 처방들",
      "u": "https://www.youtube.com/watch?v=zaZFJ1ABpsU",
      "d": "16:36"
     },
     {
      "t": "[레고 방제학, 보기제] 사군자탕등 기를 보하는 처방들",
      "u": "https://www.youtube.com/watch?v=ddcpqLFA4Kk",
      "d": "22:00"
     },
     {
      "t": "기본 레고 처방 공부-사군자탕,진무탕, 당귀작약산, 보중익기탕,이공산, 이중환, 사물탕, 삼백탕, 육군자탕, 향사육군자탕",
      "u": "https://www.youtube.com/watch?v=zW7ikZHt5zQ",
      "d": "14:39"
     },
     {
      "t": "몸에 좋은 보약! 사군자탕, 이중탕, 보중익기탕, 육군자탕, 이공산 등 보양을 위한 한약, 보약 방제 정리 보약 자세히 알고 드시면 더욱 좋습니다. 최형석",
      "u": "https://www.youtube.com/watch?v=QrjZlqxfgRc",
      "d": "7:18"
     },
     {
      "t": "사군자탕(Si Jun Zi Tang)",
      "u": "https://drchoi2019.github.io/study/4gentle.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "사물탕(Si Wu Tang)",
      "u": "https://drchoi2019.github.io/study/4wutang.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "사군자탕 변방",
      "u": "https://drchoi2019.github.io/study/fourgentle_v_k.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "이진탕",
      "u": "https://drchoi2019.github.io/study/erchentang_v_k.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "평위산 변방",
      "u": "https://drchoi2019.github.io/study/pws_var.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "기본 처방",
      "u": "https://drchoi2019.github.io/study/formula_basic.html?lang=ko",
      "d": "노트"
     }
    ],
    "note": "m2"
   },
   {
    "id": "m3",
    "title": "Step 3 · 가감과 변방(레고 조립)",
    "memo": "변방은 레고 조립입니다. 어느 약을 빼고 더했는지, 그 이유가 표지증 변화와 맞는지 확인합니다. 평위산 계열은 변방 계보(12:12)와 처방 설명(9:10)이 겹치므로 나란히 두고 복습용으로 씁니다. 맨 끝 38분짜리 종합 정리(반하백출천마탕·향사평위산·오적산·곽향정기산·육군자탕)는 2단계 임상 보충에서 온 복습 강의입니다.",
    "vids": 8,
    "links": [
     {
      "t": "방제의 가감과 분석: 사역산에서 지실이 왜 빠졌나?",
      "u": "https://www.youtube.com/watch?v=XS8VI4HCixE",
      "d": "17:11"
     },
     {
      "t": "[레고 방제해설] 계지탕 변방들, 계지가계탕, 건중탕류, 계지가작약탕",
      "u": "https://www.youtube.com/watch?v=GAKoiKzf6A0",
      "d": "7:15"
     },
     {
      "t": "사역산 변방",
      "u": "https://www.youtube.com/watch?v=lnm-RZ1X7CA",
      "d": "18:14"
     },
     {
      "t": "기허의 대표 처방, 사군자탕의 변방 10가지",
      "u": "https://www.youtube.com/watch?v=g4HJa6a7230",
      "d": "7:09"
     },
     {
      "t": "[레고한약처방] 만병의 원인, 담을 치료하는 '이진탕' 변방들",
      "u": "https://www.youtube.com/watch?v=ygLKwwMFo7Y",
      "d": "34:27"
     },
     {
      "t": "[레고한약처방] 평위산에서 시작하는 처방들, 곽향정기산, 불환금정기산, 쌍금탕",
      "u": "https://www.youtube.com/watch?v=hrNsB8Mua6U",
      "d": "12:12"
     },
     {
      "t": "곽향정기산, 불환금정기산, 향소산 처방 설명",
      "u": "https://www.youtube.com/watch?v=WhtuCOjpkfY",
      "d": "9:10"
     },
     {
      "t": "[한의학강의:이진탕, 평위산류] 반하백출천마탕,향사평위산,오적산,곽향정기산,육군자탕",
      "u": "https://www.youtube.com/watch?v=ZjS0mkokFdA",
      "d": "38:00"
     },
     {
      "t": "필수 방제 가감",
      "u": "https://drchoi2019.github.io/study/formula_modifications.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "사역산 변방",
      "u": "https://drchoi2019.github.io/study/sinisan_var.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "계지탕 변방",
      "u": "https://drchoi2019.github.io/study/guizhi_v_k.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "기본방에서 갈라진 처방",
      "u": "https://drchoi2019.github.io/study/formula_var.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "사군자탕 변방",
      "u": "https://drchoi2019.github.io/study/fourgentle_v_k.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "이진탕",
      "u": "https://drchoi2019.github.io/study/erchentang_v_k.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "평위산 변방",
      "u": "https://drchoi2019.github.io/study/pws_var.html?lang=ko",
      "d": "노트"
     }
    ]
   },
   {
    "id": "m4",
    "title": "Step 4 · 해표·청열 계통",
    "memo": "해표제는 표의 막힘을 푸는 처방군, 청열제는 열의 자리(기분·혈분·장부)를 따라 갑니다. 갈근황련황금탕(표열+열리)과 가감위유탕(음을 보하는 해표)을 더했습니다.",
    "vids": 7,
    "links": [
     {
      "t": "[레고 방제학] 해표제 정리",
      "u": "https://www.youtube.com/watch?v=Apk9bSg8QmA",
      "d": "28:09"
     },
     {
      "t": "계지, 마황류 이해하기, 갈근탕, 소청룡탕, 대청룡탕, 마행감석탕",
      "u": "https://www.youtube.com/watch?v=5F7aNUyuidA",
      "d": "5:49"
     },
     {
      "t": "처방해설 - 가감위유탕, 음을 보하는 해표제 처방",
      "u": "https://www.youtube.com/watch?v=x0pBiSB5Gz4",
      "d": "8:14"
     },
     {
      "t": "방제해설 청열제(1) 백호탕, 도적산, 용담사간탕, 사백산, 사황산 방해",
      "u": "https://www.youtube.com/watch?v=RD-swN8F9rw",
      "d": "14:15"
     },
     {
      "t": "방제해설 청열제(2) 황연해독탕, 온청음, 청안탕, 청상방풍탕, 온병 청온배독음 등등",
      "u": "https://www.youtube.com/watch?v=rSkvx_0N-pE",
      "d": "10:11"
     },
     {
      "t": "방제해설 청열제(3) 황연과 석고의 활용, 청열의 중요 약재들",
      "u": "https://www.youtube.com/watch?v=WmZ98drQ-dw",
      "d": "5:20"
     },
     {
      "t": "갈근황련황금탕",
      "u": "https://www.youtube.com/watch?v=Ul8TIsKFmTs",
      "d": "25:00"
     },
     {
      "t": "계지탕",
      "u": "https://drchoi2019.github.io/study/guizhitang.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "방풍 — 해표 그 이상의 의미",
      "u": "https://drchoi2019.github.io/study/fangfeng_k.html?lang=ko",
      "d": "표"
     }
    ]
   },
   {
    "id": "m5",
    "title": "Step 5 · 화해 계통",
    "memo": "소시호탕·반하사심탕·대시호탕이 해표·청열 스텝에 섞여 있던 것을 화해 스텝으로 모았습니다. 화해소양 개념 강의도 총론에서 이리로 옮겼습니다.",
    "vids": 4,
    "links": [
     {
      "t": "한약, 침으로 열을 내릴 수 있나? 어려운 '화해소양'의 개념",
      "u": "https://www.youtube.com/watch?v=iWqUGDokPLI",
      "d": "28:39"
     },
     {
      "t": "한의학강의(방제)- 소시호탕과 반하사심탕",
      "u": "https://www.youtube.com/watch?v=IN332qq3fvo",
      "d": "8:45"
     },
     {
      "t": "반하사심탕을 이해하면 관련 처방이 줄줄이",
      "u": "https://www.youtube.com/watch?v=G7_AKbz-clY",
      "d": "7:34"
     },
     {
      "t": "대시호탕",
      "u": "https://www.youtube.com/watch?v=JPW4JuKCi8M",
      "d": "17:22"
     },
     {
      "t": "화해(和解) 개념",
      "u": "https://drchoi2019.github.io/study/harmonize.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "시호 계열 처방",
      "u": "https://drchoi2019.github.io/study/chaihu_formula.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "대시호탕",
      "u": "https://drchoi2019.github.io/study/dachaihu.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "소시호탕 사건(안전성)",
      "u": "https://drchoi2019.github.io/study/xiaochaihu.html?lang=ko",
      "d": "노트"
     }
    ]
   },
   {
    "id": "m6",
    "title": "Step 6 · 사하·이뇨 계통",
    "memo": "체액을 빼는 방향으로 갈립니다 — 대변(사하)과 소변(이뇨). 사하(승기탕)를 먼저 두고, 변비 처방 총정리(승기탕류·마자인환·윤장환·제천전·육마탕, 2단계 임상 보충)를 거쳐 이뇨로 넘어갑니다.",
    "vids": 3,
    "links": [
     {
      "t": "[레고 한약 처방] 사하제 승기탕 총정리",
      "u": "https://www.youtube.com/watch?v=jPMoSgFP3Hg",
      "d": "11:35"
     },
     {
      "t": "변비 해결 - 승기탕류, 마자인환, 윤장환, 제천전, 육마탕",
      "u": "https://www.youtube.com/watch?v=OWn-5ZVj7SY",
      "d": "12:04"
     },
     {
      "t": "레고한약처방 이뇨처방 정리-오령산,팔정산,저령산,인진호탕,위령탕",
      "u": "https://www.youtube.com/watch?v=pksvDQGQITg",
      "d": "14:12"
     },
     {
      "t": "오령산",
      "u": "https://drchoi2019.github.io/study/5ling.html?lang=ko",
      "d": "노트"
     }
    ]
   },
   {
    "id": "m7",
    "title": "Step 7 · 온화수습·기울·간울",
    "memo": "몸이 차고 붓는 처방(온화수습), 막힌 기를 뚫는 처방(기울), 간울 처방 계보(난간전·양부환·용담사간탕·일관전)를 묶었습니다. 몸이 차고 붓는 증상 처방(13분)은 원래 c6에 있던 것을 온화수습 본류로 옮겼고, 교태환(머리는 차갑고 다리는 따뜻하게)은 2단계 임상 보충에서 왔습니다.",
    "vids": 6,
    "links": [
     {
      "t": "[레고한약처방] 온화수습 처방, 진무탕, 방기황기탕, 영계출감탕",
      "u": "https://www.youtube.com/watch?v=qPIb4lete_Y",
      "d": "6:10"
     },
     {
      "t": "몸이 차고 붓는 증상에 사용하는 한약 처방들, 온화수습",
      "u": "https://www.youtube.com/watch?v=j1026lQCBH8",
      "d": "13:41"
     },
     {
      "t": "한의학강의-머리는 차갑고, 다리는 따뜻하게 - 교태환, 황연, 베르베린, 육계",
      "u": "https://www.youtube.com/watch?v=l6OHv9OpUtQ",
      "d": "4:41"
     },
     {
      "t": "막힌 '기'를 뚫어주는 처방들, 월국환, 육울탕, 월국보화환",
      "u": "https://www.youtube.com/watch?v=OGhj3YmHJv0",
      "d": "4:14"
     },
     {
      "t": "레고한약처방 - 간(1) 간울, 한체간맥, 난간전, 양부환, 천태오약산",
      "u": "https://www.youtube.com/watch?v=A3lVes0lc_4",
      "d": "10:44"
     },
     {
      "t": "레고한약처방 - 간(2) 용담사간탕, 천태오약산, 일관전",
      "u": "https://www.youtube.com/watch?v=i91CoYwBamE",
      "d": "3:49"
     }
    ],
    "cards": [
     {
      "n": "부종·한증 — 온화수습",
      "d": "몸이 차고 붓는 증상의 처방들.",
      "u": "https://www.youtube.com/watch?v=j1026lQCBH8",
      "v": "13:41"
     }
    ]
   },
   {
    "id": "m8",
    "title": "Step 8 · 보약의 원리 — 언제·무엇이 보약인가",
    "memo": "보약은 \"무엇이 모자란가\"보다 \"지금 먹여도 되는가\"를 먼저 봅니다. 보약(1) 정의 → '보약은 없다'는 반론 → 보약(2)(3)(4) 허준·이제마·동의보감 허로편·노권상 → 보약(5) 오장허증 변증 → 기허 대표 처방 옥병풍산 순으로, 2단계 보약 심화의 보약(2)(3)(4)를 원래 번호 자리에 끼워 넣어 한 줄기로 만들었습니다. 원래 보약 스텝 9편 + 2단계 6편 = 15편이라 두 스텝(m8·m8b)으로 나눴습니다.",
    "vids": 7,
    "links": [
     {
      "t": "보약(1) - 언제 먹어야 하나?, 보약이란 무엇인가? 보약의 진정한 의미와 효과를 되돌아 봅니다.",
      "u": "https://www.youtube.com/watch?v=Wtd96Zhv2Q8",
      "d": "20:00"
     },
     {
      "t": "원래 한의학에 보약은 없다?",
      "u": "https://www.youtube.com/watch?v=N2M4df_wiSs",
      "d": "6:59"
     },
     {
      "t": "보약(2) - 허준, 이제마 선생님의 보약 처방",
      "u": "https://www.youtube.com/watch?v=CTnBoywwRuc",
      "d": "20:00"
     },
     {
      "t": "보약(3) - 동의보감과 보약, 허로편",
      "u": "https://www.youtube.com/watch?v=HErLK8pwDlY",
      "d": "18:00"
     },
     {
      "t": "보약(4) - 동의보감과 보약, 노권상과 식상",
      "u": "https://www.youtube.com/watch?v=QYexQeNl_fw",
      "d": "20:00"
     },
     {
      "t": "보약(5) - 오장허증의 변증",
      "u": "https://www.youtube.com/watch?v=A2v-vYkORy8",
      "d": "23:00"
     },
     {
      "t": "기허, 면역력 증진 보약 옥병풍산 뜯어보기",
      "u": "https://www.youtube.com/watch?v=6LtFy3FY5sU",
      "d": "23:01"
     }
    ]
   },
   {
    "id": "m8b",
    "title": "Step 9 · 주요 보약 처방 — 공진단·경옥고·육미지황탕",
    "memo": "보약(6) 성기능·경옥고 → 보약(7) 주요 보약 처방 → 공진단·경옥고·쌍화탕 상세 → 육미지황탕 모든 것 → 육미지황환 변방 → 보약(8) 찬 체질 → 보약(9) 부인·월경 → 보약(10) 부신피로. 보약(6)(9)(10)은 2단계 보약 심화에서 넘어와 번호 순서대로 자리를 잡았습니다.",
    "vids": 8,
    "links": [
     {
      "t": "보약(6) - 성기능(sex)과 정력, 보약(경옥고)의 관계, 보정(정액), 자위에 대한 동서양 의학사적 고찰",
      "u": "https://www.youtube.com/watch?v=WGP6a2LHxzU",
      "d": "32:00"
     },
     {
      "t": "보약(7) - 주요 보약 처방, 공진단, 경옥고, 소건중탕, 쌍화탕, 생화탕",
      "u": "https://www.youtube.com/watch?v=Gvn65d59e_A",
      "d": "28:48"
     },
     {
      "t": "보약 ! 현대인에게 꼭 필요한 보약, 공진단 경옥고 쌍화탕, 자세히 알기",
      "u": "https://www.youtube.com/watch?v=HzCJ9MDCLxo",
      "d": "13:53"
     },
     {
      "t": "(자막)한의원 1위 처방, 육미지황탕의 모든 것 - 보약, 지백지황탕, 맥미지황탕, 명목지황탕, 기국지황탕, 신기환, 금궤신기환,도기환",
      "u": "https://www.youtube.com/watch?v=B9RIuM-fLdw",
      "d": "30:35"
     },
     {
      "t": "[레고한약처방] 육미지황환과 변방들",
      "u": "https://www.youtube.com/watch?v=hgp3WJHmrm0",
      "d": "23:54"
     },
     {
      "t": "보약(8)-찬 체질, 몸이 찬사람들을 위한 한약 처방, 한의학강의",
      "u": "https://www.youtube.com/watch?v=RmcPIf2iEM0",
      "d": "17:18"
     },
     {
      "t": "보약(9)-부인, 월경 관련 한약과 침구처방, 한의학강의",
      "u": "https://www.youtube.com/watch?v=_SO4-sBym3o",
      "d": "8:59"
     },
     {
      "t": "보약(10) - 부신피로증후군, 만성피로",
      "u": "https://www.youtube.com/watch?v=7Sczw6AFn4E",
      "d": "14:07"
     },
     {
      "t": "육미지황환 변방",
      "u": "https://drchoi2019.github.io/study/lwdh_variations.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "좌귀음·우귀음 비교",
      "u": "https://drchoi2019.github.io/study/formula_left_right.html?lang=ko",
      "d": "표"
     },
     {
      "t": "귀비탕(Gui Pi Tang)",
      "u": "https://drchoi2019.github.io/study/m_tcm.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "처방 사용 순위 통계",
      "u": "https://drchoi2019.github.io/study/formula_stats.html?lang=ko",
      "d": "표"
     }
    ]
   },
   {
    "id": "m9",
    "title": "Step 10 · 사상체질 5편",
    "memo": "사상체질은 병증 분류가 아니라 \"이 사람에게 맞는 방향\"의 문제입니다. 태음·소음·소양인의 대표 처방을 봅니다.",
    "vids": 5,
    "links": [
     {
      "t": "사상 체질 처방 공부 준비",
      "u": "https://www.youtube.com/watch?v=IorX92muLW0",
      "d": "5:10"
     },
     {
      "t": "사상체질 주요처방, 소음인 관중탕, 소양인 양격산화탕",
      "u": "https://www.youtube.com/watch?v=86ucgFwcYUk",
      "d": "10:20"
     },
     {
      "t": "사상체질 주요처방(2), 태음인 청폐사간탕, 청심연자탕",
      "u": "https://www.youtube.com/watch?v=oftBXzBFCHk",
      "d": "8:20"
     },
     {
      "t": "사상체질 주요처방(3) 태음조위탕 향사양위탕",
      "u": "https://www.youtube.com/watch?v=i8q-U1U02uQ",
      "d": "6:29"
     },
     {
      "t": "소음인인데 육미를 먹어도 되나요?",
      "u": "https://www.youtube.com/watch?v=9EgeUQC0XNw",
      "d": "13:12"
     }
    ]
   }
  ]
 },
 {
  "id": "t3",
  "no": 3,
  "title": "질환·증상별",
  "sub": "감기·기침·소화기·통증·부인·마음·당뇨·피부·두통·소아",
  "desc": "증상에서 처방으로. 각 스텝 첫 강의를 진료 플로우·변증 정리로 세워 \"틀 → 처방 → 사례\" 순으로 봅니다.",
  "steps": [
   {
    "id": "c0",
    "title": "들어가며 · 진료의 기본 — 양진한치",
    "memo": "양방으로 진단하고 한방으로 치료한다는 원칙을 트랙의 문으로 둡니다. 진단은 양방 검사로 확인하고, 처방은 한방 변증으로 고르는 순서를 잡고 들어갑니다.",
    "vids": 1,
    "links": [
     {
      "t": "양방으로 진단하고, 한방으로 치료한다, 양진한치, 폐의존약",
      "u": "https://www.youtube.com/watch?v=SDi8F3LcxR4",
      "d": "9:41"
     }
    ]
   },
   {
    "id": "c1",
    "title": "Step 1 · A · 감기 — 풍한·풍열",
    "memo": "감기 치료 플로우로 시작해 풍한(계지탕·마황탕·갈근탕·소청룡탕)과 풍열(은교산·상국음), 목감기 온병처방, 몸살형 패독산으로 갈라 봅니다. 은교산·형방패독산·쌍황련은 OTC 스텝과 중복이던 3편이라 여기 1회만 수록했습니다. 맨 끝 '소화기가 약한 사람들의 감기약'(향소산·불환금정기산·곽향정기산·도씨평위산)은 2단계 임상 보충에서 와서 m3(가감·변방)와 짝을 이룹니다.",
    "vids": 8,
    "links": [
     {
      "t": "감기 한약 치료 플로우",
      "u": "https://www.youtube.com/watch?v=ldAOrMGZeO0",
      "d": "12:20"
     },
     {
      "t": "감기 한약-계지탕, 마황탕, 갈근탕, 소청룡탕 -풍한",
      "u": "https://www.youtube.com/watch?v=gM18o6pNcfQ",
      "d": "4:00"
     },
     {
      "t": "[은교산, 상국음] 풍열을 치료하는감기약",
      "u": "https://www.youtube.com/watch?v=BXaGKcALHZs",
      "d": "5:43"
     },
     {
      "t": "[패독산] 몸살로 인한 통증, 인후통에 좋은 감기약 - 형방패독산, 인삼패독산",
      "u": "https://www.youtube.com/watch?v=NojfBLmu__M",
      "d": "8:05"
     },
     {
      "t": "[쌍황련] 코로나바이러스에 효과적이라는 중국 감기약",
      "u": "https://www.youtube.com/watch?v=1gkgeZVsftQ",
      "d": "6:38"
     },
     {
      "t": "건조하고 칼칼한 목감기와 기침을 위한 온병처방, 상행탕과 행소산",
      "u": "https://www.youtube.com/watch?v=rQEymHDjYvk",
      "d": "7:17"
     },
     {
      "t": "눈과 머리를 맑게하는 감기약, 상국음",
      "u": "https://www.youtube.com/watch?v=SOyNRb4MZjw",
      "d": "10:15"
     },
     {
      "t": "소화기가 약한 사람들의 감기약 - 향소산, 불환금정기산, 곽향정기산, 도씨평위산",
      "u": "https://www.youtube.com/watch?v=ZuMMxhpOTWQ",
      "d": "9:09"
     },
     {
      "t": "방풍 — 해표 그 이상의 의미",
      "u": "https://drchoi2019.github.io/study/fangfeng_k.html?lang=ko",
      "d": "표"
     },
     {
      "t": "계지탕",
      "u": "https://drchoi2019.github.io/study/guizhitang.html?lang=ko",
      "d": "노트"
     }
    ],
    "cards": [
     {
      "n": "계지탕 · 갈근탕 · 소청룡탕",
      "d": "땀이 나면 계지탕, 목덜미가 굳고 땀이 없으면 갈근탕, 맑은 콧물·기침이면 소청룡탕.",
      "u": "https://www.youtube.com/watch?v=gM18o6pNcfQ",
      "v": "4:00"
     },
     {
      "n": "은교산 · 상국음",
      "d": "풍열 감기 — 인후통·눈 충혈.",
      "u": "https://www.youtube.com/watch?v=BXaGKcALHZs",
      "v": "5:43"
     },
     {
      "n": "형방패독산 · 인삼패독산",
      "d": "몸살·인후통이 앞서는 감기.",
      "u": "https://www.youtube.com/watch?v=NojfBLmu__M",
      "v": "8:05"
     },
     {
      "n": "쌍황련",
      "d": "중국 감기약 — 열독·인후통 쪽. 국내 허가·복용은 따로 확인.",
      "u": "https://www.youtube.com/watch?v=1gkgeZVsftQ",
      "v": "6:38"
     },
     {
      "n": "은교산 · 상국음",
      "d": "풍열 감기 OTC.",
      "u": "https://www.youtube.com/watch?v=BXaGKcALHZs",
      "v": "5:43"
     },
     {
      "n": "형방패독산 · 인삼패독산",
      "d": "몸살·인후통 OTC.",
      "u": "https://www.youtube.com/watch?v=NojfBLmu__M",
      "v": "8:05"
     },
     {
      "n": "쌍황련",
      "d": "중국 감기약 — 국내 허가 확인 필요.",
      "u": "https://www.youtube.com/watch?v=1gkgeZVsftQ",
      "v": "6:38"
     }
    ]
   },
   {
    "id": "c2",
    "title": "Step 2 · B · 기침·가래 — 마른기침·담",
    "memo": "기침 플로우로 시작해 마른기침(맥문동탕·청조구폐탕), 기침·천식 처방 묶음, 만성기침(시박탕), 담의 기본 이진탕으로 내려갑니다. 맨 끝 11분짜리 감별 강의(만성기침·손저림·가슴 두근거림의 원인)는 2단계 임상 보충에서 왔고, 손저림·두근거림은 c6·o4와 이어서 봅니다.",
    "vids": 8,
    "links": [
     {
      "t": "기침 한약 치료 플로우",
      "u": "https://www.youtube.com/watch?v=8R5Tg3aSCfQ",
      "d": "3:49"
     },
     {
      "t": "기침 치료 명방 '맥문동탕'",
      "u": "https://www.youtube.com/watch?v=9Is1THwQZIY",
      "d": "15:46"
     },
     {
      "t": "마른 기침과 뱉기 힘든 가래, 맥문동탕과 청조구폐탕, 치조제 한약",
      "u": "https://www.youtube.com/watch?v=xM7Q6HO8MEw",
      "d": "7:05"
     },
     {
      "t": "기침 가래 한약처방, 이진탕과 그 변방들, 청기화담전, 패모과루산, 삼소음 등등, 이진탕 강의부터 보세요.",
      "u": "https://www.youtube.com/watch?v=eDmDGk74WOA",
      "d": "11:21"
     },
     {
      "t": "몸에 좋은 보약! [이진탕] 기침, 오심, 어지러움등 모든 담을 치료하는 기본 처방 최형석",
      "u": "https://www.youtube.com/watch?v=rQoQKeq7hz8",
      "d": "7:08"
     },
     {
      "t": "한의학강의(기침, 천식 한약)- 패모과루산,청기화담전,맥문동탕,청상보하환,소청룡탕",
      "u": "https://www.youtube.com/watch?v=Kv4o1-sQBF0",
      "d": "15:00"
     },
     {
      "t": "원인 모를 만성기침, 기관지 과민성에 좋은 시박탕(반하후박탕, 소시호탕)",
      "u": "https://www.youtube.com/watch?v=GYdlC2n7OVc",
      "d": "11:34"
     },
     {
      "t": "만성기침 원인, 손저림 원인, 가슴 두근거림의 원인들 - 콧물, 당뇨, 위산역류, 정신적 흥분등",
      "u": "https://www.youtube.com/watch?v=eu3KrPt68ro",
      "d": "11:28"
     },
     {
      "t": "이진탕",
      "u": "https://drchoi2019.github.io/study/erchentang_v_k.html?lang=ko",
      "d": "노트"
     }
    ],
    "cards": [
     {
      "n": "맥문동탕",
      "d": "마른기침, 뱉기 힘든 가래 — 폐위음허.",
      "u": "https://www.youtube.com/watch?v=9Is1THwQZIY",
      "v": "15:46"
     }
    ]
   },
   {
    "id": "c3",
    "title": "Step 3 · C · 소화기·습담·식체",
    "memo": "습체인지, 표한이 겹쳤는지, 실(변비·옆구리)이 있는지로 갈라집니다. 간비불화 처방과 스트레스성 속쓰림(일관전), 소화기 계통 정리를 더했습니다. 변비는 여기(구성 원리)와 b0-5(대변·복진 진단), m6(처방 총정리) 세 곳에서 각도를 달리해 다룹니다.",
    "vids": 8,
    "links": [
     {
      "t": "평위산과 곽향정기산, 습을 제거하는 처방",
      "u": "https://www.youtube.com/watch?v=Toy4TN9nMzo",
      "d": "12:00"
     },
     {
      "t": "만병의 원인 담을 치료하는 처방의 이해, 육군자탕과 반하백출천마탕의 비교",
      "u": "https://www.youtube.com/watch?v=h-VlAAQl9u8",
      "d": "9:32"
     },
     {
      "t": "만성 소화불량, 위염, 궤양등에 상용처방들 해설-평위산, 양위탕,육군자탕,보화환,소화기 보약",
      "u": "https://www.youtube.com/watch?v=ejCfBqR5Uhw",
      "d": "14:27"
     },
     {
      "t": "변비를 치료하는 여러가지 한약 처방, 승기탕, 윤장환, 제천전, 마자인환등의 방제 구성원리",
      "u": "https://www.youtube.com/watch?v=4cZWlA60rRA",
      "d": "8:35"
     },
     {
      "t": "스트레스로 인한 소화기 문제(간비불화) 한약 처방들 -소요산, 시호소간산, 통사요방, 사역산",
      "u": "https://www.youtube.com/watch?v=8SpvDA6Ct2M",
      "d": "8:28"
     },
     {
      "t": "소화기 문제에 고려해야할 간의 문제들, 간비불화 한약 처방 이해하기-소요산, 사역산, 시호소간산, 통사요방",
      "u": "https://www.youtube.com/watch?v=N2nL9dwmZ3Y",
      "d": "22:00"
     },
     {
      "t": "일관전 해설 - 스트레스성 속쓰림을 위한 잘 알려지지 않은 처방",
      "u": "https://www.youtube.com/watch?v=GO8LwX3PI38",
      "d": "13:24"
     },
     {
      "t": "위, 장, 소화기 계통 한약 처방 정리",
      "u": "https://www.youtube.com/watch?v=Ej8MgSNtVgk",
      "d": "8:20"
     },
     {
      "t": "이진탕 — 담의 개념",
      "u": "https://drchoi2019.github.io/study/erchentang_basic.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "평위산 변방",
      "u": "https://drchoi2019.github.io/study/pws_var.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "이진탕",
      "u": "https://drchoi2019.github.io/study/erchentang_v_k.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "사군자탕(Si Jun Zi Tang)",
      "u": "https://drchoi2019.github.io/study/4gentle.html?lang=ko",
      "d": "노트"
     }
    ],
    "cards": [
     {
      "n": "평위산 vs 곽향정기산",
      "d": "습체만이면 평위산, 찬 바람·설사가 겹치면 곽향정기산.",
      "u": "https://www.youtube.com/watch?v=Toy4TN9nMzo",
      "v": "12:00"
     },
     {
      "n": "이진탕 · 육군자탕",
      "d": "담의 기본이 이진탕, 기허가 겹치면 육군자탕.",
      "u": "https://www.youtube.com/watch?v=h-VlAAQl9u8",
      "v": "9:32"
     },
     {
      "n": "소화기 상용처방 지도",
      "d": "평위산·양위탕·육군자탕·보화환 한 번에 정리.",
      "u": "https://www.youtube.com/watch?v=ejCfBqR5Uhw",
      "v": "14:27"
     },
     {
      "n": "변비 — 승기탕·마자인환·윤장환",
      "d": "사하(승기탕)와 윤장·보중(마자인환·제천전)의 구분.",
      "u": "https://www.youtube.com/watch?v=4cZWlA60rRA",
      "v": "8:35"
     },
     {
      "n": "간비불화 — 소요산·사역산",
      "d": "스트레스성 소화기 문제는 간을 함께 봅니다.",
      "u": "https://www.youtube.com/watch?v=8SpvDA6Ct2M",
      "v": "8:28"
     }
    ]
   },
   {
    "id": "c4",
    "title": "Step 4 · D · 통증 진료의 틀 — 흐름·위험 신호·진단",
    "memo": "처방보다 먼저 \"이 손님은 병원으로 보내야 하나\"를 판단합니다. 통증 진료의 간단한 흐름 → 꼭 체크할 5가지(F.U.B.A.R) → 요통 진료 플로우 → 요통 Red flags → 통증 한방진단 정리 → 어혈 변증 순입니다. 2단계 임상 보충의 3편이 앞에 붙어, 기존 c4의 진단 부분이 한 스텝으로 떨어져 나왔습니다.",
    "vids": 6,
    "links": [
     {
      "t": "통증 진료의 간단한 흐름",
      "u": "https://www.youtube.com/watch?v=MLPYacuxglE",
      "d": "4:41"
     },
     {
      "t": "통증환자 볼 때 꼭 체크해야할 5가지 증후들, F.U.B.A.R",
      "u": "https://www.youtube.com/watch?v=T2bHC6Op5Ws",
      "d": "11:55"
     },
     {
      "t": "요통 환자 진료 플로우 - 통증환자 진료 길잡이",
      "u": "https://www.youtube.com/watch?v=xapWBWThTdU",
      "d": "9:08"
     },
     {
      "t": "요통 치료시 주의해야할 위험한 증후들(Red flags in low back pain patients)",
      "u": "https://www.youtube.com/watch?v=Q-axLb6Jg2U",
      "d": "19:00"
     },
     {
      "t": "통증 환자 한방진단 정리",
      "u": "https://www.youtube.com/watch?v=KhEha23D-XU",
      "d": "14:39"
     },
     {
      "t": "통증환자 한방진단 - 어혈 변증",
      "u": "https://www.youtube.com/watch?v=e985bJTjokg",
      "d": "7:32"
     }
    ]
   },
   {
    "id": "c4b",
    "title": "Step 5 · D2 · 통증·관절·어혈 처방 (한약만)",
    "memo": "아픈 자리·열감·부종·어혈로 처방을 고릅니다. 관절·요통(강활승습탕·견비탕·계작지모탕·오적산·독활기생탕·진통 처방) → 통증 처방 정리 → 어혈(계지복령환·축어탕·혈증) 순. 오적산은 (1)→(2) 가감법 순으로 바로잡았습니다. 침·주사가 아니라 한약 처방을 중심으로 골랐고, '혈증·출혈·어혈' 1편만 침구처방을 함께 다룹니다(2단계 임상 보충).",
    "vids": 13,
    "links": [
     {
      "t": "강활승습탕과 견비탕",
      "u": "https://www.youtube.com/watch?v=P5Id4Un9vIQ",
      "d": "14:15"
     },
     {
      "t": "류마티스성 관절염, 학슬풍 - 계작지모탕, 상한론 처방",
      "u": "https://www.youtube.com/watch?v=qGKV9K59Rn4",
      "d": "10:26"
     },
     {
      "t": "오적산(1) 보험처방 1위, 요통, 관절염에 최다 사용 한약",
      "u": "https://www.youtube.com/watch?v=ByYiOHWgsqg",
      "d": "10:09"
     },
     {
      "t": "오적산(2) 가감법, 보험처방 1위, 요통, 관절염에 최다 사용 한약",
      "u": "https://www.youtube.com/watch?v=ldHcN27Dp1E",
      "d": "14:10"
     },
     {
      "t": "요통, 견비통에 사용하는 독활기생탕 방해",
      "u": "https://www.youtube.com/watch?v=GnShwE_01VU",
      "d": "12:20"
     },
     {
      "t": "진통 효과 한약 처방, 급성통증, 레일라, 신바로, 작약감초탕",
      "u": "https://www.youtube.com/watch?v=zl2FExHkZpg",
      "d": "13:01"
     },
     {
      "t": "통증 환자 한약 처방 정리, 주요 처방과 변증을 임상을 중심으로 간단히 설명",
      "u": "https://www.youtube.com/watch?v=qtyzZt3oeEQ",
      "d": "10:27"
     },
     {
      "t": "어혈 상용처방 계지복령환 방해와 어혈의 진단",
      "u": "https://www.youtube.com/watch?v=7wv1M_jAP0o",
      "d": "14:32"
     },
     {
      "t": "계지복령환 상세 설명",
      "u": "https://www.youtube.com/watch?v=GB_uXJRF_ew",
      "d": "24:23"
     },
     {
      "t": "청나라 왕청임 선생님의 어혈 처방, 축어탕, 현호색",
      "u": "https://www.youtube.com/watch?v=TCJLXaYZ2o0",
      "d": "10:25"
     },
     {
      "t": "축어탕(1) - 어혈 처방 이해하기",
      "u": "https://www.youtube.com/watch?v=ROvpjN1kRos",
      "d": "2:14"
     },
     {
      "t": "축어탕(2) - 어혈 처방 이해하기",
      "u": "https://www.youtube.com/watch?v=Vctc7pKDqCw",
      "d": "7:37"
     },
     {
      "t": "한의학 강의-혈증, 출혈, 어혈 질환의 한약과 침구처방",
      "u": "https://www.youtube.com/watch?v=SUcVhI2HMKM",
      "d": "18:00"
     },
     {
      "t": "보간신·강근골 — 근골격",
      "u": "https://drchoi2019.github.io/study/muscle_bone.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "자감초탕",
      "u": "https://drchoi2019.github.io/study/zhigancaotang.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "근골격 통증 개요(영문)",
      "u": "https://drchoi2019.github.io/study/common_diseases.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "좌귀음·우귀음 비교",
      "u": "https://drchoi2019.github.io/study/formula_left_right.html?lang=ko",
      "d": "표"
     }
    ],
    "cards": [
     {
      "n": "강활승습탕 · 견비탕",
      "d": "어깨·상반신 습담 통증은 견비탕, 온몸이 무거운 습비는 강활승습탕.",
      "u": "https://www.youtube.com/watch?v=P5Id4Un9vIQ",
      "v": "14:15"
     },
     {
      "n": "계작지모탕",
      "d": "관절이 붓고 달아오르는 한열착잡.",
      "u": "https://www.youtube.com/watch?v=qGKV9K59Rn4",
      "v": "10:26"
     },
     {
      "n": "오적산",
      "d": "요통·관절통 다용 — 담습에 기혈 허가 겹친 상태.",
      "u": "https://www.youtube.com/watch?v=ByYiOHWgsqg",
      "v": "10:09"
     },
     {
      "n": "독활기생탕",
      "d": "허리·무릎이 시리고 무력한 간신허 + 풍한습.",
      "u": "https://www.youtube.com/watch?v=GnShwE_01VU",
      "v": "12:20"
     },
     {
      "n": "작약감초탕",
      "d": "급성 통증·근육 긴장을 푸는 최소 처방.",
      "u": "https://www.youtube.com/watch?v=zl2FExHkZpg",
      "v": "13:01"
     },
     {
      "n": "계지복령환 · 어혈",
      "d": "하복부 압통·덩어리 — 어혈 변증과 함께.",
      "u": "https://www.youtube.com/watch?v=GB_uXJRF_ew",
      "v": "24:23"
     }
    ]
   },
   {
    "id": "c5",
    "title": "Step 6 · E · 부인과·냉증·순환",
    "memo": "아랫배가 찬지, 어혈이 있는지, 혈이 부족한지로 갈라 봅니다. 현부이경탕 26분 보강을 대표 강의로, 교애탕을 더했습니다. 이 1편만 채널 검증 목록 474개 밖에 있어 유튜브에서 제목·채널을 따로 확인했습니다.",
    "vids": 9,
    "links": [
     {
      "t": "방제4 보강 - 현부이경탕",
      "u": "https://www.youtube.com/watch?v=UmRP-ub3jHA",
      "d": "26:18"
     },
     {
      "t": "부인과 처방정리- 온경활혈, 아랫배가 차고 생리통, 현부이경탕, 온경탕, 소복축어탕,생화탕",
      "u": "https://www.youtube.com/watch?v=pzAHJfgHpjI",
      "d": "1:54"
     },
     {
      "t": "온경탕 - 아랫배가 차고 생리불순에 사용하는 처방",
      "u": "https://www.youtube.com/watch?v=WwEY6kGHC-s",
      "d": "1:53"
     },
     {
      "t": "궁귀교애탕, 혈을 보하는 사물탕의 엄마 처방",
      "u": "https://www.youtube.com/watch?v=LX2YZtEx06Q",
      "d": "17:28"
     },
     {
      "t": "교애탕",
      "u": "https://www.youtube.com/watch?v=T4d_3v0BrAc",
      "d": "20:00"
     },
     {
      "t": "미인 한약 당귀작약산, 부인과 3대 처방",
      "u": "https://www.youtube.com/watch?v=Xh-A_h4WHHc",
      "d": "9:33"
     },
     {
      "t": "대표 산후 보약, 오로 제거 한약 생화탕 해설",
      "u": "https://www.youtube.com/watch?v=c0MLk4iIhBE",
      "d": "4:12"
     },
     {
      "t": "산후보약, 불임- 조경종옥탕,안태음,불수산,생화탕,달생산",
      "u": "https://www.youtube.com/watch?v=XpA3ad1l-Ys",
      "d": "9:49"
     },
     {
      "t": "수족냉증 한약 처방 해설, 사역탕, 사역산, 당귀사역탕, 당귀작약탕,",
      "u": "https://www.youtube.com/watch?v=KSTMCCgg7H8",
      "d": "10:32"
     },
     {
      "t": "현부이경탕 개요",
      "u": "https://drchoi2019.github.io/study/hyunbu.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "사물탕(Si Wu Tang)",
      "u": "https://drchoi2019.github.io/study/4wutang.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "사역산 변방",
      "u": "https://drchoi2019.github.io/study/sinisan_var.html?lang=ko",
      "d": "노트"
     }
    ],
    "cards": [
     {
      "n": "온경탕",
      "d": "아랫배가 차고 생리불순·생리통.",
      "u": "https://www.youtube.com/watch?v=WwEY6kGHC-s",
      "v": "1:53"
     },
     {
      "n": "현부이경탕",
      "d": "찬 자궁, 생리통·냉증.",
      "u": "https://www.youtube.com/watch?v=pzAHJfgHpjI",
      "v": "1:54"
     },
     {
      "n": "궁귀교애탕",
      "d": "혈허 출혈 — 임신·수유는 반드시 상담.",
      "u": "https://www.youtube.com/watch?v=LX2YZtEx06Q",
      "v": "17:28"
     },
     {
      "n": "당귀작약산",
      "d": "혈허 + 수습 — 부종·복통.",
      "u": "https://www.youtube.com/watch?v=Xh-A_h4WHHc",
      "v": "9:33"
     },
     {
      "n": "생화탕",
      "d": "산후 오로 제거의 대표 처방.",
      "u": "https://www.youtube.com/watch?v=c0MLk4iIhBE",
      "v": "4:12"
     },
     {
      "n": "조경종옥탕 · 불임",
      "d": "산후보약·불임 처방 묶음.",
      "u": "https://www.youtube.com/watch?v=XpA3ad1l-Ys",
      "v": "9:49"
     },
     {
      "n": "수족냉증 — 사역탕·당귀사역탕",
      "d": "사역탕은 이중탕 계열, 혈허가 겹치면 당귀사역탕.",
      "u": "https://www.youtube.com/watch?v=KSTMCCgg7H8",
      "v": "10:32"
     }
    ]
   },
   {
    "id": "c6",
    "title": "Step 7 · F · 마음·수면 — 정서·불면",
    "memo": "마음을 안정시키는 처방(시호가용골모려탕·귀비탕·소요산·억간산)에서 우울증 한약, 세인트존스워트(허브차로 마시는 생약), 불면증 치료로 이어집니다. 세인트존스워트는 2단계 약국·생활 상담에서 와서, o4의 항우울제 강의와 나란히 보면 상호작용 설명이 됩니다.",
    "vids": 7,
    "links": [
     {
      "t": "마음을 안정시키는 처방 - 시호가용골모려탕",
      "u": "https://www.youtube.com/watch?v=elz7wC0tMX8",
      "d": "11:19"
     },
     {
      "t": "마음을 편안히 하는 귀비탕 처방 해설",
      "u": "https://www.youtube.com/watch?v=iY1o3uq8Mbs",
      "d": "7:22"
     },
     {
      "t": "소요산 해설, 마음의 병을 치료하는 명처방, 단치소요산, 가미소요산",
      "u": "https://www.youtube.com/watch?v=EZTdVLdyjf4",
      "d": "9:39"
     },
     {
      "t": "새로운 치매, ADHD 다용 처방, 억간산",
      "u": "https://www.youtube.com/watch?v=0HmXmXA_i7I",
      "d": "24:12"
     },
     {
      "t": "우울증 치료! 한약으로 극복하기, 한방치료 - 소요산, 귀비탕, 사칠탕, 시호소간탕 등",
      "u": "https://www.youtube.com/watch?v=d32jd6TxNug",
      "d": "7:42"
     },
     {
      "t": "(자막) 우울증 치료! 극복을 위하여 의사들이 처방하는 세인트존스워트(St. John's wort), 허브차로 마실수 있는 생약, 한약의 효과 및 부작용을 알려드립니다.",
      "u": "https://www.youtube.com/watch?v=C3LSZMPgyuM",
      "d": "11:06"
     },
     {
      "t": "불면증의 한방치료, 침, 한약, 생활관리",
      "u": "https://www.youtube.com/watch?v=eXwi-QOZgYM",
      "d": "15:31"
     },
     {
      "t": "귀비탕(Gui Pi Tang)",
      "u": "https://drchoi2019.github.io/study/m_tcm.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "음허열(허열)의 다섯 특징",
      "u": "https://drchoi2019.github.io/study/empty_heat_k.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "기본 변증의 맥진·설진",
      "u": "https://drchoi2019.github.io/study/pulse_tongue_k.html?lang=ko",
      "d": "노트"
     }
    ],
    "cards": [
     {
      "n": "시호가용골모려탕",
      "d": "불면·두근거림·상열 — 신을 수렴.",
      "u": "https://www.youtube.com/watch?v=elz7wC0tMX8",
      "v": "11:19"
     },
     {
      "n": "귀비탕",
      "d": "심비양허의 불면·건망·식욕 저하.",
      "u": "https://www.youtube.com/watch?v=iY1o3uq8Mbs",
      "v": "7:22"
     },
     {
      "n": "소요산",
      "d": "간울 — 스트레스·불면·소화불량.",
      "u": "https://www.youtube.com/watch?v=EZTdVLdyjf4",
      "v": "9:39"
     },
     {
      "n": "억간산",
      "d": "간양상항 — 어지럼·불면·초조.",
      "u": "https://www.youtube.com/watch?v=0HmXmXA_i7I",
      "v": "24:12"
     },
     {
      "n": "불면증 한방치료",
      "d": "침·한약·생활관리 전체 흐름.",
      "u": "https://www.youtube.com/watch?v=eXwi-QOZgYM",
      "v": "15:31"
     }
    ]
   },
   {
    "id": "c6b",
    "title": "Step 8 · F2 · 대사·당뇨 — 전단계·혈당 소재부터 처방까지",
    "memo": "당뇨 전단계 3편과 마음 관리가 앞에 붙어, \"아직 당뇨는 아니래요\"라는 손님에게 쓸 말부터 시작합니다. 이어 '당뇨에 좋다'는 계피·육계·뽕잎·꾸지뽕 4편(트랙 1 b6에서 옮김)으로 광고와 근거를 갈라 설명하는 자리를 두고, 당뇨병 한방치료 (1) 기본병리 → (2) 변증·처방 → 당뇨처방 (1)(2) 명의들의 처방으로 깊어집니다. 혈당과 무관한 일반 시나몬 비교 1편은 트랙 1 b5에 있습니다.",
    "vids": 12,
    "links": [
     {
      "t": "(자막)당뇨전단계 첫번째(1) - 초기 자가진단 증후들과 왜 당뇨 전단계 관리가 중요한지, 어떻게 하면 당뇨병으로 넘어가지 않을 수 있는지 알려드립니다.",
      "u": "https://www.youtube.com/watch?v=1rKoisvbBHw",
      "d": "5:18"
     },
     {
      "t": "(자막)당뇨전단계 (2) 당뇨 마지막 찬스 ! 되돌리기, 기본 관리 - 당뇨가 당뇨병이 되기 전에 스스로 회복할 수 있는 마지막 기회입니다.",
      "u": "https://www.youtube.com/watch?v=OpWT4INSrDw",
      "d": "9:31"
     },
     {
      "t": "당뇨전단계(3) 인슐린 저항성 쉽게 이해하기",
      "u": "https://www.youtube.com/watch?v=EqOT2HF2KwY",
      "d": "4:14"
     },
     {
      "t": "당뇨병의 마음 관리",
      "u": "https://www.youtube.com/watch?v=lfMC8RG-_18",
      "d": "7:41"
     },
     {
      "t": "당뇨에 좋은 계피, 실론 시나몬, 혈당 조절에 좋은 실론 시나몬을 소개해드립니다.(고화질)",
      "u": "https://www.youtube.com/watch?v=YFEFY91Mr1g",
      "d": "7:58"
     },
     {
      "t": "당뇨병에 좋은 계피, 육계, 실론계피, 시나몬",
      "u": "https://www.youtube.com/watch?v=UlKIBu7wUxc",
      "d": "24:00"
     },
     {
      "t": "당뇨와 다이어트에 뽕잎, 탄수화물 흡수억제와 식후혈당 - 용량, 복용시기, 부작용, 뽕과 당뇨(1)",
      "u": "https://www.youtube.com/watch?v=SBHP_EEfl2E",
      "d": "9:29"
     },
     {
      "t": "꾸지뽕, 과장된 혈당강화 효과- 뽕과 당뇨(2)",
      "u": "https://www.youtube.com/watch?v=trcIYELWucE",
      "d": "4:56"
     },
     {
      "t": "당뇨병 한방치료(1) 기본병리",
      "u": "https://www.youtube.com/watch?v=ydTxGddY860",
      "d": "17:35"
     },
     {
      "t": "당뇨병 한방치료(2) 변증과 처방들, 옥녀전,수풍순기환,칠미백출산,소갈방",
      "u": "https://www.youtube.com/watch?v=FL0LoLnMFNc",
      "d": "18:09"
     },
     {
      "t": "당뇨처방(1) 옥녀전, 청위산 방해",
      "u": "https://www.youtube.com/watch?v=1tWo7hXI_J4",
      "d": "5:41"
     },
     {
      "t": "당뇨처방(2) 명의들의 처방들, 주단계, 청강, 현대 소갈방",
      "u": "https://www.youtube.com/watch?v=ZeasMppGBbs",
      "d": "6:21"
     }
    ],
    "cards": [
     {
      "n": "당뇨 — 기본병리와 변증",
      "d": "옥녀전·수풍순기환 등 단계별 처방.",
      "u": "https://www.youtube.com/watch?v=ydTxGddY860",
      "v": "17:35"
     }
    ]
   },
   {
    "id": "c7",
    "title": "Step 9 · G · 피부·탈모",
    "memo": "피부는 전신의 문제가 밖으로 나온 것으로 봅니다. 열독·습·어혈 중 무엇이 겉으로 나왔는지가 처방을 가릅니다. 방풍통성산 상세 해설(34분)을 더했고, 탈모는 (1)(2)(3)을 한자리에 모았습니다 — (3) 정력·성호르몬은 2단계 임상 보충에서 왔습니다.",
    "vids": 7,
    "links": [
     {
      "t": "한의학강의 피부과(1)-피부와 면역, 전신의 관점에서 피부질환 바라보기",
      "u": "https://www.youtube.com/watch?v=5K0qxllVX-M",
      "d": "24:27"
     },
     {
      "t": "한의학강의 피부과(2)-기본처방,방풍통성산,온청음,소풍산,황련해독탕",
      "u": "https://www.youtube.com/watch?v=7h25TlGCYQA",
      "d": "25:39"
     },
     {
      "t": "방풍통성산, 상세한 처방 해설 (여드름, 비만등 모든 열증에 강력한 처방)",
      "u": "https://www.youtube.com/watch?v=XgMekMiNNxI",
      "d": "34:00"
     },
     {
      "t": "아토피 한방 치료 케이스",
      "u": "https://www.youtube.com/watch?v=SIQgXl4APA8",
      "d": "9:02"
     },
     {
      "t": "탈모(1)-탈모 대표 한약, 남성형 탈모에 효과 좋은 한약, 가감청영탕",
      "u": "https://www.youtube.com/watch?v=CIHEAF7D8ig",
      "d": "7:38"
     },
     {
      "t": "탈모(2)-탈모 대표 한약, 만성 노인성 탈모에 좋은 한약, 신응양진단",
      "u": "https://www.youtube.com/watch?v=E7cs8dUpPcU",
      "d": "3:47"
     },
     {
      "t": "탈모(3) - 정력과 탈모, 성호르몬과 탈모, 한의학에서 정력과 탈모",
      "u": "https://www.youtube.com/watch?v=BOv9SrtI2cM",
      "d": "4:47"
     },
     {
      "t": "방풍 — 해표 그 이상의 의미",
      "u": "https://drchoi2019.github.io/study/fangfeng_k.html?lang=ko",
      "d": "표"
     },
     {
      "t": "본초 정보 검색",
      "u": "https://drchoi2019.github.io/study/herb_index.html?lang=ko",
      "d": "표"
     }
    ],
    "cards": [
     {
      "n": "피부과 총론",
      "d": "피부와 면역 — 전신 관점에서 보기.",
      "u": "https://www.youtube.com/watch?v=5K0qxllVX-M",
      "v": "24:27"
     },
     {
      "n": "방풍통성산 · 온청음 · 소풍산",
      "d": "열증 피부의 기본 처방 묶음.",
      "u": "https://www.youtube.com/watch?v=7h25TlGCYQA",
      "v": "25:39"
     },
     {
      "n": "아토피 케이스",
      "d": "실제 증례 흐름으로 보기.",
      "u": "https://www.youtube.com/watch?v=SIQgXl4APA8",
      "v": "9:02"
     },
     {
      "n": "탈모 — 가감청영탕",
      "d": "남성형 탈모의 대표 처방.",
      "u": "https://www.youtube.com/watch?v=CIHEAF7D8ig",
      "v": "7:38"
     },
     {
      "n": "탈모 — 신응양진단",
      "d": "노인성·만성 탈모 쪽.",
      "u": "https://www.youtube.com/watch?v=E7cs8dUpPcU",
      "v": "3:47"
     }
    ]
   },
   {
    "id": "c8",
    "title": "Step 10 · H · 두통",
    "memo": "두통은 감별이 먼저입니다. 편두통·긴장성·군발성의 특징을 알고, 한열과 담음·어혈로 처방을 고릅니다.",
    "vids": 4,
    "links": [
     {
      "t": "편두통 감별하기, 특징적인 증상과 다른 두통과의 차이점",
      "u": "https://www.youtube.com/watch?v=zvRjkt0x3wo",
      "d": "5:39"
     },
     {
      "t": "한국과 일본의 편두통 최다 사용 처방, 오수유탕과 반하백출천마탕",
      "u": "https://www.youtube.com/watch?v=HWBImx4nEXI",
      "d": "12:26"
     },
     {
      "t": "두통치료, 편두통, 군발성 두통 한방치료 1부",
      "u": "https://www.youtube.com/watch?v=-pmKpSl-Ceg",
      "d": "1:09:31"
     },
     {
      "t": "두통치료, 편두통, 군발성 두통 한방치료 2부 - 한약, 청상견통탕, 천궁다조산, 반하백출천마탕, 시갈해기탕, 상국음",
      "u": "https://www.youtube.com/watch?v=K8A-tD8ZLIk",
      "d": "47:37"
     },
     {
      "t": "한의학의 간(肝) 치료법",
      "u": "https://drchoi2019.github.io/study/3_tx_liver.html?lang=ko",
      "d": "노트"
     }
    ],
    "cards": [
     {
      "n": "편두통 감별",
      "d": "다른 두통과의 차이점 정리.",
      "u": "https://www.youtube.com/watch?v=zvRjkt0x3wo",
      "v": "5:39"
     },
     {
      "n": "오수유탕 · 반하백출천마탕",
      "d": "한국·일본에서 편두통에 가장 많이 쓰는 두 처방.",
      "u": "https://www.youtube.com/watch?v=HWBImx4nEXI",
      "v": "12:26"
     },
     {
      "n": "두통 한방치료 1부",
      "d": "변증과 치료 흐름.",
      "u": "https://www.youtube.com/watch?v=-pmKpSl-Ceg",
      "v": "1:09:31"
     },
     {
      "n": "두통 한방치료 2부",
      "d": "청상견통탕·천궁다조산 등 처방.",
      "u": "https://www.youtube.com/watch?v=K8A-tD8ZLIk",
      "v": "47:37"
     }
    ]
   },
   {
    "id": "c9",
    "title": "Step 11 · I · 소아 · 성장 상담",
    "memo": "소아는 \"체기\"를 먼저 봅니다. 진단과 보호자 설명이 처방보다 중요하고, 성장은 한약보다 생활이 먼저입니다. 키 크는 법 2편은 이 스텝에 유지합니다(1단계에서 A안으로 확정한 배치).",
    "vids": 4,
    "links": [
     {
      "t": "체기 - 소아진료의 핵심 병리",
      "u": "https://www.youtube.com/watch?v=ZnQn0L0HDlc",
      "d": "14:45"
     },
     {
      "t": "소아 한약 처방 임상례 책을 소개합니다.(소아과 한약, 가정 소아 한의원, 상비약, 짧은 버전)",
      "u": "https://www.youtube.com/watch?v=zp9X1hpgN2c",
      "d": "4:32"
     },
     {
      "t": "집에서 하는 키 크는 법(1)- 1살에서 2살까지, 한약 먹는 것 말고 실생활에서 중요한 방법을 알려드립니다. 우리 아이 키",
      "u": "https://www.youtube.com/watch?v=WO36RYSGLdU",
      "d": "8:28"
     },
     {
      "t": "집에서 하는 키 크는 법(2)- 4살 부터 사춘기 까지, 한약 먹는 것 말고 실생활에서 중요한 방법을 알려드립니다. 우리 아이 키",
      "u": "https://www.youtube.com/watch?v=Tc_9uuzf5sU",
      "d": "10:02"
     }
    ],
    "cards": [
     {
      "n": "체기 — 소아진료의 핵심 병리",
      "d": "소아 소화기 문제의 기본.",
      "u": "https://www.youtube.com/watch?v=ZnQn0L0HDlc",
      "v": "14:45"
     },
     {
      "n": "소아 한약 처방 임상례",
      "d": "실제 처방 흐름 훑기.",
      "u": "https://www.youtube.com/watch?v=zp9X1hpgN2c",
      "v": "4:32"
     },
     {
      "n": "성장 — 집에서 하는 키 크는 법",
      "d": "한약보다 생활이 먼저.",
      "u": "https://www.youtube.com/watch?v=WO36RYSGLdU",
      "v": "8:28"
     },
     {
      "n": "성장 — 4살부터 사춘기",
      "d": "연령별로 무엇이 다른가.",
      "u": "https://www.youtube.com/watch?v=Tc_9uuzf5sU",
      "v": "10:02"
     }
    ]
   }
  ]
 },
 {
  "id": "t4",
  "no": 4,
  "title": "OTC·복약지도·양약",
  "sub": "OTC·복약지도·양약",
  "desc": "약국에서 바로 만나는 한약 OTC와 복약지도, 고객이 이미 먹는 양약의 기전.",
  "steps": [
   {
    "id": "o1",
    "title": "Step 1 · OTC 한약 — 소화제",
    "memo": "활명수·정로환·백초는 약국에서 바로 만나는 한약 OTC입니다. 어느 처방의 변방인지 알면 설명이 쉬워집니다(활명수 ≈ 평위산 계열).",
    "vids": 4,
    "links": [
     {
      "t": "활명수 적응증, 부작용, 평위산 변방으로서 활용",
      "u": "https://www.youtube.com/watch?v=_Nvzrb-c07Y",
      "d": "5:48"
     },
     {
      "t": "한방 설사약, 정로환과 백초 - 의학사",
      "u": "https://www.youtube.com/watch?v=wU77NdUI74g",
      "d": "8:20"
     },
     {
      "t": "광고 아님 / 생약성분 어린이 소화제, 가정마다 상비약으로 좋은 백초에 대하여 알려드립니다. 체했을 때, 소화불량, 설사 등에 효과좋은 한방 소화제입니다.",
      "u": "https://www.youtube.com/watch?v=Y2ImpgOTlxI",
      "d": "2:01"
     },
     {
      "t": "체했을 때 자주 먹는 소화제, 활명수 대 콜라 탄산음료, 재밌는 소화제 역사 최형석",
      "u": "https://www.youtube.com/watch?v=Ej25Y_l4CvE",
      "d": "6:13"
     },
     {
      "t": "처방 검색(TCM Formula Finder)",
      "u": "https://drchoi2019.github.io/study/formula_search.html?lang=ko",
      "d": "표"
     },
     {
      "t": "평위산 변방",
      "u": "https://drchoi2019.github.io/study/pws_var.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "이진탕",
      "u": "https://drchoi2019.github.io/study/erchentang_v_k.html?lang=ko",
      "d": "노트"
     }
    ],
    "cards": [
     {
      "n": "활명수",
      "d": "적응증·부작용, 평위산 변방으로서의 활용.",
      "u": "https://www.youtube.com/watch?v=_Nvzrb-c07Y",
      "v": "5:48"
     },
     {
      "n": "정로환과 백초",
      "d": "한방 설사약의 계보.",
      "u": "https://www.youtube.com/watch?v=wU77NdUI74g",
      "v": "8:20"
     },
     {
      "n": "백초",
      "d": "어린이 소화제·상비약.",
      "u": "https://www.youtube.com/watch?v=Y2ImpgOTlxI",
      "v": "2:01"
     },
     {
      "n": "활명수 대 콜라",
      "d": "소화제의 역사.",
      "u": "https://www.youtube.com/watch?v=Ej25Y_l4CvE",
      "v": "6:13"
     }
    ]
   },
   {
    "id": "o2",
    "title": "Step 2 · OTC 한약 — 감기·보약",
    "memo": "쌍화탕과 홍콩 기침약 천패비파고, 양약으로 개발된 소화제 계보를 봅니다. 은교산·상국음, 형방패독산·인삼패독산, 쌍황련은 감기 스텝(c1)에 1회만 수록했습니다 — 복약지도할 때는 그 편을 함께 봅니다.",
    "vids": 3,
    "links": [
     {
      "t": "쌍화탕은 한방 감기약이면서 공진단과 경옥고에 버금가는 과로 몸살에 좋은 피로회복제, 보약입니다.",
      "u": "https://www.youtube.com/watch?v=g5t-bgqf3Jc",
      "d": "7:17"
     },
     {
      "t": "홍콩에서온 한방 기침약 - 천패비파고, 닌지옴",
      "u": "https://www.youtube.com/watch?v=C7ywfxqTgzA",
      "d": "7:11"
     },
     {
      "t": "소화불량에 사용되는 양약으로 개발된 한약",
      "u": "https://www.youtube.com/watch?v=5GvHMRGrwRQ",
      "d": "11:06"
     },
     {
      "t": "계지탕",
      "u": "https://drchoi2019.github.io/study/guizhitang.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "사군자탕(Si Jun Zi Tang)",
      "u": "https://drchoi2019.github.io/study/4gentle.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "사물탕(Si Wu Tang)",
      "u": "https://drchoi2019.github.io/study/4wutang.html?lang=ko",
      "d": "노트"
     }
    ],
    "cards": [
     {
      "n": "쌍화탕",
      "d": "과로 몸살의 피로회복제.",
      "u": "https://www.youtube.com/watch?v=g5t-bgqf3Jc",
      "v": "7:17"
     },
     {
      "n": "양약으로 개발된 한약",
      "d": "소화불량 OTC의 계보.",
      "u": "https://www.youtube.com/watch?v=5GvHMRGrwRQ",
      "v": "11:06"
     }
    ]
   },
   {
    "id": "o3",
    "title": "Step 3 · 복약지도",
    "memo": "복약지도는 \"무엇을 먹지 말라\"보다 \"왜 그런지\"를 설명하는 일입니다. 음식·복용 시간·양약 병용을 함께 확인합니다.",
    "vids": 2,
    "links": [
     {
      "t": "한약 복용시 주의해야할 음식",
      "u": "https://www.youtube.com/watch?v=6KUppGyHBWA",
      "d": "14:12"
     },
     {
      "t": "한약과 양약의 병합요법과 상호작용의 위험성",
      "u": "https://www.youtube.com/watch?v=j08g1Cql4ak",
      "d": "39:19"
     },
     {
      "t": "소시호탕 사건(안전성)",
      "u": "https://drchoi2019.github.io/study/xiaochaihu.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "본초 정보 검색",
      "u": "https://drchoi2019.github.io/study/herb_index.html?lang=ko",
      "d": "표"
     },
     {
      "t": "처방 검색(TCM Formula Finder)",
      "u": "https://drchoi2019.github.io/study/formula_search.html?lang=ko",
      "d": "표"
     }
    ]
   },
   {
    "id": "o4",
    "title": "Step 4 · 양약 이해 — 소염진통·항우울·혈압",
    "memo": "고객이 이미 먹는 양약을 알아야 상호작용을 설명할 수 있습니다. 소염진통제 개념(타이레놀·애드빌·아스피린) → 백신 후 통증에 왜 타이레놀인지(2단계 상담에서 옴) → 항우울제 → 고혈압·부정맥 → 위염·과민성대장 순입니다.",
    "vids": 6,
    "links": [
     {
      "t": "소염진통제 개념잡기-타이레놀, 애드빌, 아스피린, 모트린, 낙센 정리",
      "u": "https://www.youtube.com/watch?v=SMKQ2nTylRM",
      "d": "9:27"
     },
     {
      "t": "백신후 통증, 왜 타이레놀인가? 미국은 애드빌도 괜찮다는데...",
      "u": "https://www.youtube.com/watch?v=MN1rCwHFO04",
      "d": "11:34"
     },
     {
      "t": "우울증 치료제 ( 항우울제) 소개 - 프로작, 졸로프트, 웰부트린, 이팩사, 트라조돈, 우울증 치료 및 극복하기",
      "u": "https://www.youtube.com/watch?v=xz2G3fStmQA",
      "d": "7:03"
     },
     {
      "t": "고혈압 혈압약 바로 알기, 내 몸에 맞는 혈압 낮추기 최형석",
      "u": "https://www.youtube.com/watch?v=eC0MyfkU3eY",
      "d": "3:01"
     },
     {
      "t": "고혈압, 부정맥 치료제 정리- 노바스크, 제스트릴, 프로프라놀롤 등등",
      "u": "https://www.youtube.com/watch?v=1at_IPW42PQ",
      "d": "6:09"
     },
     {
      "t": "위염, 과민성대장증후군에 사용되는 이베로가스트",
      "u": "https://www.youtube.com/watch?v=Nc7D4QvuvTM",
      "d": "8:49"
     }
    ],
    "cards": [
     {
      "n": "소염진통제",
      "d": "타이레놀·애드빌·아스피린·낙센 정리.",
      "u": "https://www.youtube.com/watch?v=SMKQ2nTylRM",
      "v": "9:27"
     },
     {
      "n": "항우울제",
      "d": "프로작·졸로프트·웰부트린 계열.",
      "u": "https://www.youtube.com/watch?v=xz2G3fStmQA",
      "v": "7:03"
     },
     {
      "n": "고혈압약",
      "d": "내 몸에 맞는 혈압약 이해.",
      "u": "https://www.youtube.com/watch?v=eC0MyfkU3eY",
      "v": "3:01"
     },
     {
      "n": "고혈압·부정맥 치료제",
      "d": "노바스크·프로프라놀롤 등.",
      "u": "https://www.youtube.com/watch?v=1at_IPW42PQ",
      "v": "6:09"
     }
    ]
   }
  ]
 },
 {
  "id": "t5",
  "no": 5,
  "title": "의료윤리·법률",
  "sub": "윤리·법률·관계중심 진료",
  "desc": "윤리·법규. 좋은 약사의 상을 먼저 세우고, 그 위에서 법규를 읽습니다.",
  "steps": [
   {
    "id": "e1",
    "title": "Step 1 · 의료윤리 개요",
    "memo": "윤리는 \"법을 지키는 것\"과 다릅니다. 좋은 의사·약사의 상을 먼저 세우고, 그 위에서 법규를 읽습니다.",
    "vids": 3,
    "links": [
     {
      "t": "한의학과 의료윤리 - 강의 개요",
      "u": "https://www.youtube.com/watch?v=KFmVZ2CZkX4",
      "d": "7:06"
     },
     {
      "t": "의료윤리1강 왜 윤리인가 한의학과 의료윤리, 부권주의",
      "u": "https://www.youtube.com/watch?v=zzLTFemyIkE",
      "d": "46:50"
     },
     {
      "t": "히포크라테스 선서 번역과 해설, 한글과 영어",
      "u": "https://www.youtube.com/watch?v=qOF8MzvMp10",
      "d": "25:46"
     },
     {
      "t": "의료윤리 퀴즈",
      "u": "https://drchoi2019.github.io/study/ethics_quiz.html?lang=ko",
      "d": "퀴즈"
     }
    ]
   },
   {
    "id": "e2",
    "title": "Step 2 · 법률과 규정",
    "memo": "이 강의는 미국 캘리포니아 침구보드(CAB) 시험 기준입니다. 치료 범위·기록 보관·면허 갱신 수치가 한국과 다르니, 본문 ⑥ ‘한국 한약사 기준 비교표’와 함께 보세요.",
    "vids": 3,
    "links": [
     {
      "t": "의료윤리 8강 히포크라테스 선서와 의료윤리의 4원칙",
      "u": "https://www.youtube.com/watch?v=xrAS1kQUZtA",
      "d": "1:16:04"
     },
     {
      "t": "의료윤리 9강 법률과 규정",
      "u": "https://www.youtube.com/watch?v=AXvGVtN6F-M",
      "d": "33:06"
     },
     {
      "t": "의사의 본질은 치료이지 법을 지키는 것이 아니다",
      "u": "https://www.youtube.com/watch?v=W-jO6gU-Th4",
      "d": "12:13"
     },
     {
      "t": "의료윤리 법률과 규정",
      "u": "https://drchoi2019.github.io/study/ethics_regulations.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "의료윤리 퀴즈",
      "u": "https://drchoi2019.github.io/study/ethics_quiz.html?lang=ko",
      "d": "퀴즈"
     }
    ]
   },
   {
    "id": "e3",
    "title": "Step 3 · 관계중심 진료",
    "memo": "관계중심 진료 (1)→(2) 순으로 바로잡았습니다(기존은 (2)가 먼저). 설명과 관계가 처방의 절반입니다.",
    "vids": 3,
    "links": [
     {
      "t": "의료윤리 마지막 시간, 내 이야기, 관계중심 진료(1)",
      "u": "https://www.youtube.com/watch?v=K0IVzt9OlnU",
      "d": "37:25"
     },
     {
      "t": "매일 아침 진료하기 전에 읽는 글, 관계중심 진료(2)",
      "u": "https://www.youtube.com/watch?v=GW_8RNw8GgQ",
      "d": "11:40"
     },
     {
      "t": "의료윤리 10강 현대 시대의 윤리적 한의사상",
      "u": "https://www.youtube.com/watch?v=e0xGTD-JnFk",
      "d": "47:11"
     },
     {
      "t": "치(治) — 치유의 개념",
      "u": "https://drchoi2019.github.io/study/treatment_tcm.html?lang=ko",
      "d": "노트"
     },
     {
      "t": "의료윤리 퀴즈",
      "u": "https://drchoi2019.github.io/study/ethics_quiz.html?lang=ko",
      "d": "퀴즈"
     }
    ]
   }
  ]
 },
 {
  "id": "t6",
  "no": 6,
  "title": "의학용어 · 의학·생리 기초",
  "sub": "의학용어 12편 · 의학·생리 기초 8편",
  "desc": "약국·진료실에서 쓰는 말과 몸의 기초. Step 1~3이 의학용어 12편, Step 4~6이 의학·생리 기초 8편입니다.",
  "steps": [
   {
    "id": "d1",
    "title": "Step 1 · 의학용어 (1)~(4) — 기본기",
    "memo": "프롤로그 → 의학용어는 쉽다 → 신장·결석·담석증·수신증 → 의학용어 쉽게 공부하는 법. 번호 순서 그대로입니다.",
    "vids": 4,
    "links": [
     {
      "t": "기초부터 의학용어(1) - 프롤로그",
      "u": "https://www.youtube.com/watch?v=RnubKxx7rrw",
      "d": "5:16"
     },
     {
      "t": "기초부터 의학용어(2) - 의학용어는 쉽다",
      "u": "https://www.youtube.com/watch?v=H1aU1vzhKmA",
      "d": "8:06"
     },
     {
      "t": "기초부터 의학용어(3) - 신장, 결석, 담석증, 수신증",
      "u": "https://www.youtube.com/watch?v=4D5mJoA38cY",
      "d": "6:31"
     },
     {
      "t": "기초부터 의학용어(4) - 의학용어 쉽게 공부하는 법",
      "u": "https://www.youtube.com/watch?v=V_32AacczcA",
      "d": "7:14"
     },
     {
      "t": "의학용어 허브",
      "u": "https://drchoi2019.github.io/study/terms/index.html?lang=ko",
      "d": "표"
     },
     {
      "t": "의학 용어 목록",
      "u": "https://drchoi2019.github.io/study/terms/list.html?lang=ko",
      "d": "표"
     }
    ]
   },
   {
    "id": "d2",
    "title": "Step 2 · 의학용어 (5)~(8) — 방향·숫자·배뇨·기침",
    "memo": "(5) 방향과 움직임, (6) 숫자 용어, (7) 괄약근과 배뇨·배변, (8) 기침과 사래·인후염.",
    "vids": 4,
    "links": [
     {
      "t": "기초부터 의학용어(5) 방향과 움직임에 관한 단어들",
      "u": "https://www.youtube.com/watch?v=vsmMmq-IZxQ",
      "d": "11:59"
     },
     {
      "t": "기초부터 의학용어(6)-왜 october는 8월이 아니라 10월일까? 숫자에 관한 용어들",
      "u": "https://www.youtube.com/watch?v=_q2eICxeshI",
      "d": "8:33"
     },
     {
      "t": "기초부터 의학용어(7) - 괄약근, 소변과 대변 어느것이 먼저 나오나?",
      "u": "https://www.youtube.com/watch?v=Ka7PxBzNzLs",
      "d": "17:00"
     },
     {
      "t": "기초부터 의학용어(8)-기침과 사래의 원리, 인후염 후두염 무엇이 다른가?",
      "u": "https://www.youtube.com/watch?v=7-gY0KZSAWM",
      "d": "13:24"
     }
    ]
   },
   {
    "id": "d3",
    "title": "Step 3 · 의학용어 (9)~(12) + 임상 용어 — 텐션·자가면역·호르몬·aphasia",
    "memo": "(9) 텐션(긴장·압력), (11) 자가면역, (12) 호르몬, 그리고 aphasia·dysphasia. (10)은 채널 목록(474개)에 없어 들을 수 없습니다 — 결번으로 둡니다.",
    "vids": 4,
    "links": [
     {
      "t": "기초부터 의학용어(9) - 텐션을 올려보쟈~!",
      "u": "https://www.youtube.com/watch?v=kuizMznTbyY",
      "d": "5:51"
     },
     {
      "t": "기초부터 의학용어(11) 자기를 사랑하는 병들",
      "u": "https://www.youtube.com/watch?v=iCnT9DnGCHc",
      "d": "7:12"
     },
     {
      "t": "기초부터 의학용어(12)-남자를 남자로, 여자를 여자로 만드는 호르몬들",
      "u": "https://www.youtube.com/watch?v=UvKXKGUJ-RQ",
      "d": "7:17"
     },
     {
      "t": "브루스 윌리스를 은퇴시킨 병, aphasia, dysphasia - 의학용어",
      "u": "https://www.youtube.com/watch?v=ysVs9dOD3BA",
      "d": "4:06"
     }
    ]
   },
   {
    "id": "d4",
    "title": "Step 4 · 통증의 생리 — 종류에서 시냅스까지 (1)~(4)",
    "memo": "1. 통증의 종류(침해성·신경학적·방산통) → 2. 연관통과 방산통의 차이 → 3. 막전위와 신경전달·신경섬유 → 4. 통증 전달과 통증 조절 이론·시냅스. 본편 c4(통증 진료)를 듣기 전에 들으면 진단 용어가 쉬워집니다.",
    "vids": 4,
    "links": [
     {
      "t": "1. 통증의 종류- 침해성 통증, 신경학적 통증, 방산통",
      "u": "https://www.youtube.com/watch?v=7AwgKa64CM4",
      "d": "13:47"
     },
     {
      "t": "2. 연관통과 방산통의 차이, 신경학적 통증",
      "u": "https://www.youtube.com/watch?v=g54Pi0hZTHw",
      "d": "13:01"
     },
     {
      "t": "3. 막전위와 신경전달, 신경섬유의 종류",
      "u": "https://www.youtube.com/watch?v=eQk6UDqi7w8",
      "d": "26:01"
     },
     {
      "t": "4. 통증 전달과 통증 조절 이론, 시냅스",
      "u": "https://www.youtube.com/watch?v=FkNP3sQu7tE",
      "d": "12:50"
     }
    ]
   },
   {
    "id": "d5",
    "title": "Step 5 · 당 대사 — 당류에서 혈당검사까지 (1·3·4)",
    "memo": "1. 당류·단순당·전분·섬유질, 탄수화물과의 차이 → 3. 인슐린과 당대사 → 4. 혈당검사(공복·1시간·2시간·당부하검사). 채널에 2번 강의가 없어 1·3·4번만 있습니다. 본편 c6b(당뇨)와 짝입니다.",
    "vids": 3,
    "links": [
     {
      "t": "1.당류, 단순당, 전분, 섬유질, 탄수화물이랑 차이점?",
      "u": "https://www.youtube.com/watch?v=tVx6LVpoZVo",
      "d": "22:00"
     },
     {
      "t": "3. 인슐린과 당대사",
      "u": "https://www.youtube.com/watch?v=NUsUOLfpHeU",
      "d": "26:06"
     },
     {
      "t": "4. 혈당검사-공복혈당, 1시간혈당, 2시간혈당, 당부하검사",
      "u": "https://www.youtube.com/watch?v=dSy7a61LpCA",
      "d": "25:00"
     }
    ]
   },
   {
    "id": "d6",
    "title": "Step 6 · 세포·에너지 — 미토콘드리아",
    "memo": "미토콘드리아를 대충 쉽게 이해하기. 피로·대사 상담의 배경이 되는 1편입니다.",
    "vids": 1,
    "links": [
     {
      "t": "미토콘드리아, 대충 쉽게 이해하기",
      "u": "https://www.youtube.com/watch?v=DsbotkbCm90",
      "d": "6:48"
     }
    ]
   }
  ]
 }
];

const CUR_NOTES = {
 "b3": {
  "title": "핵심 단미 20선 & 다용 조합 13",
  "body": "<p class=\"hint\">Interactive TCM 「방제수업 시작 필수 지식」 표를 그대로 옮긴 정리입니다. <b>*</b>는 온도(온리↔해표) 비교, <b>^</b>는 방향(승·하)이 뚜렷한 약.</p>\n    <div class=\"cur-grid\">\n      <div><h5>단미 20</h5><ul>\n        <li><b>계피*</b> 온리 &lt; 해표 · 온경통락</li>\n        <li><b>육계*</b> 온리 &gt; 해표 · 온경통락</li>\n        <li><b>생강*</b> 온리 &lt; 해표 · 강기(중초)</li>\n        <li><b>건강*</b> 온리 &gt; 해표 · 강기(중초)</li>\n        <li><b>박하^</b> 해표</li>\n        <li><b>갈근</b> 해기 · 생진</li>\n        <li><b>반하*</b> 온담</li>\n        <li><b>복령</b> 이수 ≫ 건비</li>\n        <li><b>백출</b> 건비 &gt; 삼습</li>\n        <li><b>창출</b> 건비 &lt; 화습</li>\n        <li><b>백작</b> 보간혈하여 소간, 말랑말랑하게</li>\n        <li><b>당귀*</b> 보혈의 왕</li>\n        <li><b>천궁</b> 보혈 &lt; 활혈 · 가볍다, 두통</li>\n        <li><b>숙지황</b> 음의 왕, 보음정혈</li>\n        <li><b>인삼*</b> 보기의 왕 — 원기·곡기·천기</li>\n        <li><b>황기*</b> 보기 · 위기 · 생기 · 지한</li>\n        <li><b>우슬</b> 하부 인경 · 강근골 · 활혈지통</li>\n        <li><b>대황^</b> 사하 · 습열 · 활혈, 대장</li>\n        <li><b>부자*</b> 온리의 최강</li>\n        <li><b>시호^</b> 간 — 청열과 해표의 중간, 소양</li>\n      </ul></div>\n      <div><h5>다용 조합 13</h5><ul>\n        <li><b>황금·황련</b> 청열 / 건조</li>\n        <li><b>금은화·연교</b> 청열해독</li>\n        <li><b>석고·생지황</b> 청열 촉촉</li>\n        <li><b>지모·황백</b> 청열 허열</li>\n        <li><b>형개·방풍</b> 해표</li>\n        <li><b>강활·독활</b> 해표 + 거습, 관절 통증</li>\n        <li><b>두충·속단</b> 강근골, 통증</li>\n        <li><b>석고·지모</b> 위열증</li>\n        <li><b>목향·사인</b> 향사, 행기(중초)</li>\n        <li><b>산사·신곡·맥아</b> 소식(消食)</li>\n        <li><b>도인·홍화</b> 어혈</li>\n        <li><b>우슬·유향·몰약</b> 어혈, 통증</li>\n        <li><b>지유·괴화</b> 지혈</li>\n      </ul></div>\n    </div>"
 },
 "b4": {
  "title": "계지의 3가지 작용",
  "body": "<p class=\"hint\">「방제 속 계지의 역할」 노트 정리 — 하나의 본질이 처방에 따라 다른 일을 합니다.</p>\n    <ul class=\"cur-list\">\n      <li><b>해표(解表)</b> — 찬 기운을 몰아내고 땀을 낸다. <i>계지탕</i>, <i>오령산</i>(표증이 풀리지 않아 열이 나고 소변이 시원치 않을 때).</li>\n      <li><b>온리(溫裏)</b> — 중초를 따뜻하게 하고 수분 대사를 돕는다. <i>영계출감탕</i>(온화수습), <i>소건중탕</i>(중초를 데워 보함).</li>\n      <li><b>활혈(活血)</b> — 어혈을 풀고 순환을 촉진한다. <i>계지복령환</i>, <i>도핵승기탕</i>(도인과 함께).</li>\n    </ul>\n    <p class=\"warn-line\">주의 — 계지에는 쿠마린 성분이 있어 항응고제와 함께 쓰면 출혈 위험이 보고되었습니다. 약 복용 중이면 반드시 확인.</p>\n    <p class=\"hint\">계지와 육계는 장중경 시대에 구분하지 않았습니다. 잔가지(계지)는 매운맛이 강해 해표에, 굵은 가지·껍질(육계)은 단맛이 강해 온리·보양에 적합 — 절대 구분이 아니라 경향입니다.</p>"
 },
 "m2": {
  "title": "엄마 처방 8 — 구성 한눈에",
  "body": "<ul class=\"cur-list\">\n      <li><b>계지탕</b> 계지 · 생강 · 작약 · 감초 (+대추)</li>\n      <li><b>사군자탕</b> 인삼 · 백출 · 복령 · 감초</li>\n      <li><b>사물탕</b> 당귀 · 백작 · 천궁 · 지황</li>\n      <li><b>이진탕</b> 반하 · 진피 · 복령 · 감초</li>\n      <li><b>평위산</b> 창출 · 진피 · 후박 · 감초</li>\n      <li><b>육미지황환</b> 지황 · 산수유 · 산약 · 목단피 · 택사 · 복령</li>\n      <li><b>황련해독탕</b> 황련 · 황금 · 황백 · 치자</li>\n      <li><b>사역산</b> 시호 · 작약 · 지실 · 감초</li>\n    </ul>\n    <p class=\"hint\">합방 공식 — 이진탕 + 사군자탕 = 육군자탕, 사물탕 + 사군자탕 = 팔물탕. 8개에서 30처방이 갈라져 나옵니다.</p>"
 }
};
