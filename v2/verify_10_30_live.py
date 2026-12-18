#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — 10~30 라이브 검증 + 스크린샷 (2026-12-18).

라이브 https://sheun149.github.io/herb-study/v2/ 에서
 · 21강(p10~p30) 교재 뷰: 절 수 10+ · undefined/NaN/null 0 · 표·도식 가로 넘침 0 · 문서 가로 넘침 0
 · 21강 카드 뷰: 장 수 = BOOK_CARDS · undefined 0 · 도식 세로 넘침 0
 · '처음' 버튼(390·360px): 3장→1장 이동, 1장에서 비활성
 · 01~09 · 유튜브 46스텝 카드 유지
 · 스크린샷 → /workspace/downloads/herb-study-10-21-live.png
사용: python3 v2/verify_10_30_live.py
"""
import os, sys, time, re
os.environ['LD_LIBRARY_PATH'] = '/workspace/.libs:/workspace/.chromedeps/lib' + (':' + os.environ.get('LD_LIBRARY_PATH') if os.environ.get('LD_LIBRARY_PATH') else '')
from playwright.sync_api import sync_playwright

EXE = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
ARGS = ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--single-process', '--no-zygote']
TS = int(time.time())
BASE = 'https://sheun149.github.io/herb-study/v2/?v=%d' % TS
OUT = '/workspace/downloads'
IDS = ['p%02d' % i for i in range(10, 31)]
BAD = re.compile(r'(undefined|NaN|>null<|\bnull\b)')
fails = []


def chk(name, cond, extra=''):
    print(('PASS ' if cond else 'FAIL ') + name + ((' — ' + str(extra)) if extra != '' else ''))
    if not cond:
        fails.append(name)


SCAN = r"""(sel)=>{
  const root=document.querySelector(sel); if(!root) return {html:'', txt:'', over:-1};
  const bad=/(undefined|NaN|>null<|\bnull\b)/;
  const txt=root.innerText||'';
  const over=[...root.querySelectorAll('.ls-tblwrap, .ls-fig, .ls-svg, table')]
    .filter(e=>e.scrollWidth>e.clientWidth+2).length;
  return {html:root.innerHTML, txt, over, h:txt.length,
          sw:document.documentElement.scrollWidth, iw:innerWidth};
}"""

with sync_playwright() as p:
    for W, H in ((390, 844), (360, 800)):
        b = p.chromium.launch(executable_path=EXE, args=ARGS)
        ctx = b.new_context(viewport={'width': W, 'height': H}, locale='ko-KR', timezone_id='Asia/Seoul')
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)

        def go(h):
            pg.goto(BASE + h, wait_until='load'); pg.wait_for_timeout(700)

        print('\n===== LIVE %d×%d — 교재 뷰 =====' % (W, H))
        for i in IDS:
            go('#/b/' + i)
            r = pg.evaluate(SCAN, '.main')
            secs = pg.evaluate("()=>document.querySelectorAll('.bk-sec').length")
            title = pg.evaluate("()=>{const h=document.querySelector('.l-title'); return h?h.innerText.trim():''}")
            chk('%s 교재 절 수 10+' % i, secs >= 10, secs)
            chk('%s 교재 undefined/NaN/null 0' % i, not BAD.search(r['txt'] or ''), (BAD.search(r['txt'] or '') or [''])[0])
            chk('%s 교재 표·도식 가로 넘침 0' % i, r['over'] == 0, r['over'])
            chk('%s 교재 문서 가로 넘침 없음' % i, r['sw'] <= r['iw'] + 1, '%s/%s' % (r['sw'], r['iw']))
            print('      %s %s · 절 %s' % (i, title, secs))

        print('\n===== LIVE %d×%d — 카드 뷰 =====' % (W, H))
        for i in IDS:
            go('#/bc/' + i); pg.wait_for_timeout(500)
            n = pg.evaluate("()=>document.querySelectorAll('.yc-card').length")
            want = pg.evaluate("(k)=>(typeof BOOK_CARDS!=='undefined'&&BOOK_CARDS[k])?BOOK_CARDS[k].length:-1", i)
            r = pg.evaluate(SCAN, '#ycFeed')
            over = pg.evaluate("""()=>[...document.querySelectorAll('.yc-card .yc-in')].filter(e=>{
                const body=e.closest('.yc-body'); if(!body) return false;
                const sc=parseFloat((e.parentElement.style.transform.match(/scale\\(([\\d.]+)\\)/)||[0,1])[1]);
                return e.offsetHeight*sc > body.clientHeight+2;}).length""")
            chk('%s 카드 장 수 = BOOK_CARDS' % i, n == want and n >= 15, '%s/%s' % (n, want))
            chk('%s 카드 undefined/NaN/null 0' % i, not BAD.search(r['txt'] or ''), (BAD.search(r['txt'] or '') or [''])[0])
            chk('%s 카드 도식 세로 넘침 0' % i, over == 0, over)
            chk('%s 카드 문서 가로 넘침 없음' % i, r['sw'] <= r['iw'] + 1, '%s/%s' % (r['sw'], r['iw']))

        print('\n===== LIVE %d×%d — 처음 버튼 (신규 강) =====' % (W, H))
        for i in ['p10', 'p20', 'p30']:
            go('#/bc/' + i); pg.wait_for_timeout(500)
            pg.evaluate("()=>ycJump(2,false)"); pg.wait_for_timeout(500)
            before = pg.evaluate("()=>ycCurIdx()")
            geom = pg.evaluate("""()=>{
              const d=document.querySelector('.yc-dock'), f=document.getElementById('ycFirst'), n=document.getElementById('ycNext');
              const fr=f.getBoundingClientRect(), nr=n.getBoundingClientRect();
              return {w:innerWidth, sw:document.documentElement.scrollWidth,
                      overlap: (fr.right > nr.left - 1),
                      inbox: fr.left >= 0 && nr.right <= innerWidth + 0.5};}""")
            dis3 = pg.evaluate("()=>document.getElementById('ycFirst').disabled")
            pg.click('#ycFirst'); pg.wait_for_timeout(700)
            after = pg.evaluate("()=>ycCurIdx()")
            dis1 = pg.evaluate("()=>document.getElementById('ycFirst').disabled")
            chk('%s 3장→처음 누르면 1장' % i, before == 2 and after == 0, '%s→%s' % (before, after))
            chk('%s 독 겹침/넘침 없음' % i, (not geom['overlap']) and geom['inbox'] and geom['sw'] <= geom['w'] + 1, geom)
            chk('%s 3장 활성·1장 비활성' % i, (dis3 is False) and (dis1 is True), '%s/%s' % (dis3, dis1))

        print('\n===== LIVE %d×%d — 기존 유지 =====' % (W, H))
        for i in ['p01', 'p09']:
            go('#/b/' + i)
            secs = pg.evaluate("()=>document.querySelectorAll('.bk-sec').length")
            r = pg.evaluate(SCAN, '.main')
            chk('%s 교재 유지' % i, secs >= 10 and not BAD.search(r['txt'] or ''), secs)
        go('#/yt')
        yt = pg.evaluate("()=>({steps:Object.keys(CARD_STEPS||{}).length})")
        chk('유튜브 46스텝 카드 유지', yt['steps'] == 46, yt['steps'])
        go('#/yc/b0-1'); pg.wait_for_timeout(300)
        yc = pg.evaluate("()=>document.querySelectorAll('.yc-card').length")
        chk('유튜브 카드 첫 스텝 22장', yc == 22, yc)

        if W == 390:
            # 스크린샷 — 30강 카드 첫 장과 28강 교재 상단
            try:
                go('#/bc/p30'); pg.wait_for_timeout(600)
                pg.screenshot(path=os.path.join(OUT, 'herb-study-10-21-live.png'))
                go('#/b/p10'); pg.wait_for_timeout(400)
                pg.screenshot(path=os.path.join(OUT, 'herb-study-10-21-live-lesson.png'))
                print('SHOT saved herb-study-10-21-live.png · herb-study-10-21-live-lesson.png')
            except Exception as e:
                chk('스크린샷 저장', False, str(e))

        chk('LIVE %d×%d 페이지/콘솔 오류 0' % (W, H), len(errs) == 0, errs[:3])
        ctx.close(); b.close()

print('\n결과:', 'ALL PASS' if not fails else ('FAIL %d — %s' % (len(fails), fails[:20])))
sys.exit(1 if fails else 0)
