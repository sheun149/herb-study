#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 라이브 검증 — 보중익기탕 카드 24장 · 교재 뷰 undefined/NaN/null 0건.

· 카드: https://sheun149.github.io/herb-study/v2/#/bc/p01 — 24장을 끝까지 넘기며
  매 장의 화면 텍스트와 카드 HTML을 훑어 undefined·NaN·null 을 찾는다. 콘솔/페이지 에러도 센다.
· 교재: #/b/p01 — 본문 16절을 훑어 같은 기준으로 본다.
· 카드 8/24 '소변빈삭 — 못 조여서' 를 스크린샷으로 남긴다.
사용: python3 v2/live_check_bojung.py
"""
import json, os, sys, time
os.environ['LD_LIBRARY_PATH'] = '/workspace/.libs:/workspace/.chromedeps/lib' + (':' + os.environ['LD_LIBRARY_PATH'] if os.environ.get('LD_LIBRARY_PATH') else '')
from playwright.sync_api import sync_playwright

EXE = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
ARGS = ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--single-process', '--no-zygote']
TS = int(time.time())
BASE = 'https://sheun149.github.io/herb-study/v2/?v=775aee5&t=%d' % TS
SHOT = '/workspace/downloads/herb-study-bojung-card8-fixed.png'
fails = []
def chk(name, cond, x=''):
    print(('PASS ' if cond else 'FAIL ') + name + ((' — ' + str(x)) if x != '' else ''))
    if not cond: fails.append(name)

BAD = r"/(undefined|NaN|>null<|\bnull\b)/"

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE, args=ARGS)
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True, locale='ko-KR', timezone_id='Asia/Seoul')
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)

    # ── 카드 모드 ──
    pg.goto(BASE + '#/bc/p01', wait_until='load'); pg.wait_for_timeout(2200)
    r = pg.evaluate("""()=>({cards:document.querySelectorAll('.yc-card').length,
        name:document.querySelector('.yc-name b, .yc-name > span')?.innerText||document.querySelector('.yc-name')?.innerText||'',
        idx:ycCurIdx(), sw:document.documentElement.scrollWidth, w:innerWidth})""")
    chk('라이브 카드 24장 로드', r['cards'] == 24 and r['idx'] == 0, r)
    chk('라이브 카드 넘침 없음', r['sw'] <= r['w'] + 1, (r['sw'], r['w']))

    walk = []
    bad_pages = []
    c8 = {}
    def settle(target, tries=6):
        for _ in range(tries):
            if pg.evaluate("()=>ycCurIdx()") == target:
                return True
            pg.wait_for_timeout(350)
        pg.evaluate("(i)=>ycJump(i,false)", target)
        pg.wait_for_timeout(450)
        return pg.evaluate("()=>ycCurIdx()") == target

    for i in range(24):
        if i > 0:
            pg.click('#ycNext')
            settle(i)
        st = pg.evaluate("""(i)=>{
          const cards = ycEl('ycFeed').querySelectorAll('.yc-card');
          const card = cards[i] || document.querySelector('.yc-card');
          const on = ycEl('ycFeed');
          return {i:i, idx:ycCurIdx(), title:(card?.querySelector('.yc-h2')?.innerText||'').slice(0,60),
                  txt: card ? card.innerText : '', html: card ? card.innerHTML : '',
                  onScreen: !!card && Math.abs(card.getBoundingClientRect().top - on.getBoundingClientRect().top) < on.clientHeight,
                  step:(card?.querySelector('.yc-step')?.innerText||''),
                  tiles: card ? card.querySelectorAll('.yc-tiles .yc-ti').length : 0};
        }""", i)
        bad = pg.evaluate("(t)=>/undefined|NaN|>null<|\\bnull\\b/.test(t)", st['txt'] + ' ' + st['html'])
        walk.append({'n': i + 1, 'step': st['step'], 'title': st['title'], 'bad': bad, 'onScreen': st['onScreen']})
        if bad: bad_pages.append((i + 1, st['title']))
        if i == 7: c8 = st
    chk('라이브 24장 전부 undefined/NaN/null 0건', len(bad_pages) == 0, bad_pages)
    chk('라이브 24장 차례로 화면에', all(w['onScreen'] for w in walk), [w['n'] for w in walk if not w['onScreen']])
    chk('라이브 24장 단계 표시 1~24', [w['n'] for w in walk] == [int(w['step'].split('/')[0].split('·')[-1].strip()) for w in walk], [w['step'] for w in walk][:3])
    chk('라이브 카드 8/24 제목', ('8/24' in (c8.get('step') or '')) and ('소변빈삭' in (c8.get('title') or '')), (c8.get('step'), c8.get('title')))
    chk('라이브 카드 8 타일 4개', c8.get('tiles') == 4, c8.get('tiles'))
    chk('라이브 카드 8 타일 문구', all(k in (c8.get('txt') or '') for k in ['소변빈삭', '잔뇨감', '요실금', '방광염', '조금만 차도 마렵다']), (c8.get('txt') or '')[:120].replace('\n', ' '))

    # 카드 8로 되돌아가 스크린샷
    pg.goto(BASE + '#/bc/p01', wait_until='load'); pg.wait_for_timeout(1800)
    for _ in range(7):
        pg.click('#ycNext'); pg.wait_for_timeout(620)
    settle(7)
    pg.evaluate("()=>{const t=document.querySelector('#ycToast'); if(t) t.style.display='none';}")
    pg.wait_for_timeout(500)
    pg.screenshot(path=SHOT)
    cur = pg.evaluate("()=>({idx:ycCurIdx(), step:document.querySelectorAll('.yc-card')[7]?.querySelector('.yc-step')?.innerText||'', title:document.querySelectorAll('.yc-card')[7]?.querySelector('.yc-h2')?.innerText||''})")
    chk('라이브 스크린샷 카드 8/24', cur['idx'] == 7 and '8/24' in cur['step'] and '소변빈삭' in cur['title'], cur)

    # ── 교재 뷰 ──
    pg.goto(BASE + '#/b/p01', wait_until='load'); pg.wait_for_timeout(2400)
    r = pg.evaluate("""()=>{
      const txt = document.body.innerText;
      const secs = document.querySelectorAll('.bk-sec');
      const tiles = document.querySelectorAll('.ls-tile');
      const duo = document.querySelectorAll('.ls-duoc');
      const reasons = document.querySelectorAll('.ls-reason');
      const tbl = document.querySelectorAll('.ls-tbl');
      return {secs:secs.length, tiles:tiles.length, duo:duo.length, reasons:reasons.length, tbl:tbl.length,
              svg:document.querySelectorAll('.ls-fig svg').length, quiz:document.querySelectorAll('.bk-q').length,
              bad:/undefined|NaN|>null<|\\bnull\\b/.test(txt), sw:document.documentElement.scrollWidth, w:innerWidth,
              tileTxt:[...tiles].map(x=>x.innerText.replace(/\\n/g,'/')).join(' | ').slice(0,300),
              reasonTxt:[...reasons].map(x=>x.innerText.replace(/\\n/g,'/')).slice(0,2)};
    }""")
    chk('라이브 교재 16절', r['secs'] == 16, r['secs'])
    chk('라이브 교재 타일·비교·이유 렌더', r['tiles'] >= 4 and r['duo'] >= 2 and r['reasons'] >= 5, (r['tiles'], r['duo'], r['reasons']))
    chk('라이브 교재 undefined/NaN/null 0건', not r['bad'], r['tileTxt'][:160])
    chk('라이브 교재 넘침 없음', r['sw'] <= r['w'] + 1, (r['sw'], r['w']))
    pg.screenshot(path='/workspace/downloads/herb-study-bojung-book-tiles.png')
    pg.evaluate("()=>{const el=document.body.innerText.indexOf('교재가 드는 네 가지 증상');}")
    # 타일 구간 캡처
    pg.evaluate("""()=>{const t=document.querySelector('.ls-tiles'); if(t) window.scrollTo(0, t.getBoundingClientRect().top+window.scrollY-140);}""")
    pg.wait_for_timeout(500)
    pg.screenshot(path='/workspace/downloads/herb-study-bojung-book-tiles-zoom.png')

    # 다른 화면(홈·커리큘럼·유튜브 한 스텝 카드)도 undefined 0건
    for route, kw in [('', '한약'), ('#/b/cur', '보중익기탕'), ('#/b/quiz', '확인'), ('#/yc/b0-1', '')]:
        pg.goto(BASE + route, wait_until='load'); pg.wait_for_timeout(1600)
        d = pg.evaluate("()=>({bad:/undefined|NaN|>null<|\\bnull\\b/.test(document.body.innerText), t:(document.body.innerText||'').slice(0,40)})")
        chk('라이브 화면 %s undefined 0건' % (route or '#/'), not d['bad'], d['t'].replace('\n', ' '))

    chk('라이브 콘솔/페이지 에러 0건', len(errs) == 0, errs[:3])
    b.close()

print()
print('카드 24장 훑기:')
for w in walk:
    if w['bad'] or not w['onScreen']:
        print('  !! %2d %s %s bad=%s onScreen=%s' % (w['n'], w['step'], w['title'], w['bad'], w['onScreen']))
print('  (위에 !! 가 없으면 24장 모두 정상)')
print()
print('결과: %s' % ('전부 통과' if not fails else '실패 %d — %s' % (len(fails), fails)))
print('스크린샷:', SHOT, os.path.exists(SHOT))
sys.exit(1 if fails else 0)
