#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — 카드 모드 브라우저 검증 (Playwright).

사용: python3 gen/verify_ui.py http://127.0.0.1:8765/v2/ [--shot 반납경로]
검사
  1) 강의를 처음 열면 카드 모드(#/yc/<id>)가 기본 — 저장된 선택이 없을 때
  2) `교재` 토글 → 교재 모드(#/y/<id>), `카드` 토글 → 카드 모드 복귀
  3) 화면 폭 390×844 · 768×1024 에서 카드 넘침(세로·가로) 0
  4) b0-1 확인문제 3문항 정답 → S.cur['b0-1'].done === true
  5) 콘솔 에러 0 · Supabase 요청 0
"""
import json
import sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8765/v2/'
SHOT = None
if '--shot' in sys.argv:
    SHOT = sys.argv[sys.argv.index('--shot') + 1]

VIEWPORTS = [(390, 844), (768, 1024)]
problems = []


def log(tag, ok, msg=''):
    print(('  OK  ' if ok else '  FAIL') + ' [' + tag + '] ' + msg)
    if not ok:
        problems.append(tag + ' ' + msg)


def check_viewport(pw, w, h):
    print('\n== %dx%d ==' % (w, h))
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2,
                        locale='ko-KR')
    page = ctx.new_page()
    errors, supa, reqs = [], [], []
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    page.on('request', lambda r: (supa.append(r.url) if 'supabase' in r.url else None))
    page.add_init_script("try{localStorage.clear()}catch(e){}")   # 처음 여는 상태

    # 1) 강의를 열면 카드 모드
    page.goto(BASE + '#/y/b0-1')
    page.wait_for_timeout(1600)
    log('기본카드', page.evaluate('location.hash') == '#/yc/b0-1', 'hash=' + page.evaluate('location.hash'))
    n = page.evaluate('(typeof CARD_STEPS!=="undefined" && CARD_STEPS["b0-1"]||[]).length')
    log('카드수', n > 0, 'b0-1 %d장' % n)
    log('카드렌더', page.evaluate('!!document.querySelector(".yc-feed .yc-slide")'), '')

    # 2) 넘침 — 모든 카드
    data = page.evaluate('''() => [...document.querySelectorAll('.yc-slide')].map((el,i)=>{
        const body=el.querySelector('.yc-body'), fit=el.querySelector('.yc-fit'), inn=el.querySelector('.yc-in');
        const m=fit? new DOMMatrixReadOnly(getComputedStyle(fit).transform):null;
        const sc=m? m.a:1;
        return {i:i, over: inn&&body? +(inn.offsetHeight*sc - body.clientHeight).toFixed(1):0,
                hx: el.querySelector('.yc-card').scrollWidth - el.querySelector('.yc-card').clientWidth,
                t: (YC.data[i]||{}).t};
    })''')
    bad = [c for c in data if c['over'] > 1 or c['hx'] > 1]
    log('카드넘침', not bad, '넘친 카드 %d장 %s' % (len(bad), bad[:4]))
    min_scale = page.evaluate('''() => Math.min(...[...document.querySelectorAll('.yc-fit')].map(f=>{
        const m=new DOMMatrixReadOnly(getComputedStyle(f).transform); return m.a;}))''')
    log('최소배율', min_scale >= 0.74, 'scale %.3f' % min_scale)
    log('가로넘침', page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth') <= 1,
        'doc %d' % page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth'))

    # 3) 스크린샷 (390 기준) — 개념 카드 · 매칭 카드
    if SHOT and w == 390:
        page.evaluate('''()=>{const f=document.getElementById('ycFeed'); f.scrollTo({top:0});}''')
        page.wait_for_timeout(900)
        page.screenshot(path=SHOT.replace('.png', '-card.png'))
        mi = page.evaluate('''()=>YC.data.findIndex(c=>c.t==='match')''')
        page.evaluate('(i)=>ycJump(i,false)', mi)
        page.wait_for_timeout(1200)
        page.screenshot(path=SHOT.replace('.png', '-match.png'))
        print('    shot:', SHOT.replace('.png', '-card.png'), '/', SHOT.replace('.png', '-match.png'))

    # 4) 확인문제 3문항 풀고 완료 연동
    quiz = page.evaluate('''() => YC.data.map((c,i)=>({i:i,t:c.t,src:c.src,q:c.q,ans:c.ans})).filter(c=>c.t==='qa'&&c.src==='quiz')''')
    log('퀴즈카드', len(quiz) == 3, '%d장 %s' % (len(quiz), [c['q'] for c in quiz]))
    for c in sorted(quiz, key=lambda x: x['q']):
        sel = '.yc-slide[data-i="%d"] .yc-qopt[data-o="%d"]' % (c['i'], c['ans'])
        page.evaluate('(i)=>ycJump(i,false)', c['i'])
        page.wait_for_timeout(700)
        try:
            page.locator(sel).click(timeout=2500)      # 실제 탭(좌표 클릭)
        except Exception:
            pass
        page.wait_for_timeout(350)
        if page.evaluate('(i)=>YC.S.ans[i]', c['i']) is None:
            page.locator(sel).evaluate('el=>el.click()')   # 좌표가 흔들렸을 때 — 같은 버튼의 click 이벤트
            page.wait_for_timeout(350)
        log('퀴즈%d' % (c['q'] + 1), page.evaluate('(i)=>YC.S.ans[i]===YC.data[i].ans', c['i']),
            'ans=%s' % page.evaluate('(i)=>YC.S.ans[i]', c['i']))
    page.wait_for_timeout(300)
    done_before = page.evaluate('!!(S.cur["b0-1"]&&S.cur["b0-1"].done)')
    log('연동전', done_before is False, 'done=%s' % done_before)
    last = page.evaluate('YC.data.length-1')
    page.evaluate('(i)=>ycJump(i,false)', last)
    page.wait_for_timeout(900)
    try:
        page.locator('[data-yc="sync"]').click(timeout=2500)
    except Exception:
        page.evaluate('''()=>{const b=document.querySelector('[data-yc="sync"]'); if(b) b.click();}''')
    page.wait_for_timeout(400)
    res = page.evaluate('''()=>{const r=S.cur['b0-1']||{}; return {done:!!r.done, gate:r.gate||null};}''')
    log('완료연동', res['done'] is True, 'done=%s gate=%s' % (res['done'], res['gate']))

    # 5) 토글 — 교재 → 카드
    page.goto(BASE + '#/y/b0-1')
    page.wait_for_timeout(900)
    page.evaluate('''()=>{document.getElementById('ycFeed').scrollTo({top:0});}''')
    page.wait_for_timeout(200)
    page.locator('.yc-mode-seg a[href="#/y/b0-1"]').click()
    page.wait_for_timeout(900)
    log('교재전환', page.evaluate('location.hash') == '#/y/b0-1' and
        page.evaluate('!!document.querySelector("#view .gate, #view .f-sec")'), 'hash=' + page.evaluate('location.hash'))
    page.locator('.ymode-seg a[href="#/yc/b0-1"]').click()
    page.wait_for_timeout(900)
    log('카드복귀', page.evaluate('location.hash') == '#/yc/b0-1' and page.evaluate('!!document.querySelector(".yc-feed")'),
        'hash=' + page.evaluate('location.hash'))

    # 6) 기억 — 교재를 고른 뒤 다른 강의를 열면 교재
    page.locator('.yc-mode-seg a[href="#/y/b0-1"]').click()
    page.wait_for_timeout(700)
    page.goto(BASE + '#/y/b0-2')
    page.wait_for_timeout(900)
    log('교재기억', page.evaluate('location.hash') == '#/y/b0-2', 'hash=' + page.evaluate('location.hash'))
    page.locator('.ymode-seg a[href="#/yc/b0-2"]').click()
    page.wait_for_timeout(800)
    page.goto(BASE + '#/y/b0-3')
    page.wait_for_timeout(900)
    log('카드기억', page.evaluate('location.hash') == '#/yc/b0-3', 'hash=' + page.evaluate('location.hash'))

    # 7) 콘솔·네트워크
    log('콘솔', not errors, str(errors[:3]))
    log('supabase', not supa, str(supa[:2]))
    ctx.close()
    b.close()


with sync_playwright() as pw:
    for w, h in VIEWPORTS:
        check_viewport(pw, w, h)

print('\n결과: %s' % ('전부 통과' if not problems else '실패 %d건' % len(problems)))
sys.exit(1 if problems else 0)
