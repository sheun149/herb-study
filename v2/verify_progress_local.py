#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — 완료·회독·공부 기록 로컬 검증 (2026-12-18).

· 홈 오늘 요약 띠 · 기록 탭(히트맵·날짜 탭 타임라인·회독 현황 표)
· 커리큘럼 회독 표시: 오른쪽 끝 · 박스(배경/테두리/그림자) 없음 · 390/360 겹침·넘침 0
· 교재 완료 버튼(확인 문제와 상관없이) → 교재 +1독 · 기록
· 마지막 카드 `오늘 공부 완료` → 카드 +1독 · 기록
· 한의학 강의 스텝 완료(교재/카드) · 되돌리기 · 예전 localStorage 하위 호환
사용: python3 v2/verify_progress_local.py
"""
import os, sys, re, time, datetime
os.environ['LD_LIBRARY_PATH'] = '/workspace/.libs:/workspace/.chromedeps/lib' + (':' + os.environ['LD_LIBRARY_PATH'] if os.environ.get('LD_LIBRARY_PATH') else '')
from playwright.sync_api import sync_playwright

EXE = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
ARGS = ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--single-process', '--no-zygote']
HTML = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), 'index.html'))
fails = []
def chk(name, cond, extra=''):
    print(('PASS ' if cond else 'FAIL ') + name + ((' — ' + str(extra)) if extra != '' else ''))
    if not cond: fails.append(name)

SEED = {
    'v': 1,
    'cur': {
        'p01': {'done': True, 'reads': {'book': 2, 'card': 1}, 'at': '2026-12-17'},
        'p03': {'done': True, 'reads': {'book': 1, 'card': 2}, 'at': '2026-12-18'},
        'p04': {'done': True, 'reads': {'book': 1, 'card': 0}, 'at': '2026-12-18'},
        'b0-1': {'done': True, 'reads': {'book': 1, 'card': 1}, 'at': '2026-12-18'},
        'b0-2': {'done': True, 'reads': {'book': 1, 'card': 0}, 'at': '2026-12-18'},
    },
    'log': {
        '2026-12-17': [
            {'t': '20:10', 'pillar': 'rx', 'id': 'p01', 'mode': 'book', 'mins': 18, 'cards': 0, 'pages': 0, 'readNo': 1},
            {'t': '20:35', 'pillar': 'rx', 'id': 'p01', 'mode': 'card', 'mins': 12, 'cards': 24, 'pages': 0, 'readNo': 1},
        ],
        '2026-12-18': [
            {'t': '07:50', 'pillar': 'yt', 'id': 'b0-1', 'mode': 'card', 'mins': 8, 'cards': 22, 'pages': 0, 'readNo': 1},
            {'t': '08:40', 'pillar': 'rx', 'id': 'p03', 'mode': 'book', 'mins': 21, 'cards': 0, 'pages': 0, 'readNo': 1},
            {'t': '09:05', 'pillar': 'rx', 'id': 'p03', 'mode': 'card', 'mins': 14, 'cards': 21, 'pages': 0, 'readNo': 2},
        ],
    },
}

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE, args=ARGS)
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', timezone_id='Asia/Seoul')
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)

    def fresh(state=None, extra=None):
        pg.goto(HTML, wait_until='load'); pg.wait_for_timeout(300)
        pg.evaluate("""(a)=>{ localStorage.clear(); if(a && a.state) localStorage.setItem('herb-study-v2', JSON.stringify(a.state));
            if(a && a.extra) Object.keys(a.extra).forEach(k=>localStorage.setItem(k, a.extra[k])); }""",
            {'state': state, 'extra': extra or {}})
        pg.reload(wait_until='load'); pg.wait_for_timeout(450)

    def nav(h, ms=500):
        pg.evaluate("(h)=>{ location.hash = h; }", h); pg.wait_for_timeout(ms)

    TO_LAST = """()=>{const f=document.getElementById('ycFeed'); if(!f) return; f.style.scrollBehavior='auto';
        const n=document.querySelectorAll('.yc-slide').length; f.scrollTop=(n-1)*f.clientHeight; f.dispatchEvent(new Event('scroll')); return n;}"""

    # ────────────────────────────────────────────────────────
    print('── 1. 하위 호환 (예전 완료 기록 · 카드 localStorage) ──')
    legacy = {'v': 1, 'cur': {'p01': {'done': True, 'at': '2026-12-10'}, 'b0-1': {'done': True, 'at': '2026-12-12', 'gate': [0, 0, 0]}},
              'studyDates': ['2026-12-10', '2026-12-12']}
    fresh(legacy, {'hs-card-v2-b0-1': '{"pos":2,"xp":100,"combo":1,"done":{"0":1},"ans":{"1":0},"mk":{}}',
                   'hs-book-card-p01': '{"pos":1,"xp":40,"combo":0,"done":{"0":1},"ans":{},"mk":{}}'})
    nav('#/b/cur')
    r = pg.evaluate("()=>{const e=document.querySelector('.bk-rx[data-id=\"p01\"] .bk-rx-r'); return e? e.innerText.replace(/\\s+/g,' ').trim():''}")
    chk('예전 완료 p01 → 교재 1독으로 이어 받음', r == '교재 1독', r)
    chk('예전 done 은 그대로 유지', pg.evaluate("()=>!!(S.cur.p01&&S.cur.p01.done)") is True)
    chk('studyDates 유지', pg.evaluate("()=>S.studyDates.length") == 2)
    nav('#/yt/cur')
    r = pg.evaluate("()=>{const rows=[...document.querySelectorAll('.yt-step')]; const e=rows.find(x=>x.querySelector('[data-id=\"b0-1\"]')); return e? e.innerText.replace(/\\s+/g,' ').trim():''}")
    chk('예전 완료 b0-1 → 교재 1독', '교재 1독' in (r or ''), (r or '')[:80])
    nav('#/yc/b0-1', 1100)
    chk('유튜브 카드 진도 hs-card-v2-b0-1 유지', pg.evaluate("()=>{try{const o=JSON.parse(localStorage.getItem('hs-card-v2-b0-1')); return !!(o&&o.done&&o.done['0']&&o.xp>=100)}catch(e){return false}}") is True)
    chk('유튜브 카드 22장 그대로', pg.evaluate("()=>document.querySelectorAll('.yc-card').length") == 22)
    nn = pg.evaluate(TO_LAST); pg.wait_for_timeout(700)
    chk('예전 완료 카드 22장 → 마지막 장으로', nn == 22, nn)
    chk('마지막 장 독 버튼이 오늘 공부 완료', '오늘 공부 완료' in (pg.evaluate("()=>document.getElementById('ycFinish').innerText") or ''))

    # ────────────────────────────────────────────────────────
    print('\n── 2. 홈 · 기록 탭 (시드 데이터) ──')
    fresh(SEED)
    strip = pg.evaluate("()=>{const e=document.querySelector('.rd-strip'); return e? e.innerText.replace(/\\s+/g,' ').trim():''}")
    chk('홈 상단 오늘 요약 띠 — 오늘 3강 · 43분', '오늘 3강 · 43분' in strip, strip)
    chk('오늘 요약 띠 — 이번 주 2일 · 1시간 13분', ('이번 주 2일' in strip) and ('1시간 13분' in strip), strip)
    chk('공부 기록 버튼', '공부 기록' in strip)
    chk('하단 내비 5탭 (기록 포함)', pg.evaluate("()=>[...document.querySelectorAll('#nav a')].map(a=>a.innerText.trim().split('\\n').pop())") == ['공부', '본초', '처방', '기록', '참고'])
    pg.click('.rd-strip'); pg.wait_for_timeout(500)
    chk('요약 띠 누르면 #/record', pg.evaluate("()=>location.hash") == '#/record')
    rec = pg.evaluate("()=>document.querySelector('#view').innerText")
    chk('기록 헤더 — 2026년 12월 · 2일 · 5강', ('2026년 12월' in rec) and ('2일 · 5강' in rec), rec[:120].replace('\n', ' '))
    chk('12월 누적 1시간 13분', '1시간 13분' in rec)
    cells = pg.evaluate("()=>document.querySelectorAll('.rd-heat-grid .rd-cell').length")
    chk('히트맵 셀 7의 배수 (7열)', cells > 28 and cells % 7 == 0, cells)
    heat = pg.evaluate("""()=>{const t=document.querySelector('.rd-cell.today'), o=document.querySelector('.rd-cell[data-date="2026-12-17"]');
        return {today:t?t.className:'', tt:t?t.innerText.replace(/\\s+/g,' '):'', o:o?o.className:'', ot:o?o.innerText.replace(/\\s+/g,' '):''};}""")
    chk('오늘 셀 43분 · lv4 · today', 'today' in heat['today'] and 'lv4' in heat['today'] and '43분' in heat['tt'], heat)
    chk('17일 셀 30분 · lv3', 'lv3' in heat['o'] and '30분' in heat['ot'], heat)
    tl = pg.evaluate("()=>document.getElementById('rdTimeline').innerText.replace(/\\s+/g,' ')")
    chk('타임라인 오늘 — 3강 · 43분', ('12월 18일 금요일' in tl) and ('3강 · 43분' in tl), tl[:100])
    chk('타임라인 오늘 — 30처방 03 평위산 교재 1독', ('30처방' in tl) and ('03 평위산 · 교재' in tl) and ('교재 1독' in tl))
    chk('타임라인 오늘 — 카드 21장 카드 2독 14분', ('03 평위산 · 카드' in tl) and ('카드 21장' in tl) and ('카드 2독' in tl) and ('14분' in tl))
    chk('타임라인 오늘 — 한의학 강의 Step 1 카드 1독 8분', ('한의학 강의' in tl) and ('Step 1 음양·오행·오장의 뼈대 · 카드' in tl) and ('8분' in tl))
    rt = pg.evaluate("()=>document.getElementById('rdReadTable').innerText.replace(/\\s+/g,' ')")
    chk('회독 표 — 01 보중익기탕 교재 2독 카드 1독', ('01 보중익기탕' in rt) and ('교재 2독' in rt) and ('카드 1독' in rt))
    chk('회독 표 — 04 소승기탕 카드 0독', ('04 소승기탕' in rt) and ('카드 0독' in rt), rt[:200])
    chk('회독 표 — Step 1 음양·오행·오장의 뼈대 교재 1독 카드 1독', ('Step 1 음양·오행·오장의 뼈대' in rt) and ('Step 2 정기신혈과 오장의 순환' in rt))
    # 날짜 탭 → 그날 타임라인
    pg.click('.rd-cell[data-date="2026-12-17"]'); pg.wait_for_timeout(400)
    tl2 = pg.evaluate("()=>document.getElementById('rdTimeline').innerText.replace(/\\s+/g,' ')")
    chk('17일 셀 탭 → 타임라인 12월 17일 목요일 2강 · 30분', ('12월 17일 목요일' in tl2) and ('2강 · 30분' in tl2), tl2[:120])
    chk('17일 셀 탭 → 01 보중익기탕 교재/카드 보임', ('01 보중익기탕 · 교재' in tl2) and ('01 보중익기탕 · 카드' in tl2) and ('카드 24장' in tl2))
    chk('선택 셀에 sel 테두리', pg.evaluate("()=>document.querySelector('.rd-cell[data-date=\"2026-12-17\"]').classList.contains('sel')") is True)
    pg.click('.rd-cell[data-date="2026-12-16"]'); pg.wait_for_timeout(350)
    chk('기록 없는 날 탭 → 안내 문구', '이 날은 공부 기록이 없어요' in pg.evaluate("()=>document.getElementById('rdTimeline').innerText"))
    pg.click('.rd-cell[data-date="2026-12-18"]'); pg.wait_for_timeout(350)
    chk('오늘 셀로 복귀', '12월 18일 금요일' in pg.evaluate("()=>document.getElementById('rdTimeline').innerText"))

    # ────────────────────────────────────────────────────────
    print('\n── 3. 커리큘럼 회독 표시 — 오른쪽 끝 · 박스 없음 ──')
    for w, h in ((390, 844), (360, 800)):
        pg.set_viewport_size({'width': w, 'height': h})
        fresh(SEED); nav('#/b/cur', 500)
        g = pg.evaluate("""()=>{
          const row=document.querySelector('.bk-rx[data-id="p01"]'); const r=row.getBoundingClientRect();
          const rb=row.querySelector('.bk-rx-r'); const b=rb.getBoundingClientRect();
          const sub=row.querySelector('.bk-rx-s').getBoundingClientRect();
          const rds=[...rb.querySelectorAll('.rd')];
          const st=rds.map(e=>{const c=getComputedStyle(e); return {bg:c.backgroundColor, bw:c.borderTopWidth, bs:c.boxShadow, fs:c.fontSize, fw:c.fontWeight, h:e.getBoundingClientRect().height, txt:e.innerText.trim()};});
          const all=[...document.querySelectorAll('.rd')];
          return {rowRight:r.right,rowLeft:r.left,rowTop:r.top,rowH:r.height,
            right:b.right, left:b.left, top:b.top,
            subRight:sub.right, rowSW:row.scrollWidth, rowCW:row.clientWidth,
            st:st, clip:all.filter(e=>e.scrollWidth>e.clientWidth+1).length,
            sw:document.documentElement.scrollWidth, w:innerWidth,
            p04: document.querySelector('.bk-rx[data-id="p04"] .bk-rx-r').innerText.replace(/\\s+/g,' ').trim(),
            p06: !!document.querySelector('.bk-rx[data-id="p06"] .bk-rx-r')};}""")
        chk('%dpx 30처방 커리큘럼 — 회독 표시 오른쪽 끝(아래 줄)' % w,
            g['right'] <= g['rowRight'] - 4 and g['left'] > g['rowLeft'] + (g['rowRight'] - g['rowLeft']) * 0.5 and g['top'] >= g['rowTop'] + g['rowH'] * 0.42, g)
        chk('%dpx 30처방 커리큘럼 — 제목·쪽수 줄과 겹치지 않음' % w, g['subRight'] <= g['left'] - 2 and g['rowSW'] <= g['rowCW'] + 1, g)
        okbox = all(x['bg'] in ('rgba(0, 0, 0, 0)', 'transparent') and x['bw'] == '0px' and x['bs'] == 'none' for x in g['st'])
        chk('%dpx 30처방 회독 배지 — 박스(배경·테두리·그림자) 없음' % w, okbox, g['st'])
        chk('%dpx 30처방 회독 배지 — 교재·카드 같은 모양(글자 크기·굵기)', len(g['st']) == 2 and g['st'][0]['fs'] == g['st'][1]['fs'] and g['st'][0]['fw'] == g['st'][1]['fw'], g['st'])
        chk('%dpx 회독 글자 잘림 0 · 가로 넘침 0' % w, g['clip'] == 0 and g['sw'] <= g['w'] + 1, g)
        chk('%dpx 04 소승기탕 — 있는 것만 (교재 1독)' % w, g['p04'] == '교재 1독', g['p04'])
        chk('%dpx 06 부자이중탕 — 회독 없으면 표시 안 함' % w, g['p06'] is False)

        pg.evaluate("()=>{location.hash='#/b/cur'}"); pg.wait_for_timeout(100)
        nav('#/yt/cur', 500)
        y = pg.evaluate("""()=>{
          const row=document.querySelectorAll('.yt-step')[0]; const r=row.getBoundingClientRect();
          const rd=row.querySelector('.yt-read'); const b=rd?rd.getBoundingClientRect():null;
          const txt=row.querySelector('.txt').getBoundingClientRect(); const chev=row.querySelector('svg').getBoundingClientRect();
          const rds=rd?[...rd.querySelectorAll('.rd')]:[];
          const st=rds.map(e=>{const c=getComputedStyle(e); return {bg:c.backgroundColor,bw:c.borderTopWidth,bs:c.boxShadow,fs:c.fontSize,fw:c.fontWeight,txt:e.innerText.trim()};});
          return {has:!!rd, right:b?b.right:0, left:b?b.left:0, txtRight:txt.right, rowRight:r.right, rowLeft:r.left, rowW:r.width,
                  chevLeft:chev.left, st:st, sw:document.documentElement.scrollWidth, w:innerWidth,
                  swRow: row.scrollWidth, cwRow: row.clientWidth,
                  clip:[...document.querySelectorAll('.yt-read .rd')].filter(e=>e.scrollWidth>e.clientWidth+1).length};}""")
        chk('%dpx 한의학 강의 커리큘럼 — 회독 표시 오른쪽 끝' % w,
            y['has'] and y['left'] > y['rowLeft'] + y['rowW'] * 0.55 and y['right'] <= y['rowRight'] + 1, y)
        chk('%dpx 한의학 강의 커리큘럼 — 제목과 겹치지 않음 · 행 넘침 0' % w,
            y['txtRight'] <= y['left'] - 2 and y['swRow'] <= y['cwRow'] + 1, y)
        chk('%dpx 한의학 회독 배지 — 박스 없음' % w,
            len(y['st']) == 2 and all(x['bg'] in ('rgba(0, 0, 0, 0)', 'transparent') and x['bw'] == '0px' and x['bs'] == 'none' for x in y['st']), y['st'])
        chk('%dpx 한의학 회독 배지 — 교재 1독 · 카드 1독' % w,
            [x['txt'] for x in y['st']] == ['교재 1독', '카드 1독'], [x['txt'] for x in y['st']])
        chk('%dpx 한의학 회독 글자 잘림 0 · 가로 넘침 0' % w, y['clip'] == 0 and y['sw'] <= y['w'] + 1, y)
    pg.set_viewport_size({'width': 390, 'height': 844})

    # ────────────────────────────────────────────────────────
    print('\n── 4. 교재 완료 (확인 문제와 상관없이) ──')
    fresh(); nav('#/b/p03', 500)
    gate = pg.evaluate("()=>{const g=bkGate('p03'); return {pass:g.pass, n:g.n, q:g.qs.length};}")
    chk('확인 문제 0/6 통과 전', gate['pass'] is False and gate['n'] == 0 and gate['q'] == 6, gate)
    btn = pg.evaluate("()=>{const b=document.querySelector('[data-act=\"bkdone\"]'); return b? {t:b.innerText.trim(), dis:b.disabled}:null;}")
    chk('교재 하단 버튼 — 이 강의 완료 · 교재 1독 (활성)', bool(btn) and ('이 강의 완료 · 교재 1독' in btn['t']) and btn['dis'] is False, btn)
    chk('버튼 문구에 완료 조건 아님 안내', '확인 문제는 완료 조건이 아니에요' in pg.evaluate("()=>document.querySelector('.rd-fin').innerText"))
    pg.click('[data-act="bkdone"]'); pg.wait_for_timeout(450)
    st = pg.evaluate("()=>({cur:S.cur.p03, log:S.log[todayISO()]||[], date:todayISO()})")
    chk('클릭 → S.cur.p03.reads.book 1 · done', st['cur']['reads'] == {'book': 1, 'card': 0} and st['cur']['done'] is True, st['cur'])
    chk('오늘 기록 1줄 — book · 1독 · mins>=1', len(st['log']) == 1 and st['log'][0]['mode'] == 'book' and st['log'][0]['readNo'] == 1 and st['log'][0]['mins'] >= 1 and st['log'][0]['pillar'] == 'rx', st['log'])
    done = pg.evaluate("()=>{const e=document.querySelector('.rd-fin-done'); return e? e.innerText.trim():'';}")
    chk('완료 후 버튼 → 오늘 교재 1독 완료', '오늘 교재 1독 완료' in done, done)
    chk('완료 후 되돌리기 버튼', pg.evaluate("()=>!!document.querySelector('[data-act=\"readundo\"][data-mode=\"book\"]')") is True)
    nav('', 450)
    strip = pg.evaluate("()=>document.querySelector('.rd-strip').innerText.replace(/\\s+/g,' ').trim()")
    chk('홈 요약 띠 갱신 — 오늘 1강', '오늘 1강' in strip, strip)
    nav('#/record', 450)
    tl = pg.evaluate("()=>document.getElementById('rdTimeline').innerText.replace(/\\s+/g,' ')")
    chk('기록 타임라인에 교재 완료 남음', ('03 평위산 · 교재' in tl) and ('교재 1독' in tl) and ('30처방' in tl), tl)
    rt = pg.evaluate("()=>document.getElementById('rdReadTable').innerText.replace(/\\s+/g,' ')")
    chk('회독 표 — 03 평위산 교재 1독 카드 0독', ('03 평위산' in rt) and ('교재 1독' in rt) and ('카드 0독' in rt), rt)
    nav('#/b/p03', 450)
    pg.click('[data-act="readundo"]'); pg.wait_for_timeout(450)
    st2 = pg.evaluate("()=>({cur:S.cur.p03, log:S.log[todayISO()]||[]})")
    chk('되돌리기 → 교재 0독 · done false · 기록 삭제', st2['cur']['reads']['book'] == 0 and st2['cur']['done'] is False and len(st2['log']) == 0, st2)
    chk('되돌린 뒤 다시 이 강의 완료 · 교재 1독 버튼', '이 강의 완료 · 교재 1독' in pg.evaluate("()=>document.querySelector('[data-act=\"bkdone\"]').innerText"))
    pg.click('[data-act="bkdone"]'); pg.wait_for_timeout(350)   # 다시 완료 (다음 검증용)

    # ────────────────────────────────────────────────────────
    print('\n── 5. 마지막 카드 오늘 공부 완료 ──')
    for w, h in ((390, 844), (360, 800)):
        pg.set_viewport_size({'width': w, 'height': h})
        fresh(); nav('#/bc/p03', 1100)
        n = pg.evaluate("()=>document.querySelectorAll('.yc-card').length")
        chk('%dpx p03 카드 %d장' % (w, n), n >= 20)
        pg.evaluate(TO_LAST); pg.wait_for_timeout(700)
        d = pg.evaluate("""()=>{const f=document.getElementById('ycFinish'), x=document.getElementById('ycNext'), fi=document.getElementById('ycFirst');
          const fr=f.getBoundingClientRect(), xr=x.getBoundingClientRect(), fir=fi.getBoundingClientRect(), dock=document.getElementById('ycDock').getBoundingClientRect();
          return {finHidden:f.hidden, nextHidden:x.hidden, ftxt:f.innerText.trim(), dis:f.disabled,
            inView: fr.left>=0 && fr.right<=innerWidth+0.5 && fr.bottom<=innerHeight+0.5,
            overlapFirst: fir.right > fr.left - 1, dockTop: dock.top, sw:document.documentElement.scrollWidth, w:innerWidth,
            box: (document.getElementById('ycSyncBox')||{}).innerText||''};}""")
        chk('%dpx 마지막 카드 — 다음 카드 숨김 · 오늘 공부 완료 표시' % w,
            d['finHidden'] is False and d['nextHidden'] is True and ('오늘 공부 완료' in d['ftxt']) and d['dis'] is False, d)
        chk('%dpx 독 버튼 화면 안 · 처음 버튼과 겹침 없음 · 가로 넘침 0' % w,
            d['inView'] and (not d['overlapFirst']) and d['sw'] <= d['w'] + 1, d)
        chk('%dpx 마지막 카드 안내 — 아래 오늘 공부 완료를 누르면 카드 1독' % w,
            ('마지막 카드까지 봤어요' in d['box']) and ('카드 1독' in d['box']), d['box'][:80])
        if w == 390:
            pg.click('#ycFinish'); pg.wait_for_timeout(450)
            st = pg.evaluate("()=>({cur:S.cur.p03, log:S.log[todayISO()]||[]})")
            chk('클릭 → S.cur.p03.reads.card 1 · done', st['cur']['reads'] == {'book': 0, 'card': 1} and st['cur']['done'] is True, st['cur'])
            chk('오늘 기록 1줄 — card · 21장 · 1독 · mins>=1',
                len(st['log']) == 1 and st['log'][0]['mode'] == 'card' and st['log'][0]['cards'] == 21 and st['log'][0]['readNo'] == 1 and st['log'][0]['mins'] >= 1, st['log'])
            d2 = pg.evaluate("""()=>{const f=document.getElementById('ycFinish'); return {t:f.innerText.trim(), dis:f.disabled, done:f.classList.contains('done'), box:document.getElementById('ycSyncBox').innerText.replace(/\\s+/g,' ')};}""")
            chk('클릭 후 독 버튼 → 오늘 완료됨 · 카드 1독 (비활성)', ('오늘 완료됨 · 카드 1독' in d2['t']) and d2['dis'] is True and d2['done'] is True, d2)
            chk('클릭 후 카드 안내 → 오늘 공부 완료 · 카드 1독', ('오늘 공부 완료 · 카드 1독' in d2['box']) and ('1독' in d2['box']), d2['box'])
            nav('', 450)
            strip = pg.evaluate("()=>document.querySelector('.rd-strip').innerText.replace(/\\s+/g,' ').trim()")
            chk('홈 요약 띠 갱신 — 오늘 1강 (카드 완료)', '오늘 1강' in strip, strip)
            nav('#/record', 450)
            tl = pg.evaluate("()=>document.getElementById('rdTimeline').innerText.replace(/\\s+/g,' ')")
            chk('기록 타임라인 — 03 평위산 · 카드 · 카드 21장 · 카드 1독', ('03 평위산 · 카드' in tl) and ('카드 21장 · 카드 1독' in tl), tl)
            chk('기록 헤더 — 1강 · 1분', '1강' in tl)
            # 카드 되돌리기
            nav('#/bc/p03', 1100)
            pg.evaluate(TO_LAST); pg.wait_for_timeout(700)
            pg.click('#ycSyncBox [data-act="readundo"]'); pg.wait_for_timeout(400)
            st3 = pg.evaluate("()=>({cur:S.cur.p03||{}, log:S.log[todayISO()]||[]})")
            chk('카드 완료 되돌리기 → 카드 0독 · 기록 삭제 · 버튼 다시 활성',
                (st3['cur'].get('reads', {}).get('card') == 0) and len(st3['log']) == 0 and pg.evaluate("()=>document.getElementById('ycFinish').disabled") is False, st3)
    pg.set_viewport_size({'width': 390, 'height': 844})

    # ────────────────────────────────────────────────────────
    print('\n── 6. 한의학 강의 스텝 완료 (교재 · 카드) ──')
    fresh()
    pg.evaluate("()=>localStorage.setItem('hs-lecture-mode','book')")
    nav('#/y/b0-1', 600)
    yb = pg.evaluate("()=>{const b=document.querySelector('[data-act=\"ytbookdone\"]'); const g=gateState(ytStepById('b0-1').step); return {hash:location.hash, t:b?b.innerText.trim():'', dis:b?b.disabled:null, pass:g.pass};}")
    chk('한의학 강의 교재 화면 — 확인 문제 미통과여도 이 스텝 완료 · 교재 1독 활성',
        yb['hash'] == '#/y/b0-1' and ('이 스텝 완료 · 교재 1독' in yb['t']) and yb['dis'] is False and yb['pass'] is False, yb)
    pg.click('[data-act="ytbookdone"]'); pg.wait_for_timeout(450)
    st = pg.evaluate("()=>({cur:S.cur['b0-1'], log:S.log[todayISO()]||[]})")
    chk('한의학 강의 교재 완료 → 교재 1독 · 로그 pillar yt', st['cur']['reads']['book'] == 1 and st['cur']['done'] is True and len(st['log']) == 1 and st['log'][0]['pillar'] == 'yt' and st['log'][0]['mode'] == 'book', st)
    pg.evaluate("()=>localStorage.setItem('hs-lecture-mode','card')")
    nav('#/yc/b0-1', 1100)
    pg.evaluate(TO_LAST); pg.wait_for_timeout(700)
    chk('한의학 강의 카드 마지막 장 — 오늘 공부 완료', '오늘 공부 완료' in pg.evaluate("()=>document.getElementById('ycFinish').innerText"))
    pg.click('#ycFinish'); pg.wait_for_timeout(450)
    st = pg.evaluate("()=>({cur:S.cur['b0-1'], log:S.log[todayISO()]||[]})")
    chk('한의학 강의 카드 완료 → 교재 1독 · 카드 1독 · 로그 2줄',
        st['cur']['reads'] == {'book': 1, 'card': 1} and len(st['log']) == 2 and st['log'][1]['mode'] == 'card' and st['log'][1]['cards'] == 22 and st['log'][1]['pillar'] == 'yt', st)
    nav('#/yt/cur', 500)
    yr = pg.evaluate("()=>document.querySelectorAll('.yt-step')[0].innerText.replace(/\\s+/g,' ').trim()")
    chk('한의학 강의 커리큘럼 행 — 교재 1독 · 카드 1독', ('교재 1독' in yr) and ('카드 1독' in yr), yr[-60:])
    pg.evaluate("()=>{document.querySelector('.yt-step .yt-check').click()}"); pg.wait_for_timeout(400)
    st4 = pg.evaluate("()=>({cur:S.cur['b0-1'], log:S.log[todayISO()]||[]})")
    chk('한의학 강의 커리큘럼 체크(완료) → 마지막 카드 기록 되돌림 (교재 1독만 남음)', st4['cur']['reads'] == {'book': 1, 'card': 0} and st4['cur']['done'] is True and len(st4['log']) == 1, st4['cur'])
    pg.evaluate("()=>{document.querySelector('.yt-step .yt-check').click()}"); pg.wait_for_timeout(400)
    st5 = pg.evaluate("()=>({cur:S.cur['b0-1'], log:S.log[todayISO()]||[]})")
    chk('한 번 더 → 교재 기록 되돌려 완료 해제', st5['cur']['reads'] == {'book': 0, 'card': 0} and st5['cur']['done'] is False and len(st5['log']) == 0, st5['cur'])
    pg.evaluate("()=>{document.querySelector('.yt-step .yt-check').click()}"); pg.wait_for_timeout(400)
    st6 = pg.evaluate("()=>({cur:S.cur['b0-1'], log:S.log[todayISO()]||[]})")
    chk('체크 다시 → 교재 +1독', st6['cur']['reads']['book'] == 1 and st6['cur']['done'] is True and len(st6['log']) == 1, st6['cur'])

    # ────────────────────────────────────────────────────────
    print('\n── 7. 390×844 · 360×800 넘침·잘림·오류 ──')
    for w, h in ((390, 844), (360, 800)):
        pg.set_viewport_size({'width': w, 'height': h})
        fresh(SEED)
        for route, wait in (('', 450), ('#/record', 500), ('#/b/cur', 500), ('#/yt/cur', 500), ('#/b/p03', 600)):
            nav(route, wait)
            o = pg.evaluate("""()=>{
              const sw=document.documentElement.scrollWidth, w=innerWidth;
              const over=[...document.querySelectorAll('#view *')].filter(e=>{
                const r=e.getBoundingClientRect(); return r.width>0 && (r.right>w+1.5 || r.left<-1.5);
              }).slice(0,4).map(e=>e.className||e.tagName);
              const clip=[...document.querySelectorAll('.rd')].filter(e=>e.scrollWidth>e.clientWidth+1).length;
              return {sw:sw, w:w, over:over, clip:clip};}""")
            chk('%dpx %s 넘침 0 · 회독 글자 잘림 0' % (w, route or '#/'), o['sw'] <= o['w'] + 1 and not o['over'] and o['clip'] == 0, o)
        # 카드 마지막 장
        nav('#/bc/p03', 1100)
        pg.evaluate(TO_LAST); pg.wait_for_timeout(700)
        o = pg.evaluate("""()=>{const sw=document.documentElement.scrollWidth, w=innerWidth;
            const f=document.getElementById('ycFinish').getBoundingClientRect();
            return {sw:sw,w:w, fr:Math.round(f.right), fl:Math.round(f.left)};}""")
        chk('%dpx #/bc/p03 마지막 장 가로 넘침 0 · 버튼 화면 안' % w, o['sw'] <= o['w'] + 1 and o['fr'] <= w and o['fl'] >= 0, o)
    pg.set_viewport_size({'width': 390, 'height': 844})

    chk('페이지/콘솔 오류 0', len(errs) == 0, errs[:5])
    b.close()

print('\n결과:', 'ALL PASS' if not fails else ('FAIL %d — %s' % (len(fails), fails)))
sys.exit(1 if fails else 0)
