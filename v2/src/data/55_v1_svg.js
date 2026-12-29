/* 1권 확인문제·카드(옛 그대로)가 쓰는 도식 상수 — 옛 52~59 데이터 파일에서 그대로 옮김 (2026-12-30) */
const BK_SVG_D2_CORE = '<svg class="ls-svg" viewBox="0 0 340 224" role="img" aria-label="소화효소 분비와 장 운동성 저하에서 소화불량·식욕부진·포만과 구취·피로가 갈라지는 도식">'+
  '<rect x="46" y="4" width="248" height="40" rx="11" fill="#0f766e"/>'+
  '<text x="170" y="21" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">소화효소 분비 ↓ · 장 운동성 ↓</text>'+
  '<text x="170" y="36" text-anchor="middle" font-size="11" fill="#ccfbf1">중초(中)가 화(和)하지 못한 상태</text>'+
  '<path d="M170 46 L170 62" stroke="#94a3b8" stroke-width="2"/><path d="M166 57 L170 63 L174 57" fill="#94a3b8"/>'+
  '<rect x="54" y="64" width="232" height="34" rx="9" fill="#ecfdf5" stroke="#99f6e4"/>'+
  '<text x="170" y="85" text-anchor="middle" font-size="12" font-weight="700" fill="#115e59">소화가 안 되고, 영양이 되지 않는다</text>'+
  '<path d="M170 98 L170 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M88 112 L252 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M88 112 L88 120 M252 112 L252 120" stroke="#94a3b8" stroke-width="2"/>'+
  '<rect x="4" y="122" width="160" height="46" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="22" cy="145" r="10" fill="#0f766e"/><text x="22" y="149" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">1</text>'+
  '<text x="40" y="141" font-size="12" font-weight="700" fill="#0f172a">소화불량</text>'+
  '<text x="40" y="157" font-size="10.5" fill="#475569">체하고 명치가 답답</text>'+
  '<rect x="176" y="122" width="160" height="46" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="194" cy="145" r="10" fill="#0f766e"/><text x="194" y="149" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">2</text>'+
  '<text x="212" y="141" font-size="12" font-weight="700" fill="#0f172a">식욕부진</text>'+
  '<text x="212" y="157" font-size="10.5" fill="#475569">밥맛이 없고 살이 빠짐</text>'+
  '<rect x="4" y="174" width="160" height="46" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="22" cy="197" r="10" fill="#0f766e"/><text x="22" y="201" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">3</text>'+
  '<text x="40" y="193" font-size="12" font-weight="700" fill="#0f172a">포만 · 구취</text>'+
  '<text x="40" y="209" font-size="10.5" fill="#475569">헛배가 부르고 입 냄새</text>'+
  '<rect x="176" y="174" width="160" height="46" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="194" cy="197" r="10" fill="#b45309"/><text x="194" y="201" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">4</text>'+
  '<text x="212" y="193" font-size="12" font-weight="700" fill="#0f172a">피로</text>'+
  '<text x="212" y="209" font-size="10.5" fill="#475569">기운은 있는데 몸이 무겁다</text>'+
'</svg>';
const BK_SVG_D2_ENZYME = '<svg class="ls-svg" viewBox="0 0 340 196" role="img" aria-label="소화효소 분비 감소와 위장 운동성 저하가 소화를 더디게 하고, 대화중음이 분비와 운동을 함께 올리는 도식">'+
  '<rect x="6" y="4" width="100" height="42" rx="9" fill="#ecfdf5" stroke="#99f6e4"/>'+
  '<text x="56" y="21" text-anchor="middle" font-size="11.5" font-weight="700" fill="#115e59">소화효소 · 소화액</text>'+
  '<text x="56" y="36" text-anchor="middle" font-size="11.5" font-weight="700" fill="#115e59">분비 감소</text>'+
  '<path d="M108 25 L120 25" stroke="#94a3b8" stroke-width="2"/><path d="M116 21 L123 25 L116 29" fill="#94a3b8"/>'+
  '<rect x="124" y="4" width="96" height="42" rx="9" fill="#ecfdf5" stroke="#99f6e4"/>'+
  '<text x="172" y="21" text-anchor="middle" font-size="11.5" font-weight="700" fill="#115e59">장 운동성 저하</text>'+
  '<text x="172" y="36" text-anchor="middle" font-size="11" fill="#115e59">습담이 소화관에 끼임</text>'+
  '<path d="M222 25 L234 25" stroke="#94a3b8" stroke-width="2"/><path d="M230 21 L237 25 L230 29" fill="#94a3b8"/>'+
  '<rect x="238" y="4" width="96" height="42" rx="9" fill="#f1f5f9" stroke="#e2e8f0"/>'+
  '<text x="286" y="21" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">소화가 더디고</text>'+
  '<text x="286" y="36" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">체한다</text>'+
  '<rect x="6" y="58" width="328" height="40" rx="10" fill="#0f766e"/>'+
  '<text x="170" y="75" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">대화중음 — 분비를 늘리고 운동을 함께 올린다</text>'+
  '<text x="170" y="91" text-anchor="middle" font-size="10.5" fill="#ccfbf1">소화효소제를 먹는 대신, 몸이 분비하게 만든다</text>'+
  '<path d="M170 98 L170 108" stroke="#94a3b8" stroke-width="2"/><path d="M166 104 L170 110 L174 104" fill="#94a3b8"/>'+
  '<rect x="4" y="112" width="106" height="76" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="57" y="130" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">산사육 · 맥아</text>'+
  '<text x="57" y="147" text-anchor="middle" font-size="10.5" fill="#475569">육류 · 곡물의</text>'+
  '<text x="57" y="161" text-anchor="middle" font-size="10.5" fill="#475569">소도지제</text>'+
  '<text x="57" y="178" text-anchor="middle" font-size="10.5" fill="#b45309">교재: 군약을 돕는 축</text>'+
  '<rect x="117" y="112" width="106" height="76" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="170" y="130" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">진피 · 후박 · 택사</text>'+
  '<text x="170" y="147" text-anchor="middle" font-size="10.5" fill="#475569">행기지제 · 하기제</text>'+
  '<text x="170" y="161" text-anchor="middle" font-size="10.5" fill="#475569">습담을 내린다</text>'+
  '<text x="170" y="178" text-anchor="middle" font-size="10.5" fill="#b45309">교재: 행기 · 하기</text>'+
  '<rect x="230" y="112" width="106" height="76" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="283" y="130" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">지실 · 사인</text>'+
  '<text x="283" y="147" text-anchor="middle" font-size="10.5" fill="#475569">장 운동을</text>'+
  '<text x="283" y="161" text-anchor="middle" font-size="10.5" fill="#475569">촉진한다</text>'+
  '<text x="283" y="178" text-anchor="middle" font-size="10.5" fill="#b45309">교재: 운동 촉진제</text>'+
'</svg>';
const BK_SVG_D2_VS = '<svg class="ls-svg" viewBox="0 0 340 150" role="img" aria-label="식체형 소화불량은 평위산, 특별한 원인 없이 더딘 소화는 대화중음으로 나누는 도식">'+
  '<text x="170" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">어떤 소화불량인가로 갈린다</text>'+
  '<rect x="4" y="28" width="160" height="112" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>'+
  '<text x="84" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">평위산</text>'+
  '<text x="84" y="66" text-anchor="middle" font-size="10.5" fill="#475569">과식 · 찬 음식 · 술자리</text>'+
  '<text x="84" y="84" text-anchor="middle" font-size="10.5" fill="#475569">먹은 것이 내려가지 않아</text>'+
  '<text x="84" y="101" text-anchor="middle" font-size="10.5" fill="#475569">배가 꽉 끼고</text>'+
  '<text x="84" y="118" text-anchor="middle" font-size="10.5" fill="#475569">경련성 복통 · 물설사</text>'+
  '<rect x="176" y="28" width="160" height="112" rx="10" fill="#ecfdf5" stroke="#99f6e4"/>'+
  '<text x="256" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#115e59">대화중음</text>'+
  '<text x="256" y="66" text-anchor="middle" font-size="10.5" fill="#0f766e">특별한 원인 없이</text>'+
  '<text x="256" y="84" text-anchor="middle" font-size="10.5" fill="#0f766e">소화력이 약해지고</text>'+
  '<text x="256" y="101" text-anchor="middle" font-size="10.5" fill="#0f766e">입맛이 떨어지고</text>'+
  '<text x="256" y="118" text-anchor="middle" font-size="10.5" fill="#0f766e">기운이 없다</text>'+
'</svg>';
const BK_SVG_D3_CORE = '<svg class="ls-svg" viewBox="0 0 340 224" role="img" aria-label="과식과 찬 음식으로 위 평활근이 늘어나고 수축하며 소화불량·경련성 복통·습체형 설사·부종이 생기는 도식">'+
  '<rect x="40" y="4" width="260" height="40" rx="11" fill="#0f766e"/>'+
  '<text x="170" y="21" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">과식 · 찬 음식 · 생냉물</text>'+
  '<text x="170" y="36" text-anchor="middle" font-size="11" fill="#ccfbf1">위장이 감당할 이상으로 늘어나고 차가워진다</text>'+
  '<path d="M170 46 L170 62" stroke="#94a3b8" stroke-width="2"/><path d="M166 57 L170 63 L174 57" fill="#94a3b8"/>'+
  '<rect x="26" y="64" width="288" height="34" rx="9" fill="#ecfdf5" stroke="#99f6e4"/>'+
  '<text x="170" y="85" text-anchor="middle" font-size="12" font-weight="700" fill="#115e59">평활근이 무리하고, 소화관에 습이 고인다</text>'+
  '<path d="M170 98 L170 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M88 112 L252 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M88 112 L88 120 M252 112 L252 120" stroke="#94a3b8" stroke-width="2"/>'+
  '<rect x="4" y="122" width="160" height="46" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="22" cy="145" r="10" fill="#0f766e"/><text x="22" y="149" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">1</text>'+
  '<text x="40" y="141" font-size="12" font-weight="700" fill="#0f172a">식체 · 소화불량</text>'+
  '<text x="40" y="157" font-size="10.5" fill="#475569">먹은 것이 내려가지 않음</text>'+
  '<rect x="176" y="122" width="160" height="46" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="194" cy="145" r="10" fill="#b91c1c"/><text x="194" y="149" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">2</text>'+
  '<text x="212" y="141" font-size="12" font-weight="700" fill="#0f172a">경련성 복통</text>'+
  '<text x="212" y="157" font-size="10.5" fill="#475569">뒤틀리듯 쥐어짜듯</text>'+
  '<rect x="4" y="174" width="160" height="46" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="22" cy="197" r="10" fill="#0f766e"/><text x="22" y="201" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">3</text>'+
  '<text x="40" y="193" font-size="12" font-weight="700" fill="#0f172a">습체형 설사</text>'+
  '<text x="40" y="209" font-size="10.5" fill="#475569">배가 사르르 아프며 물설사</text>'+
  '<rect x="176" y="174" width="160" height="46" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="194" cy="197" r="10" fill="#0f766e"/><text x="194" y="201" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">4</text>'+
  '<text x="212" y="193" font-size="12" font-weight="700" fill="#0f172a">부종 · 임신부종</text>'+
  '<text x="212" y="209" font-size="10.5" fill="#475569">습이 전신으로 번진 때</text>'+
'</svg>';
const BK_SVG_D3_DAMP = '<svg class="ls-svg" viewBox="0 0 340 150" role="img" aria-label="창출과 진피가 소화관의 과다한 수분을 제거해 설사와 부종을 줄이는 도식">'+
  '<text x="170" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">평위산이 물을 빼는 자리</text>'+
  '<rect x="4" y="30" width="156" height="104" rx="10" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="82" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#115e59">창출 (군약)</text>'+
  '<text x="82" y="72" text-anchor="middle" font-size="10.5" fill="#475569">소화관 운동성을 올리며</text>'+
  '<text x="82" y="88" text-anchor="middle" font-size="10.5" fill="#475569">울체된 습을 제거</text>'+
  '<text x="82" y="108" text-anchor="middle" font-size="10.5" fill="#b45309">제습 · 소도 작용</text>'+
  '<text x="82" y="124" text-anchor="middle" font-size="10" fill="#64748b">교재: 군약인 창출이</text>'+
  '<rect x="180" y="30" width="156" height="104" rx="10" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="258" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#115e59">진피 · 후박 · 감초</text>'+
  '<text x="258" y="72" text-anchor="middle" font-size="10.5" fill="#475569">소화판 내의 약간의</text>'+
  '<text x="258" y="88" text-anchor="middle" font-size="10.5" fill="#475569">수분을 제거해 건위</text>'+
  '<text x="258" y="108" text-anchor="middle" font-size="10.5" fill="#b45309">거담 · 건위 · 보조</text>'+
  '<text x="258" y="124" text-anchor="middle" font-size="10" fill="#64748b">교재: 설사를 멈추는 보조역</text>'+
'</svg>';
const BK_SVG_D3_SPASM = '<svg class="ls-svg" viewBox="0 0 340 186" role="img" aria-label="위장이 감당 이상으로 늘어나 평활근이 무리하고 급격히 수축해 경련성 통증이 생기는 도식">'+
  '<rect x="20" y="4" width="300" height="32" rx="8" fill="#f1f5f9" stroke="#e2e8f0"/>'+
  '<text x="170" y="25" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">음식을 많이 먹어 위장이 감당 이상으로 늘어난다</text>'+
  '<path d="M170 36 L170 48" stroke="#94a3b8" stroke-width="2"/><path d="M166 43 L170 49 L174 43" fill="#94a3b8"/>'+
  '<rect x="20" y="50" width="300" height="32" rx="8" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="170" y="71" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">위 평활근이 무리를 받는다</text>'+
  '<path d="M170 82 L170 94" stroke="#94a3b8" stroke-width="2"/><path d="M166 89 L170 95 L174 89" fill="#94a3b8"/>'+
  '<rect x="20" y="96" width="300" height="32" rx="8" fill="#fef2f2" stroke="#fecaca"/>'+
  '<text x="170" y="117" text-anchor="middle" font-size="12" font-weight="700" fill="#b91c1c">본래 모습으로 돌아가려 급격히 수축</text>'+
  '<path d="M170 128 L170 140" stroke="#b91c1c" stroke-width="2"/><path d="M166 135 L170 141 L174 135" fill="#b91c1c"/>'+
  '<rect x="20" y="142" width="300" height="38" rx="8" fill="#0f766e"/>'+
  '<text x="170" y="159" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">경련성 통증 — 뒤틀리듯, 간헐적 또는 지속적</text>'+
  '<text x="170" y="174" text-anchor="middle" font-size="10.5" fill="#ccfbf1">평위산은 급격한 수축 없이 자연스럽게 회복시킨다</text>'+
'</svg>';
const BK_SVG_D4_CORE = '<svg class="ls-svg" viewBox="0 0 340 232" role="img" aria-label="대장에 대변이 적체되어 하복포만·구토와 복통·두중과 항강·광증이 생기는 도식">'+
  '<rect x="36" y="4" width="268" height="40" rx="11" fill="#0f766e"/>'+
  '<text x="170" y="21" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">대장에 대변이 적체된다</text>'+
  '<text x="170" y="36" text-anchor="middle" font-size="11" fill="#ccfbf1">열이 많거나 열병 뒤 체액이 줄어 굳는다</text>'+
  '<path d="M170 46 L170 60" stroke="#94a3b8" stroke-width="2"/><path d="M166 55 L170 61 L174 55" fill="#94a3b8"/>'+
  '<rect x="20" y="62" width="300" height="34" rx="9" fill="#ecfdf5" stroke="#99f6e4"/>'+
  '<text x="170" y="83" text-anchor="middle" font-size="12" font-weight="700" fill="#115e59">가스가 차고, 대장의 압력이 오른다</text>'+
  '<path d="M170 96 L170 110" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M85 110 L255 110" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M85 110 L85 118 M170 110 L170 118 M255 110 L255 118" stroke="#94a3b8" stroke-width="2"/>'+
  '<rect x="4" y="120" width="104" height="48" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="20" cy="144" r="10" fill="#0f766e"/><text x="20" y="148" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">1</text>'+
  '<text x="36" y="140" font-size="11.5" font-weight="700" fill="#0f172a">하복포만</text>'+
  '<text x="36" y="156" font-size="10" fill="#475569">북처럼 부풀고</text>'+
  '<text x="36" y="167" font-size="10" fill="#475569">구토·복통</text>'+
  '<rect x="116" y="120" width="104" height="48" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="132" cy="144" r="10" fill="#0f766e"/><text x="132" y="148" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">2</text>'+
  '<text x="148" y="140" font-size="11.5" font-weight="700" fill="#0f172a">두중 · 항강</text>'+
  '<text x="148" y="156" font-size="10" fill="#475569">대장 긴장이</text>'+
  '<text x="148" y="167" font-size="10" fill="#475569">뇌 순환에 영향</text>'+
  '<rect x="228" y="120" width="108" height="48" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="244" cy="144" r="10" fill="#b91c1c"/><text x="244" y="148" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">3</text>'+
  '<text x="260" y="140" font-size="11.5" font-weight="700" fill="#0f172a">광증</text>'+
  '<text x="260" y="156" font-size="10" fill="#475569">열과 압력이</text>'+
  '<text x="260" y="167" font-size="10" fill="#475569">뇌까지</text>'+
  '<rect x="4" y="178" width="332" height="46" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>'+
  '<text x="170" y="196" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">배변만 시키면 세 증상이 함께 풀린다</text>'+
  '<text x="170" y="213" text-anchor="middle" font-size="10.5" fill="#475569">소승기탕 — 대황 군약 · 후박 · 지실 / 더 완고하면 대승기탕(소승기탕+망초)</text>'+
'</svg>';
const BK_SVG_D4_VS = '<svg class="ls-svg" viewBox="0 0 340 160" role="img" aria-label="소승기탕과 대승기탕의 차이를 망초 한 가지로 설명하는 도식">'+
  '<text x="170" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">한 가지가 갈린다 — 망초</text>'+
  '<rect x="4" y="30" width="160" height="112" rx="10" fill="#ecfdf5" stroke="#99f6e4"/>'+
  '<text x="84" y="52" text-anchor="middle" font-size="12.5" font-weight="700" fill="#115e59">소승기탕</text>'+
  '<text x="84" y="72" text-anchor="middle" font-size="10.5" fill="#0f766e">대황 · 후박 · 지실</text>'+
  '<text x="84" y="92" text-anchor="middle" font-size="10.5" fill="#475569">일시적·완고한 변비</text>'+
  '<text x="84" y="108" text-anchor="middle" font-size="10.5" fill="#475569">열이 그리 심하지 않고</text>'+
  '<text x="84" y="124" text-anchor="middle" font-size="10.5" fill="#475569">체력이 건실할 때</text>'+
  '<rect x="176" y="30" width="160" height="112" rx="10" fill="#fef2f2" stroke="#fecaca"/>'+
  '<text x="256" y="52" text-anchor="middle" font-size="12.5" font-weight="700" fill="#b91c1c">대승기탕</text>'+
  '<text x="256" y="72" text-anchor="middle" font-size="10.5" fill="#7f1d1d">소승기탕 + 망초</text>'+
  '<text x="256" y="92" text-anchor="middle" font-size="10.5" fill="#475569">증세가 더 완고하거나</text>'+
  '<text x="256" y="108" text-anchor="middle" font-size="10.5" fill="#475569">열실이 심할 때</text>'+
  '<text x="256" y="124" text-anchor="middle" font-size="10.5" fill="#475569">광증·고열 경련</text>'+
'</svg>';
const BK_SVG_D5_CORE = '<svg class="ls-svg" viewBox="0 0 340 248" role="img" aria-label="피부의 열이 부족한 상태에서 추위·신냉·허냉성 통증·자한과 상충·허증 감기가 갈라지는 도식">'+
  '<rect x="34" y="4" width="272" height="42" rx="11" fill="#0f766e"/>'+
  '<text x="170" y="21" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">피부 쪽의 열(열에너지)이 부족하다</text>'+
  '<text x="170" y="37" text-anchor="middle" font-size="11" fill="#ccfbf1">피부가 열고 연약해 바람에 열을 빼앗긴다</text>'+
  '<path d="M170 46 L170 62" stroke="#94a3b8" stroke-width="2"/><path d="M166 57 L170 63 L174 57" fill="#94a3b8"/>'+
  '<rect x="20" y="64" width="300" height="34" rx="9" fill="#ecfdf5" stroke="#99f6e4"/>'+
  '<text x="170" y="85" text-anchor="middle" font-size="12" font-weight="700" fill="#115e59">몸이 긴장하고, 열을 순간적으로 몰아 보낸다</text>'+
  '<path d="M170 98 L170 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M85 112 L255 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M85 112 L85 120 M170 112 L170 120 M255 112 L255 120" stroke="#94a3b8" stroke-width="2"/>'+
  '<rect x="4" y="122" width="104" height="56" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="20" cy="140" r="10" fill="#0f766e"/><text x="20" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">1</text>'+
  '<text x="36" y="136" font-size="11.5" font-weight="700" fill="#0f172a">추위·신냉</text>'+
  '<text x="36" y="152" font-size="10" fill="#475569">수족냉 · 바람</text>'+
  '<text x="36" y="164" font-size="10" fill="#475569">싫음</text>'+
  '<rect x="116" y="122" width="104" height="56" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="132" cy="140" r="10" fill="#b91c1c"/><text x="132" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">2</text>'+
  '<text x="148" y="136" font-size="11.5" font-weight="700" fill="#0f172a">허냉성 통증</text>'+
  '<text x="148" y="152" font-size="10" fill="#475569">견통 · 두통</text>'+
  '<text x="148" y="164" font-size="10" fill="#475569">복통</text>'+
  '<rect x="228" y="122" width="108" height="56" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="244" cy="140" r="10" fill="#b45309"/><text x="244" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">3</text>'+
  '<text x="260" y="136" font-size="11.5" font-weight="700" fill="#0f172a">자한·상충</text>'+
  '<text x="260" y="152" font-size="10" fill="#475569">소나기 땀</text>'+
  '<text x="260" y="164" font-size="10" fill="#475569">얼굴로 후끈</text>'+
  '<rect x="4" y="184" width="332" height="58" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>'+
  '<text x="170" y="202" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">④ 감기 — 피부가 열고 연약한 사람의 허증 감기</text>'+
  '<text x="170" y="219" text-anchor="middle" font-size="10.5" fill="#475569">맑은 콧물 · 코막힘 · 오한 · 오풍 · 발열 · 피부 시림</text>'+
  '<text x="170" y="234" text-anchor="middle" font-size="10.5" fill="#0f766e">계지탕은 온열제이자 말초혈관을 늘리는 강심제 역할을 한다</text>'+
'</svg>';
const BK_SVG_D5_DOSE = '<svg class="ls-svg" viewBox="0 0 340 150" role="img" aria-label="계지탕을 5배량으로 지은 치험례의 용량을 보여 주는 도식">'+
  '<text x="4" y="18" font-size="11.5" fill="#64748b">치험례 1-1 · 5배량 10첩 (20일분)</text>'+
  '<rect x="4" y="28" width="332" height="26" rx="6" fill="#ecfdf5" stroke="#99f6e4"/>'+
  '<text x="14" y="46" font-size="12" font-weight="700" fill="#115e59">육계 10돈</text>'+
  '<text x="120" y="46" font-size="11" fill="#475569">작약 · 건강 · 감초 각 5돈</text>'+
  '<text x="248" y="46" font-size="11" fill="#475569">원육 6돈</text>'+
  '<text x="4" y="78" font-size="11.5" fill="#64748b">교재가 밝힌 처방의 성질</text>'+
  '<rect x="4" y="88" width="160" height="52" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="84" y="106" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">온열제</text>'+
  '<text x="84" y="122" text-anchor="middle" font-size="10.5" fill="#475569">몸을 따뜻하게 덥힌다</text>'+
  '<rect x="176" y="88" width="160" height="52" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<text x="256" y="106" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">강심제 역할</text>'+
  '<text x="256" y="122" text-anchor="middle" font-size="10.5" fill="#475569">말초혈관까지 혈액 증가</text>'+
'</svg>';
const BK_SVG_D6_CORE = '<svg class="ls-svg" viewBox="0 0 340 236" role="img" aria-label="열에너지 부족에서 복냉·설사, 시림과 통증, 한냉성 질환, 신강직이 갈라지는 도식">'+
  '<rect x="40" y="4" width="260" height="42" rx="11" fill="#0f766e"/>'+
  '<text x="170" y="21" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">열에너지가 매우 부족하다</text>'+
  '<text x="170" y="37" text-anchor="middle" font-size="11" fill="#ccfbf1">배가 얼음처럼 차고, 몸이 시리다</text>'+
  '<path d="M170 46 L170 62" stroke="#94a3b8" stroke-width="2"/><path d="M166 57 L170 63 L174 57" fill="#94a3b8"/>'+
  '<rect x="20" y="64" width="300" height="34" rx="9" fill="#ecfdf5" stroke="#99f6e4"/>'+
  '<text x="170" y="85" text-anchor="middle" font-size="12" font-weight="700" fill="#115e59">소화기가 차가워지고, 혈관이 수축한다</text>'+
  '<path d="M170 98 L170 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M85 112 L255 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M85 112 L85 120 M170 112 L170 120 M255 112 L255 120" stroke="#94a3b8" stroke-width="2"/>'+
  '<rect x="4" y="122" width="104" height="56" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="20" cy="140" r="10" fill="#0f766e"/><text x="20" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">1</text>'+
  '<text x="36" y="136" font-size="11.5" font-weight="700" fill="#0f172a">복냉·설사</text>'+
  '<text x="36" y="152" font-size="10" fill="#475569">배가 차서 아프고</text>'+
  '<text x="36" y="164" font-size="10" fill="#475569">무른 변</text>'+
  '<rect x="116" y="122" width="104" height="56" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="132" cy="140" r="10" fill="#b91c1c"/><text x="132" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">2</text>'+
  '<text x="148" y="136" font-size="11.5" font-weight="700" fill="#0f172a">시림·통증</text>'+
  '<text x="148" y="152" font-size="10" fill="#475569">경직되며</text>'+
  '<text x="148" y="164" font-size="10" fill="#475569">쥐어짜듯 아픔</text>'+
  '<rect x="228" y="122" width="108" height="56" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="244" cy="140" r="10" fill="#b45309"/><text x="244" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">3</text>'+
  '<text x="260" y="136" font-size="11.5" font-weight="700" fill="#0f172a">한냉성 질환</text>'+
  '<text x="260" y="152" font-size="10" fill="#475569">냉방병 · 한냉성</text>'+
  '<text x="260" y="164" font-size="10" fill="#475569">두드러기</text>'+
  '<rect x="4" y="186" width="332" height="46" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>'+
  '<text x="170" y="204" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">④ 신강직(身强直) — 몸이 뻣뻣하게 굳는다</text>'+
  '<text x="170" y="221" text-anchor="middle" font-size="10.5" fill="#475569">찬 곳에 오래 있어 결리는 것도 같은 자리 · 구금(口噤)에도</text>'+
'</svg>';
const BK_SVG_D7_CORE = '<svg class="ls-svg" viewBox="0 0 340 238" role="img" aria-label="열이 넘칠 때 고열·다음과 설건·다한과 맥홍대·과잉행동과 섬어가 나타나는 도식">'+
  '<rect x="46" y="4" width="248" height="42" rx="11" fill="#b91c1c"/>'+
  '<text x="170" y="21" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">몸에 열이 넘친다</text>'+
  '<text x="170" y="37" text-anchor="middle" font-size="11" fill="#fee2e2">원인 불명의 고열 · 열실(熱實)</text>'+
  '<path d="M170 46 L170 62" stroke="#94a3b8" stroke-width="2"/><path d="M166 57 L170 63 L174 57" fill="#94a3b8"/>'+
  '<rect x="16" y="64" width="308" height="34" rx="9" fill="#fef2f2" stroke="#fecaca"/>'+
  '<text x="170" y="85" text-anchor="middle" font-size="12" font-weight="700" fill="#b91c1c">대사가 늘고, 체열을 밖으로 내보내려 한다</text>'+
  '<path d="M170 98 L170 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M85 112 L255 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M85 112 L85 120 M170 112 L170 120 M255 112 L255 120" stroke="#94a3b8" stroke-width="2"/>'+
  '<rect x="4" y="122" width="104" height="56" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="20" cy="140" r="10" fill="#b91c1c"/><text x="20" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">1</text>'+
  '<text x="36" y="136" font-size="11.5" font-weight="700" fill="#0f172a">고열·두통</text>'+
  '<text x="36" y="152" font-size="10" fill="#475569">열이 식히기를</text>'+
  '<text x="36" y="164" font-size="10" fill="#475569">기다린다</text>'+
  '<rect x="116" y="122" width="104" height="56" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="132" cy="140" r="10" fill="#b45309"/><text x="132" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">2</text>'+
  '<text x="148" y="136" font-size="11.5" font-weight="700" fill="#0f172a">다음·설건</text>'+
  '<text x="148" y="152" font-size="10" fill="#475569">찬물을 바가지로</text>'+
  '<text x="148" y="164" font-size="10" fill="#475569">혀가 마름</text>'+
  '<rect x="228" y="122" width="108" height="56" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="244" cy="140" r="10" fill="#b45309"/><text x="244" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">3</text>'+
  '<text x="260" y="136" font-size="11.5" font-weight="700" fill="#0f172a">다한·맥홍대</text>'+
  '<text x="260" y="152" font-size="10" fill="#475569">땀으로 열을</text>'+
  '<text x="260" y="164" font-size="10" fill="#475569">배출</text>'+
  '<rect x="4" y="186" width="332" height="48" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>'+
  '<text x="170" y="204" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">④ 과잉행동 · 섬어 · 광증</text>'+
  '<text x="170" y="221" text-anchor="middle" font-size="10.5" fill="#475569">뇌신경 흥분 — 지칠 줄 모르고, 심하면 헛소리와 광증</text>'+
'</svg>';
const BK_SVG_D8_CORE = '<svg class="ls-svg" viewBox="0 0 340 232" role="img" aria-label="열로 혈관이 충혈되어 충혈과 궤양, 피부염과 발진, 두통, 치통이 생기는 도식">'+
  '<rect x="40" y="4" width="260" height="42" rx="11" fill="#b91c1c"/>'+
  '<text x="170" y="21" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">열이 많으면서 혈관이 충혈된다</text>'+
  '<text x="170" y="37" text-anchor="middle" font-size="11" fill="#fee2e2">모세혈관이 확장되어 국소가 선홍색</text>'+
  '<path d="M170 46 L170 62" stroke="#94a3b8" stroke-width="2"/><path d="M166 57 L170 63 L174 57" fill="#94a3b8"/>'+
  '<rect x="16" y="64" width="308" height="34" rx="9" fill="#fef2f2" stroke="#fecaca"/>'+
  '<text x="170" y="85" text-anchor="middle" font-size="12" font-weight="700" fill="#b91c1c">압력이 커지고, 염증과 출혈이 따라온다</text>'+
  '<path d="M170 98 L170 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M85 112 L255 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M85 112 L85 120 M170 112 L170 120 M255 112 L255 120" stroke="#94a3b8" stroke-width="2"/>'+
  '<rect x="4" y="122" width="104" height="56" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="20" cy="140" r="10" fill="#b91c1c"/><text x="20" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">1</text>'+
  '<text x="36" y="136" font-size="11.5" font-weight="700" fill="#0f172a">충혈·궤양</text>'+
  '<text x="36" y="152" font-size="10" fill="#475569">눈이 붉고</text>'+
  '<text x="36" y="164" font-size="10" fill="#475569">출혈까지</text>'+
  '<rect x="116" y="122" width="104" height="56" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="132" cy="140" r="10" fill="#b45309"/><text x="132" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">2</text>'+
  '<text x="148" y="136" font-size="11.5" font-weight="700" fill="#0f172a">피부염·발진</text>'+
  '<text x="148" y="152" font-size="10" fill="#475569">붉어지고</text>'+
  '<text x="148" y="164" font-size="10" fill="#475569">가렵다</text>'+
  '<rect x="228" y="122" width="108" height="56" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="244" cy="140" r="10" fill="#0f766e"/><text x="244" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">3</text>'+
  '<text x="260" y="136" font-size="11.5" font-weight="700" fill="#0f172a">발열성 두통</text>'+
  '<text x="260" y="152" font-size="10" fill="#475569">붉은 얼굴과</text>'+
  '<text x="260" y="164" font-size="10" fill="#475569">충혈된 눈</text>'+
  '<rect x="4" y="186" width="332" height="44" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>'+
  '<text x="170" y="204" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">④ 치통 — 잇몸(근육 아닌 곳)의 충혈</text>'+
  '<text x="170" y="220" text-anchor="middle" font-size="10.5" fill="#475569">혈액 순환이 잘 이루어지지 않아 붓고 쑤신다</text>'+
'</svg>';
const BK_SVG_D9_CORE = '<svg class="ls-svg" viewBox="0 0 340 236" role="img" aria-label="한열왕래와 흉협고만에서 두통·감기·구고와 구건·식욕부진이 갈라지는 도식">'+
  '<rect x="34" y="4" width="272" height="42" rx="11" fill="#0f766e"/>'+
  '<text x="170" y="21" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">열이 났다 추웠다 — 한열왕래</text>'+
  '<text x="170" y="37" text-anchor="middle" font-size="11" fill="#ccfbf1">간·신장 등에 바이러스 감염이 생겼을 때</text>'+
  '<path d="M170 46 L170 62" stroke="#94a3b8" stroke-width="2"/><path d="M166 57 L170 63 L174 57" fill="#94a3b8"/>'+
  '<rect x="16" y="64" width="308" height="34" rx="9" fill="#ecfdf5" stroke="#99f6e4"/>'+
  '<text x="170" y="85" text-anchor="middle" font-size="12" font-weight="700" fill="#115e59">몸이 병변을 감싸며 옆구리가 단단해진다 — 흉협고만</text>'+
  '<path d="M170 98 L170 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M85 112 L255 112" stroke="#94a3b8" stroke-width="2"/>'+
  '<path d="M85 112 L85 120 M170 112 L170 120 M255 112 L255 120" stroke="#94a3b8" stroke-width="2"/>'+
  '<rect x="4" y="122" width="104" height="56" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="20" cy="140" r="10" fill="#0f766e"/><text x="20" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">1</text>'+
  '<text x="36" y="136" font-size="11.5" font-weight="700" fill="#0f172a">두통</text>'+
  '<text x="36" y="152" font-size="10" fill="#475569">국소적으로</text>'+
  '<text x="36" y="164" font-size="10" fill="#475569">열이 몰려</text>'+
  '<rect x="116" y="122" width="104" height="56" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="132" cy="140" r="10" fill="#b45309"/><text x="132" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">2</text>'+
  '<text x="148" y="136" font-size="11.5" font-weight="700" fill="#0f172a">감기</text>'+
  '<text x="148" y="152" font-size="10" fill="#475569">오래가는</text>'+
  '<text x="148" y="164" font-size="10" fill="#475569">한열왕래형</text>'+
  '<rect x="228" y="122" width="108" height="56" rx="9" fill="#ffffff" stroke="#e2e8f0"/>'+
  '<circle cx="244" cy="140" r="10" fill="#b91c1c"/><text x="244" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">3</text>'+
  '<text x="260" y="136" font-size="11.5" font-weight="700" fill="#0f172a">구고·구건</text>'+
  '<text x="260" y="152" font-size="10" fill="#475569">입이 쓰고</text>'+
  '<text x="260" y="164" font-size="10" fill="#475569">바짝 마름</text>'+
  '<rect x="4" y="186" width="332" height="44" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>'+
  '<text x="170" y="204" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">④ 식욕부진 — 소화기 문제가 아니라 신경성</text>'+
  '<text x="170" y="220" text-anchor="middle" font-size="10.5" fill="#475569">흉협고만만 보고도 시호제를 쓴다</text>'+
'</svg>';
