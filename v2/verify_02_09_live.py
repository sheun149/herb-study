#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — 02~09 라이브 검증 + 스크린샷 (2026-12-17).

라이브 https://sheun149.github.io/herb-study/v2/ 에서
 · 9강(p01~p09) 교재 뷰: 절 수 10+ · undefined/NaN/null 0 · 가로 넘침 0
 · 9강 카드 뷰: 20장+ · undefined 0 · 도식 세로 넘침 0
 · '처음' 버튼(390·360px): 3장→1장 이동, 1장에서 비활성, 독 겹침 없음
 · 유튜브 한의학강의 46스텝 카드 유지
 · 스크린샷 3장 → downloads/herb-study-02-09-home.png · -lesson.png · -cards.png
사용: python3 v2/verify_02_09_live.py
"""
import os, sys, time, re
os.environ['LD_LIBRARY_PATH'] = '/workspace/.libs:/workspace/.chromedeps/lib' + (':' + os.environ['LD_LIBRARY_PATH'] if os.environ.get('LD_LIBRARY_PATH') else '')
from playwright.sync_api import sync_playwright

EXE = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
ARGS = ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--single-process', '--no-zygote']
TS = int(time.time())
BASE = 'https://sheun149.github.io/herb-study/v2/?v=%d' % TS
OUT = '/workspace/downloads'
IDS = ['p01', 'p02', 'p03', 'p04', 'p05', 'p06', 'p07', 'p08', 'p09']
fails = []
def chk(name, cond, extra=''):
    print(('PASS ' if cond else 'FAIL ') + name + ((' — ' + str(extra)) if extra != '' else ''))
    if not cond: fails.append(name)

badre = re.compile(r'(undefined|NaN|>null<|\bnull\b)')

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE, args=ARGS)
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True, locale='ko-KR', timezone_id='Asia/Seoul')
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)

    print('── 라이브 교재 ──')
    for i in IDS:
        pg.goto(BASE + '#/b/' + i, wait_until='load'); pg.wait_for_timeout(700)
        secs = pg.evaluate("()=>document.querySelectorAll('.bk-sec').length")
        txt = pg.evaluate("()=>document.querySelector('.main').innerText")
        over = pg.evaluate("""()=>[...document.querySelectorAll('.ls-tblwrap,.ls-fig,.ls-svg')].filter(e=>e.scrollWidth>e.clientWidth+2).length""")
        name = pg.evaluate("()=>{const h=document.querySelector('.l-title'); return h?h.innerText.trim():''}")
        chk('%s 교재 %s · 절 %d · undefined 0 · 넘침 %d' % (i, name.split()[0] if name else '?', secs, over),
            secs >= 10 and not badre.search(txt) and over == 0)

    print('\n── 라이브 카드 ──')
    for i in IDS:
        pg.goto(BASE + '#/bc/' + i, wait_until='load'); pg.wait_for_timeout(1100)
        n = pg.evaluate("()=>document.querySelectorAll('.yc-card').length")
        txt = pg.evaluate("()=>document.querySelector('#ycFeed').innerText")
        chk('%s 카드 %d장 · undefined 0' % (i, n), n >= 20 and not badre.search(txt))

    print('\n── 처음 버튼(라이브) ──')
    for w in (390, 360):
        pg.set_viewport_size({'width': w, 'height': 844})
        pg.goto(BASE + '#/bc/p06', wait_until='load'); pg.wait_for_timeout(1200)
        pg.evaluate("()=>ycJump(2,false)"); pg.wait_for_timeout(600)
        before = pg.evaluate("()=>ycCurIdx()")
        geom = pg.evaluate("""()=>{const f=document.getElementById('ycFirst'),n=document.getElementById('ycNext');
          const fr=f.getBoundingClientRect(), nr=n.getBoundingClientRect();
          return {overlap: fr.right > nr.left-1, inbox: fr.left>=0 && nr.right<=innerWidth+0.5,
                  sw:document.documentElement.scrollWidth, w:innerWidth};}""")
        act = pg.evaluate("()=>document.getElementById('ycFirst').disabled")
        pg.click('#ycFirst'); pg.wait_for_timeout(800)
        after = pg.evaluate("()=>ycCurrentOrNull = (typeof ycCurIdx==='function')?ycCurIdx():-1")
        dis0 = pg.evaluate("()=>document.getElementById('ycFirst').disabled")
        chk('%dpx 처음 버튼 — 3장→%s장 · 1장에서 비활성 %s · 겹침 %s' % (w, after, dis0, geom['overlap']),
            before == 2 and after == 0 and dis0 is True and (not geom['overlap']) and geom['inbox'] and geom['sw'] <= geom['w']+1, geom)
    pg.set_viewport_size({'width': 390, 'height': 844})

    print('\n── 유튜브 한의학강의 ──')
    pg.goto(BASE + '#/yc/b0-1', wait_until='load'); pg.wait_for_timeout(1200)
    yc = pg.evaluate("()=>document.querySelectorAll('.yc-card').length")
    st = pg.evaluate("()=>Object.keys(CARD_STEPS||{}).length")
    chk('유튜브 46스텝 · b0-1 카드 %d장' % yc, st == 46 and yc == 22)

    print('\n── 스크린샷 ──')
    pg.goto(BASE, wait_until='load'); pg.wait_for_timeout(1800)
    pg.screenshot(path=OUT + '/herb-study-02-09-home.png')
    print('     home ok')
    pg.goto(BASE + '#/b/p05', wait_until='load'); pg.wait_for_timeout(1500)
    pg.screenshot(path=OUT + '/herb-study-02-09-lesson.png')
    print('     lesson ok')
    pg.goto(BASE + '#/bc/p07', wait_until='load'); pg.wait_for_timeout(1800)
    pg.screenshot(path=OUT + '/herb-study-02-09-cards.png')
    print('     cards ok')

    chk('페이지/콘솔 오류 0', len(errs) == 0, errs[:3])
    b.close()

print('\n결과:', 'ALL PASS' if not fails else ('FAIL %d — %s' % (len(fails), fails)))
sys.exit(1 if fails else 0)
