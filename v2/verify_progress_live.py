#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — 완료·회독·공부 기록 라이브 검증 + 스크린샷 (2026-12-18).

라이브 https://sheun149.github.io/herb-study/v2/ 에서
 · 홈 오늘 요약 띠 · 하단 5탭(기록) · 기록 탭(히트맵·날짜 탭 타임라인·회독 표)
 · 커리큘럼 회독 표시 — 오른쪽 끝 · 박스 없음 · 390/360 겹침·넘침 0
 · 교재 완료(확인 문제 0통과여도) → 교재 1독 · 기록 / 마지막 카드 오늘 공부 완료 → 카드 1독 · 기록
 · 스크린샷 → downloads/herb-study-live-home.png · -log.png · -cur.png · -card-done.png (+ -after.png)
사용: python3 v2/verify_progress_live.py
"""
import os, sys, time, json, re
os.environ['LD_LIBRARY_PATH'] = '/workspace/.libs:/workspace/.chromedeps/lib' + (':' + os.environ['LD_LIBRARY_PATH'] if os.environ.get('LD_LIBRARY_PATH') else '')
from playwright.sync_api import sync_playwright

EXE = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
ARGS = ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--single-process', '--no-zygote']
TS = int(time.time())
BASE = 'https://sheun149.github.io/herb-study/v2/?v=%d' % TS
OUT = '/workspace/downloads'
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
TO_LAST = """()=>{const f=document.getElementById('ycFeed'); if(!f) return 0; f.style.scrollBehavior='auto';
  const n=document.querySelectorAll('.yc-slide').length; f.scrollTop=(n-1)*f.clientHeight; f.dispatchEvent(new Event('scroll')); return n;}"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE, args=ARGS)
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True, locale='ko-KR', timezone_id='Asia/Seoul')
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)

    # 배포 반영 기다리기 (최대 180초)
    print('── 배포 반영 대기 ──')
    ready = False
    for i in range(36):
        try:
            pg.goto(BASE + '&p=%d' % i, wait_until='load'); pg.wait_for_timeout(600)
            if pg.evaluate("()=>(typeof readBadges==='function') && document.querySelectorAll('#nav a').length===5"):
                ready = True; break
        except Exception as e:
            pass
        time.sleep(5)
    chk('라이브 새 버전 확인 (readBadges · 하단 5탭)', ready)
    if not ready:
        print('  errs:', errs[:3]); b.close(); sys.exit(1)

    def seed_and_reload(state=SEED, extra=None):
        pg.evaluate("""(a)=>{ localStorage.clear(); if(a.state) localStorage.setItem('herb-study-v2', JSON.stringify(a.state));
            if(a.extra) Object.keys(a.extra).forEach(k=>localStorage.setItem(k, a.extra[k])); }""", {'state': state, 'extra': extra or {}})
        pg.goto(BASE, wait_until='load'); pg.wait_for_timeout(700)

    def nav(h, ms=650):
        pg.evaluate("(h)=>{ location.hash = h; }", h); pg.wait_for_timeout(ms)

    # ── 1. 홈 · 기록 탭 (시드) ──
    print('\n── 라이브 홈 · 기록 탭 ──')
    pg.goto(BASE, wait_until='load'); pg.wait_for_timeout(400)
    seed_and_reload()
    strip = pg.evaluate("()=>{const e=document.querySelector('.rd-strip'); return e? e.innerText.replace(/\\s+/g,' ').trim():''}")
    chk('홈 오늘 요약 띠 — 오늘 3강 · 43분 / 이번 주 2일 · 1시간 13분', ('오늘 3강 · 43분' in strip) and ('이번 주 2일' in strip) and ('1시간 13분' in strip), strip)
    chk('하단 내비 5탭 — 공부·본초·처방·기록·참고', pg.evaluate("()=>[...document.querySelectorAll('#nav a')].map(a=>a.innerText.trim().split('\\n').pop())") == ['공부', '본초', '처방', '기록', '참고'])
    pg.screenshot(path=OUT + '/herb-study-live-home.png')
    print('     저장: downloads/herb-study-live-home.png')

    pg.click('.rd-strip'); pg.wait_for_timeout(700)
    chk('요약 띠 → #/record', pg.evaluate("()=>location.hash") == '#/record')
    rec = pg.evaluate("()=>document.querySelector('#view').innerText")
    chk('기록 헤더 — 2026년 12월 · 2일 · 5강 · 1시간 13분', ('2026년 12월' in rec) and ('2일 · 5강' in rec) and ('1시간 13분' in rec), rec[:120].replace('\n', ' '))
    chk('히트맵 오늘 셀 43분 lv4 today · 17일 30분 lv3', pg.evaluate("""()=>{const t=document.querySelector('.rd-cell.today'), o=document.querySelector('.rd-cell[data-date="2026-12-17"]');
        return !!t && !!o && t.classList.contains('lv4') && t.innerText.includes('43분') && o.classList.contains('lv3') && o.innerText.includes('30분');}""") is True)
    tl = pg.evaluate("()=>document.getElementById('rdTimeline').innerText.replace(/\\s+/g,' ')")
    chk('타임라인 오늘 — 3강 · 43분 · 교재 1독 · 카드 2독 · 카드 21장', all(x in tl for x in ['12월 18일 금요일', '3강 · 43분', '03 평위산 · 교재', '교재 1독', '03 평위산 · 카드', '카드 21장', '카드 2독', '14분', '한의학 강의', '8분']), tl[:140])
    rt = pg.evaluate("()=>document.getElementById('rdReadTable').innerText.replace(/\\s+/g,' ')")
    chk('회독 표 — 01 보중익기탕 교재 2독 카드 1독 · 04 소승기탕 카드 0독 · Step 1/2', all(x in rt for x in ['01 보중익기탕', '교재 2독', '카드 1독', '04 소승기탕', '카드 0독', 'Step 1 음양·오행·오장의 뼈대', 'Step 2 정기신혈과 오장의 순환']), rt[:160])
    pg.screenshot(path=OUT + '/herb-study-live-log.png')
    print('     저장: downloads/herb-study-live-log.png')

    pg.click('.rd-cell[data-date="2026-12-17"]'); pg.wait_for_timeout(500)
    tl2 = pg.evaluate("()=>document.getElementById('rdTimeline').innerText.replace(/\\s+/g,' ')")
    chk('17일 셀 탭 → 12월 17일 목요일 2강 · 30분 · 01 보중익기탕', all(x in tl2 for x in ['12월 17일 목요일', '2강 · 30분', '01 보중익기탕 · 교재', '01 보중익기탕 · 카드']), tl2[:120])
    pg.click('.rd-cell[data-date="2026-12-18"]'); pg.wait_for_timeout(400)

    # ── 2. 커리큘럼 회독 표시 ──
    print('\n── 라이브 커리큘럼 회독 표시 (오른쪽 끝 · 박스 없음) ──')
    nav('#/b/cur', 700)
    g = pg.evaluate("""()=>{const row=document.querySelector('.bk-rx[data-id="p01"]'); const r=row.getBoundingClientRect();
      const rb=row.querySelector('.bk-rx-r'); const b=rb?rb.getBoundingClientRect():null; const sub=row.querySelector('.bk-rx-s').getBoundingClientRect();
      const rds=rb?[...rb.querySelectorAll('.rd')]:[];
      const st=rds.map(e=>{const c=getComputedStyle(e); return {bg:c.backgroundColor,bw:c.borderTopWidth,bs:c.boxShadow,fs:c.fontSize,fw:c.fontWeight,txt:e.innerText.trim()};});
      return {has:!!rb, right:b?b.right:0, left:b?b.left:0, top:b?b.top:0, rowRight:r.right, rowLeft:r.left, rowTop:r.top, rowH:r.height,
              subRight:sub.right, rowSW:row.scrollWidth, rowCW:row.clientWidth, st:st, sw:document.documentElement.scrollWidth, w:innerWidth,
              clip:[...document.querySelectorAll('.rd')].filter(e=>e.scrollWidth>e.clientWidth+1).length};}""")
    chk('30처방 커리큘럼 — 회독 표시 오른쪽 끝(아래 줄)', g['has'] and g['right'] <= g['rowRight'] - 4 and g['left'] > g['rowLeft'] + (g['rowRight'] - g['rowLeft']) * 0.5 and g['top'] >= g['rowTop'] + g['rowH'] * 0.42, g)
    chk('30처방 커리큘럼 — 제목 줄과 겹치지 않음 · 글자 잘림 0', g['subRight'] <= g['left'] - 2 and g['clip'] == 0 and g['rowSW'] <= g['rowCW'] + 1, g)
    chk('30처방 회독 배지 — 박스(배경·테두리·그림자) 없음 · 교재 2독·카드 1독',
        len(g['st']) == 2 and all(x['bg'] in ('rgba(0, 0, 0, 0)', 'transparent') and x['bw'] == '0px' and x['bs'] == 'none' for x in g['st']) and [x['txt'] for x in g['st']] == ['교재 2독', '카드 1독'], g['st'])
    pg.screenshot(path=OUT + '/herb-study-live-cur.png')
    print('     저장: downloads/herb-study-live-cur.png')

    nav('#/yt/cur', 700)
    y = pg.evaluate("""()=>{const row=document.querySelectorAll('.yt-step')[0]; const r=row.getBoundingClientRect();
      const rd=row.querySelector('.yt-read'); const b=rd?rd.getBoundingClientRect():null; const txt=row.querySelector('.txt').getBoundingClientRect();
      const rds=rd?[...rd.querySelectorAll('.rd')]:[];
      const st=rds.map(e=>{const c=getComputedStyle(e); return {bg:c.backgroundColor,bw:c.borderTopWidth,bs:c.boxShadow,txt:e.innerText.trim()};});
      return {has:!!rd, left:b?b.left:0, right:b?b.right:0, rowLeft:r.left, rowRight:r.right, rowW:r.width, txtRight:txt.right,
              st:st, sw:document.documentElement.scrollWidth, w:innerWidth, swRow:row.scrollWidth, cwRow:row.clientWidth};}""")
    chk('한의학 강의 커리큘럼 — 회독 표시 오른쪽 끝 · 제목과 안 겹침',
        y['has'] and y['left'] > y['rowLeft'] + y['rowW'] * 0.55 and y['txtRight'] <= y['left'] - 2 and y['swRow'] <= y['cwRow'] + 1, y)
    chk('한의학 강의 회독 배지 — 박스 없음 · 교재 1독·카드 1독',
        len(y['st']) == 2 and all(x['bg'] in ('rgba(0, 0, 0, 0)', 'transparent') and x['bw'] == '0px' and x['bs'] == 'none' for x in y['st']) and [x['txt'] for x in y['st']] == ['교재 1독', '카드 1독'], y['st'])

    # ── 3. 교재 완료 (확인 문제 미통과) ──
    print('\n── 라이브 교재 완료 · 마지막 카드 완료 ──')
    seed_and_reload(state=None)
    nav('#/b/p03', 800)
    gate = pg.evaluate("()=>{const g=bkGate('p03'); return {pass:g.pass,n:g.n,q:g.qs.length};}")
    btn = pg.evaluate("()=>{const b=document.querySelector('[data-act=\"bkdone\"]'); return b?{t:b.innerText.trim(),dis:b.disabled}:null;}")
    chk('교재 확인 문제 0/6 · 이 강의 완료 · 교재 1독 버튼 활성', gate['pass'] is False and bool(btn) and ('이 강의 완료 · 교재 1독' in btn['t']) and btn['dis'] is False, {'g': gate, 'b': btn})
    pg.click('[data-act="bkdone"]'); pg.wait_for_timeout(700)
    st = pg.evaluate("()=>({cur:S.cur.p03, log:S.log[todayISO()]||[]})")
    chk('교재 완료 클릭 → 교재 1독 · 오늘 기록 1줄(book · mins>=1)', st['cur']['reads'] == {'book': 1, 'card': 0} and st['cur']['done'] is True and len(st['log']) == 1 and st['log'][0]['mode'] == 'book' and st['log'][0]['mins'] >= 1, st)
    chk('완료 후 오늘 교재 1독 완료 상태', '오늘 교재 1독 완료' in pg.evaluate("()=>{const e=document.querySelector('.rd-fin-done'); return e?e.innerText:'';}"))
    nav('#/record', 600)
    tl = pg.evaluate("()=>document.getElementById('rdTimeline').innerText.replace(/\\s+/g,' ')")
    chk('기록 타임라인 — 03 평위산 · 교재 · 교재 1독', ('03 평위산 · 교재' in tl) and ('교재 1독' in tl), tl[:100])

    seed_and_reload(state=None)
    nav('#/bc/p03', 1200)
    n = pg.evaluate(TO_LAST); pg.wait_for_timeout(900)
    d = pg.evaluate("""()=>{const f=document.getElementById('ycFinish'), x=document.getElementById('ycNext'), fi=document.getElementById('ycFirst');
      const fr=f.getBoundingClientRect(), fir=fi.getBoundingClientRect();
      return {finHidden:f.hidden, nextHidden:x.hidden, ftxt:f.innerText.trim(), dis:f.disabled,
        inView: fr.left>=0 && fr.right<=innerWidth+0.5 && fr.bottom<=innerHeight+0.5, overlapFirst: fir.right > fr.left-1,
        sw:document.documentElement.scrollWidth, w:innerWidth, box:(document.getElementById('ycSyncBox')||{}).innerText||''};}""")
    chk('p03 카드 21장 → 마지막 장 다음 카드 숨김 · 오늘 공부 완료 버튼',
        n == 21 and d['finHidden'] is False and d['nextHidden'] is True and ('오늘 공부 완료' in d['ftxt']) and d['dis'] is False, {'n': n, 'd': d})
    chk('마지막 장 독 — 버튼 화면 안 · 처음과 안 겹침 · 가로 넘침 0', d['inView'] and (not d['overlapFirst']) and d['sw'] <= d['w'] + 1, d)
    chk('마지막 카드 안내 — 아래 오늘 공부 완료를 누르면 카드 1독', ('마지막 카드까지 봤어요' in d['box']) and ('카드 1독' in d['box']), d['box'][:80])
    pg.screenshot(path=OUT + '/herb-study-live-card-done.png')
    print('     저장: downloads/herb-study-live-card-done.png (누르기 직전 — 오늘 공부 완료 버튼)')
    pg.click('#ycFinish'); pg.wait_for_timeout(700)
    st = pg.evaluate("()=>({cur:S.cur.p03, log:S.log[todayISO()]||[]})")
    chk('오늘 공부 완료 클릭 → 카드 1독 · 기록(카드 21장 · mins>=1)', st['cur']['reads'] == {'book': 0, 'card': 1} and st['cur']['done'] is True and len(st['log']) == 1 and st['log'][0]['mode'] == 'card' and st['log'][0]['cards'] == 21 and st['log'][0]['mins'] >= 1, st)
    d2 = pg.evaluate("""()=>{const f=document.getElementById('ycFinish'); return {t:f.innerText.trim(), dis:f.disabled, cls:f.className, box:document.getElementById('ycSyncBox').innerText.replace(/\\s+/g,' ')};}""")
    chk('클릭 후 — 오늘 완료됨 · 카드 1독 (비활성) · 안내 오늘 공부 완료 · 카드 1독',
        ('오늘 완료됨 · 카드 1독' in d2['t']) and d2['dis'] is True and ('오늘 공부 완료 · 카드 1독' in d2['box']), d2)
    pg.screenshot(path=OUT + '/herb-study-live-card-done-after.png')
    print('     저장: downloads/herb-study-live-card-done-after.png (누른 뒤 — 오늘 완료됨)')
    nav('#/record', 600)
    tl = pg.evaluate("()=>document.getElementById('rdTimeline').innerText.replace(/\\s+/g,' ')")
    chk('기록 타임라인 — 03 평위산 · 카드 · 카드 21장 · 카드 1독', ('03 평위산 · 카드' in tl) and ('카드 21장 · 카드 1독' in tl), tl[:120])

    # ── 4. 360×800 넘침 ──
    print('\n── 라이브 360×800 넘침·잘림 ──')
    pg.set_viewport_size({'width': 360, 'height': 800})
    seed_and_reload()
    for route, wait in (('', 650), ('#/record', 650), ('#/b/cur', 650), ('#/yt/cur', 650), ('#/b/p03', 650)):
        nav(route, wait)
        o = pg.evaluate("""()=>{const sw=document.documentElement.scrollWidth, w=innerWidth;
          const over=[...document.querySelectorAll('#view *')].filter(e=>{const r=e.getBoundingClientRect(); return r.width>0 && (r.right>w+1.5 || r.left<-1.5);}).length;
          const clip=[...document.querySelectorAll('.rd')].filter(e=>e.scrollWidth>e.clientWidth+1).length;
          return {sw:sw,w:w,over:over,clip:clip};}""")
        chk('360px %s 넘침 0 · 회독 글자 잘림 0' % (route or '#/'), o['sw'] <= o['w'] + 1 and o['over'] == 0 and o['clip'] == 0, o)
    pg.set_viewport_size({'width': 390, 'height': 844})

    chk('라이브 페이지/콘솔 오류 0', len(errs) == 0, errs[:5])
    b.close()

print('\n결과:', 'ALL PASS' if not fails else ('FAIL %d — %s' % (len(fails), fails)))
sys.exit(1 if fails else 0)
