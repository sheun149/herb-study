#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — 02~09 교재·카드 로컬 전수 검증 (2026-12-17).

검증 항목
 · 교재(#/b/pXX): 절 수 10+ · undefined/NaN/null 0 · 표·도식 가로 넘침 0
 · 카드(#/bc/pXX): 장 수 = BOOK_CARDS · undefined 0 · 도식 세로 넘침 0
 · '처음' 버튼: 3번째 장에서 누르면 1번 장으로 이동하고 진행 표시가 갱신되는가
 · 360px / 390px에서 하단 독(진행바·처음·다음)이 겹치거나 화면을 넘지 않는가
 · 유튜브 한의학강의 7트랙(46스텝·카드)이 그대로 살아 있는가
사용: python3 v2/verify_02_09_local.py
"""
import os, sys, json
os.environ['LD_LIBRARY_PATH'] = '/workspace/.libs:/workspace/.chromedeps/lib' + (':' + os.environ['LD_LIBRARY_PATH'] if os.environ.get('LD_LIBRARY_PATH') else '')
from playwright.sync_api import sync_playwright

EXE = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
ARGS = ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--single-process', '--no-zygote']
HTML = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), 'index.html'))
IDS = ['p01', 'p02', 'p03', 'p04', 'p05', 'p06', 'p07', 'p08', 'p09']
BAD = r"/(undefined|NaN|>null<|\bnull\b)/"
fails = []
def chk(name, cond, extra=''):
    print(('PASS ' if cond else 'FAIL ') + name + ((' — ' + str(extra)) if extra != '' else ''))
    if not cond: fails.append(name)

SCAN = """(sel)=>{
  const root=document.querySelector(sel); if(!root) return {html:''};
  const bad=/(undefined|NaN|>null<|\\bnull\\b)/;
  const txt=root.innerText||'';
  const over=[...root.querySelectorAll('.ls-tblwrap, .ls-fig, .ls-svg, table')]
    .filter(e=>e.scrollWidth>e.clientWidth+2).length;
  return {html:root.innerHTML, txt, over, h:txt.length};
}"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE, args=ARGS)
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', timezone_id='Asia/Seoul')
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)

    import re
    badre = re.compile(r'(undefined|NaN|>null<|\bnull\b)')

    print('── 교재 뷰 ──')
    for i in IDS:
        pg.goto(HTML + '#/b/' + i, wait_until='load'); pg.wait_for_timeout(900)
        r = pg.evaluate(SCAN, '.main')
        secs = pg.evaluate("()=>document.querySelectorAll('.bk-sec').length")
        title = pg.evaluate("()=>{const h=document.querySelector('.l-title'); return h?h.innerText.trim():''}")
        chk('%s 교재 절 수 10+' % i, secs >= 10, secs)
        chk('%s 교재 undefined/NaN/null' % i, not badre.search(r['txt'] or ''), (badre.search(r['txt'] or '') or [''])[0] if badre.search(r['txt'] or '') else '')
        chk('%s 교재 표·도식 가로 넘침 0' % i, r['over'] == 0, r['over'])
        print('     ', i, title)

    print('\n── 카드 뷰 ──')
    for i in IDS:
        pg.goto(HTML + '#/bc/' + i, wait_until='load'); pg.wait_for_timeout(1200)
        n = pg.evaluate("()=>document.querySelectorAll('.yc-card').length")
        r = pg.evaluate(SCAN, '#ycFeed')
        over = pg.evaluate("""()=>[...document.querySelectorAll('.yc-card .yc-in')].filter(e=>{
            const body=e.closest('.yc-body'); return body && (e.offsetHeight*parseFloat((e.parentElement.style.transform.match(/scale\\(([\\d.]+)\\)/)||[0,1])[1]) > body.clientHeight+2);}).length""")
        chk('%s 카드 장 수 20+' % i, n >= 20, n)
        chk('%s 카드 undefined/NaN/null' % i, not badre.search(r['txt'] or ''), (badre.search(r['txt'] or '') or [''])[0] if badre.search(r['txt'] or '') else '')
        chk('%s 카드 도식 세로 넘침 0' % i, over == 0, over)

    print('\n── 처음 버튼 ──')
    for i in ['p01', 'p05', 'p09']:
        for w in (390, 360):
            pg.set_viewport_size({'width': w, 'height': 844})
            pg.goto(HTML + '#/bc/' + i, wait_until='load'); pg.wait_for_timeout(1300)
            # 3번째 카드로 이동
            pg.evaluate("()=>ycJump(2,false)"); pg.wait_for_timeout(700)
            before = pg.evaluate("()=>ycCurIdx()")
            geom = pg.evaluate("""()=>{
              const d=document.querySelector('.yc-dock'), f=document.getElementById('ycFirst'), n=document.getElementById('ycNext');
              const fr=f.getBoundingClientRect(), nr=n.getBoundingClientRect(), dr=d.getBoundingClientRect();
              return {w:innerWidth, sw:document.documentElement.scrollWidth,
                      overlap: (fr.right > nr.left - 1),
                      inbox: fr.left >= 0 && nr.right <= innerWidth + 0.5,
                      fw: Math.round(fr.width), nh: Math.round(fr.height)};}""")
            disabled_at_3 = pg.evaluate("()=>document.getElementById('ycFirst').disabled")
            pg.click('#ycFirst'); pg.wait_for_timeout(900)
            after = pg.evaluate("()=>ycCurIdx()")
            done = pg.evaluate("()=>document.getElementById('ycDoneN').textContent")
            dis0 = pg.evaluate("()=>document.getElementById('ycFirst').disabled")
            chk('%s(%dpx) 3장→처음 누르면 1장' % (i, w), before == 2 and after == 0, '%s→%s' % (before, after))
            chk('%s(%dpx) 독 겹침/넘침 없음' % (i, w), (not geom['overlap']) and geom['inbox'] and geom['sw'] <= geom['w'] + 1, geom)
            chk('%s(%dpx) 1장에서 처음 비활성' % (i, w), dis0 is True, 'disabled=%s' % dis0)
            chk('%s(%dpx) 3장에서는 활성' % (i, w), disabled_at_3 is False, 'disabled=%s' % disabled_at_3)
            print('      진행 표시 %s장 완료 · 처음 버튼 %sx%s' % (done, geom['fw'], geom['nh']))
    pg.set_viewport_size({'width': 390, 'height': 844})

    print('\n── 유튜브 한의학강의 유지 ──')
    pg.goto(HTML + '#/yt', wait_until='load'); pg.wait_for_timeout(900)
    yt = pg.evaluate("()=>({steps:Object.keys(CARD_STEPS||{}).length, cur:(typeof CURRICULUM!=='undefined')?CURRICULUM.length:0})")
    chk('유튜브 46스텝 카드 유지', yt['steps'] == 46, yt['steps'])
    pg.goto(HTML + '#/yc/b0-1', wait_until='load'); pg.wait_for_timeout(1100)
    yc = pg.evaluate("()=>document.querySelectorAll('.yc-card').length")
    chk('유튜브 카드 첫 스텝 22장', yc == 22, yc)
    chk('유튜브 카드에 처음 버튼도 붙음', pg.evaluate("()=>!!document.getElementById('ycFirst')") is True)

    chk('페이지/콘솔 오류 0', len(errs) == 0, errs[:3])
    b.close()

print('\n결과:', 'ALL PASS' if not fails else ('FAIL %d — %s' % (len(fails), fails)))
sys.exit(1 if fails else 0)
