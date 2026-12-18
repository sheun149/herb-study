#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — 10~30 교재·카드 로컬 전수 검증 (2026-12-18).

검증 항목 (390×844 · 360×800 두 크기)
 · 교재(#/b/pXX): 절 수 10+ · undefined/NaN/null 0 · 표·도식 가로 넘침 0 · 문서 가로 넘침 0
 · 카드(#/bc/pXX): 장 수 = BOOK_CARDS[pXX] · undefined/NaN/null 0 · 도식 세로 넘침 0
 · '처음' 버튼: 3장에서 누르면 1장으로, 1장에서 비활성 · 독 겹침/넘침 0
 · 01~09·유튜브 46스텝 유지(훼손 없음) 확인
사용: python3 v2/verify_10_30_local.py
"""
import os, sys, re
os.environ['LD_LIBRARY_PATH'] = '/workspace/.libs:/workspace/.chromedeps/lib' + (':' + os.environ['LD_LIBRARY_PATH'] if os.environ.get('LD_LIBRARY_PATH') else '')
from playwright.sync_api import sync_playwright

EXE = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
ARGS = ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--single-process', '--no-zygote']
HTML = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), 'index.html'))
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

        print('\n===== %d×%d — 교재 뷰 =====' % (W, H))
        for i in IDS:
            pg.goto(HTML + '#/b/' + i, wait_until='load'); pg.wait_for_timeout(600)
            r = pg.evaluate(SCAN, '.main')
            secs = pg.evaluate("()=>document.querySelectorAll('.bk-sec').length")
            quiz = pg.evaluate("()=>document.querySelectorAll('.bk-quiz-q, .qz-q').length")
            use_n = pg.evaluate("()=>document.querySelectorAll('.bk-use-row, .use-row').length")
            title = pg.evaluate("()=>{const h=document.querySelector('.l-title'); return h?h.innerText.trim():''}")
            chk('%s 교재 절 수 10+' % i, secs >= 10, secs)
            chk('%s 교재 undefined/NaN/null 0' % i, not BAD.search(r['txt'] or ''), (BAD.search(r['txt'] or '') or [''])[0])
            chk('%s 교재 표·도식 가로 넘침 0' % i, r['over'] == 0, r['over'])
            chk('%s 교재 문서 가로 넘침 없음' % i, r['sw'] <= r['iw'] + 1, '%s/%s' % (r['sw'], r['iw']))
            print('      %s %s · 절 %s · 퀴즈문항 %s · 활용사례 %s' % (i, title, secs, quiz, use_n))

        print('\n===== %d×%d — 카드 뷰 =====' % (W, H))
        for i in IDS:
            pg.goto(HTML + '#/bc/' + i, wait_until='load'); pg.wait_for_timeout(900)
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

        print('\n===== %d×%d — 처음 버튼 (신규 강) =====' % (W, H))
        for i in ['p10', 'p16', 'p22', 'p28', 'p30']:
            pg.goto(HTML + '#/bc/' + i, wait_until='load'); pg.wait_for_timeout(1000)
            pg.evaluate("()=>ycJump(2,false)"); pg.wait_for_timeout(500)
            before = pg.evaluate("()=>ycCurIdx()")
            geom = pg.evaluate("""()=>{
              const d=document.querySelector('.yc-dock'), f=document.getElementById('ycFirst'), n=document.getElementById('ycNext');
              const fr=f.getBoundingClientRect(), nr=n.getBoundingClientRect(), dr=d.getBoundingClientRect();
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

        print('\n===== %d×%d — 기존 01~09·유튜브 유지 =====' % (W, H))
        for i in ['p01', 'p05', 'p09']:
            pg.goto(HTML + '#/b/' + i, wait_until='load'); pg.wait_for_timeout(600)
            secs = pg.evaluate("()=>document.querySelectorAll('.bk-sec').length")
            r = pg.evaluate(SCAN, '.main')
            chk('%s 교재 유지(절 10+, 오류 0)' % i, secs >= 10 and not BAD.search(r['txt'] or ''), secs)
            pg.goto(HTML + '#/bc/' + i, wait_until='load'); pg.wait_for_timeout(800)
            n = pg.evaluate("()=>document.querySelectorAll('.yc-card').length")
            chk('%s 카드 유지(18장+)' % i, n >= 18, n)
        pg.goto(HTML + '#/yt', wait_until='load'); pg.wait_for_timeout(700)
        yt = pg.evaluate("()=>({steps:Object.keys(CARD_STEPS||{}).length, cur:(typeof CURRICULUM!=='undefined')?CURRICULUM.length:0})")
        chk('유튜브 46스텝 카드 유지', yt['steps'] == 46, yt['steps'])
        pg.goto(HTML + '#/yc/b0-1', wait_until='load'); pg.wait_for_timeout(800)
        yc = pg.evaluate("()=>document.querySelectorAll('.yc-card').length")
        chk('유튜브 카드 첫 스텝 22장', yc == 22, yc)

        chk('%d×%d 페이지/콘솔 오류 0' % (W, H), len(errs) == 0, errs[:3])
        ctx.close(); b.close()

print('\n결과:', 'ALL PASS' if not fails else ('FAIL %d — %s' % (len(fails), fails[:20])))
sys.exit(1 if fails else 0)
