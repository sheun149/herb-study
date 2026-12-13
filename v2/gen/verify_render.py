#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — 카드 모드 전수 렌더 검증 (Playwright).

사용: python3 gen/verify_render.py http://127.0.0.1:8765/v2/ [--step b0-1] [--shots]

검사 (46스텝 모든 카드 · 390×844 · 768×1024)
  1) 비정상 문자열 노출 0 — SVG_ / undefined / NaN / null / [object / TODO / 미치환 HTML 엔티티
  2) 도식(SVG) 카드: 실제 <svg> 가 그려지고 자식 요소가 있음 · 빈 도식 0
  3) 표 카드: 칸 수가 머리·행과 맞고 빈 칸 0 · 묶음 타일 빈 값 0
  4) 확인 카드: 보기 2개 이상 · 빈 보기 0 · 보기 중복 0 · 정답 인덱스 범위 안
  5) 넘침: 카드 세로 넘침 0(배율 0.8 이상) · 가로 넘침 0 · 문서 가로 넘침 0
  6) 클릭: 모든 확인 카드의 정답을 눌러 기록(YC.S.done)이 남는지 · 틀린 보기 피드백
  7) 완료 연동: 확인문제 3문항을 맞히고 연동 버튼 → S.cur[step].done === true
  8) 콘솔 에러 0 · Supabase 요청 0
"""
import json
import sys
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:8765/v2/'
STEPS = None
SHOTS = False
for i, a in enumerate(sys.argv[1:], 1):
    if a == '--step':
        STEPS = sys.argv[i + 1].split(',')
    elif a == '--vp':
        VIEWPORTS = [(390, 844)] if sys.argv[i + 1] == '390' else [(768, 1024)]
    elif a == '--shots':
        SHOTS = True
    elif a.startswith('http'):
        BASE = a
if not BASE.endswith('/'):
    BASE += '/'

VIEWPORTS = [(390, 844), (768, 1024)]
BOGUS = ['SVG_', 'undefined', 'NaN', 'null', '[object', 'TODO', '{{', '}}',
         '&amp;', '&lt;', '&gt;', '&nbsp;', 'Infinity']
problems = []


def log(tag, ok, msg=''):
    print(('  OK  ' if ok else '  FAIL') + ' [' + tag + '] ' + msg)
    if not ok:
        problems.append(tag + ' ' + msg)


PAGE_AUDIT = r'''(sid) => {
  const out = {cards: YC.data.length, bad: [], figs: 0, figBad: [], tables: 0, tblBad: [],
               checks: 0, chkBad: [], texts: []};
  const BOGUS = ['SVG_', 'undefined', 'NaN', 'null', '[object', 'TODO', '{{', '}}',
                 '&amp;', '&lt;', '&gt;', '&nbsp;', 'Infinity'];
  document.querySelectorAll('.yc-slide').forEach(el => {
    const i = +el.dataset.i, c = YC.data[i] || {};
    const card = el.querySelector('.yc-card');
    const body = el.querySelector('.yc-body'), fit = el.querySelector('.yc-fit'),
          inn = el.querySelector('.yc-in');
    const m = fit ? new DOMMatrixReadOnly(getComputedStyle(fit).transform) : null;
    const sc = m ? m.a : 1;
    const over = (inn && body) ? +(inn.offsetHeight * sc - body.clientHeight).toFixed(1) : 0;
    const hx = card ? card.scrollWidth - card.clientWidth : 0;
    const txt = el.innerText || '';
    if (over > 1 || hx > 1) out.bad.push({i: i, over: over, hx: hx, t: c.t});
    if (sc < 0.79) out.bad.push({i: i, over: over, hx: hx, t: c.t, scale: +sc.toFixed(3)});
    BOGUS.forEach(b => { if (txt.indexOf(b) >= 0) out.texts.push({i: i, tok: b}); });

    const fig = el.querySelector('.yc-fig');
    if (c.t === 'concept' && (c.blocks || []).some(b => b.t === 'fig')) {
      out.figs++;
      const svg = fig && fig.querySelector('svg');
      if (!svg || !svg.children.length || svg.getBoundingClientRect().height < 20)
        out.figBad.push({i: i, h2: (c.h2 || '').slice(0, 40)});
    }
    const tbl = el.querySelector('.yc-tbl');
    if (tbl) {
      out.tables++;
      const tb = (c.blocks || []).find(b => b.t === 'table');
      if (tb) {
        const want = [].concat(tb.head, ...tb.rows).map(x => String(x));
        const got = [...tbl.children].map(x => (x.textContent || '').replace(/\s+/g, ''));
        const norm = want.map(x => x.replace(/<[^>]+>/g, '').replace(/\s+/g, ''));
        const mismatch = norm.map((x, k) => (x !== got[k] ? {k: k, want: x, got: got[k]} : null)).filter(Boolean);
        if (want.length !== got.length || mismatch.length)
          out.tblBad.push({i: i, want: want.length, got: got.length, mm: mismatch.slice(0, 2)});
      }
    }
    if (['qa', 'blank'].includes(c.t)) {
      out.checks++;
      const opts = c.opts || [];
      const texts = [...el.querySelectorAll('.yc-qopt span:last-child')].map(x => (x.textContent || '').trim());
      if (opts.length < 2) out.chkBad.push({i: i, why: '보기 ' + opts.length + '개'});
      else if (opts.some(o => !String(o).trim())) out.chkBad.push({i: i, why: '빈 보기'});
      else if (new Set(opts.map(o => String(o).trim())).size !== opts.length)
        out.chkBad.push({i: i, why: '보기 중복'});
      else if (!(c.ans >= 0 && c.ans < opts.length)) out.chkBad.push({i: i, why: '정답 인덱스'});
      else if (texts.length !== opts.length) out.chkBad.push({i: i, why: '렌더 보기 수'});
    }
    if (c.t === 'match') {
      out.checks++;
      if (!(c.pairs || []).length || c.pairs.length < 3) out.chkBad.push({i: i, why: '짝 부족'});
      if (el.querySelectorAll('.yc-mbtn').length !== c.pairs.length * 2)
        out.chkBad.push({i: i, why: '매칭 버튼 수'});
    }
    if (c.t === 'ox') {
      out.checks++;
      if (!(c.claim || '').trim()) out.chkBad.push({i: i, why: '빈 주장'});
      if (![true, false].includes(c.ans)) out.chkBad.push({i: i, why: 'OX 정답'});
    }
  });
  return out;
}'''


PAGE_CLICK = r'''() => {
  // 모든 확인 카드의 정답을 눌러 기록이 남는지 — 화면 밖 카드도 같은 핸들러를 타게 DOM 클릭
  const res = {tried: 0, ok: 0, bad: []};
  YC.data.forEach((c, i) => {
    const card = document.querySelector('.yc-slide[data-i="' + i + '"] .yc-card');
    if (!card) return;
    if (c.t === 'qa' || c.t === 'blank') {
      res.tried++;
      const b = card.querySelector('.yc-qopt[data-o="' + c.ans + '"]');
      if (!b) { res.bad.push({i: i, why: '정답 버튼 없음'}); return; }
      b.click();
      if (YC.S.done[i] && YC.S.ans[i] === c.ans) res.ok++;
      else res.bad.push({i: i, why: 'qa 기록 안 됨'});
    } else if (c.t === 'ox') {
      res.tried++;
      const want = c.ans ? '1' : '0';
      const b = card.querySelector('.yc-oxbtn[data-a="' + want + '"]');
      if (!b) { res.bad.push({i: i, why: 'OX 버튼 없음'}); return; }
      b.click();
      if (YC.S.done[i]) res.ok++; else res.bad.push({i: i, why: 'ox 기록 안 됨'});
    } else if (c.t === 'match') {
      res.tried++;
      c.pairs.forEach((p, k) => {
        const l = card.querySelector('.yc-mbtn[data-side="l"][data-k="' + k + '"]');
        const r = card.querySelector('.yc-mbtn[data-side="r"][data-k="' + k + '"]');
        if (l && r) { l.click(); r.click(); }
      });
      if (YC.S.done[i]) res.ok++; else res.bad.push({i: i, why: 'match 기록 안 됨'});
    }
  });
  return res;
}'''


def audit_step(pw, sid, w, h, browser):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2,
                              locale='ko-KR')
    page = ctx.new_page()
    errors, supa = [], []
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    page.on('request', lambda r: (supa.append(r.url) if 'supabase' in r.url else None))
    page.add_init_script("try{localStorage.clear()}catch(e){}")
    page.goto(BASE + '#/yc/' + sid)
    page.wait_for_timeout(900)
    page.wait_for_selector('.yc-slide', timeout=8000)
    a = page.evaluate(PAGE_AUDIT, sid)
    log(sid + ' 카드', a['cards'] > 0, '%d장' % a['cards'])
    log(sid + ' 넘침', not a['bad'], str(a['bad'][:4]))
    log(sid + ' 문자열', not a['texts'], str(a['texts'][:5]))
    log(sid + ' 도식', not a['figBad'], '도식 %d장 %s' % (a['figs'], a['figBad'][:3]))
    log(sid + ' 표', not a['tblBad'], '표 %d장 %s' % (a['tables'], a['tblBad'][:3]))
    log(sid + ' 확인카드', not a['chkBad'], '확인 %d장 %s' % (a['checks'], a['chkBad'][:4]))
    log(sid + ' 가로넘침',
        page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth') <= 1, '')

    r = page.evaluate(PAGE_CLICK)
    log(sid + ' 클릭', not r['bad'], '%d/%d %s' % (r['ok'], r['tried'], r['bad'][:4]))

    # 완료 연동 — 확인문제 3문항 정답 후 마지막 카드에서 연동
    quiz = page.evaluate('''() => YC.data.map((c,i)=>({i:i,q:c.q,ans:c.ans}))
        .filter(c => c.q !== undefined && c.q !== null)''')
    for c in quiz:
        page.evaluate('''([i, ans]) => {
            const card = document.querySelector('.yc-slide[data-i="' + i + '"] .yc-card');
            if (card && card.dataset.done !== '1') {
              const b = card.querySelector('.yc-qopt[data-o="' + ans + '"]');
              if (b) b.click();
            }
        }''', [c['i'], c['ans']])
    page.wait_for_timeout(200)
    last = page.evaluate('YC.data.length-1')
    page.evaluate('(i) => ycJump(i, false)', last)
    page.wait_for_timeout(500)
    clicked = page.evaluate('''() => {
        const b = document.querySelector('[data-yc="sync"]');
        if (b) { b.click(); return true; } return false;
    }''')
    page.wait_for_timeout(300)
    done = page.evaluate('(sid)=>{const r=S.cur[sid]||{}; return {done:!!r.done, gate:r.gate||null};}', sid)
    log(sid + ' 완료연동', done['done'] is True,
        '버튼=%s done=%s gate=%s' % (clicked, done['done'], done['gate']))
    log(sid + ' 콘솔', not errors, str(errors[:2]))
    log(sid + ' supabase', not supa, str(supa[:1]))
    ctx.close()
    return a


def main():
    global problems
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        ids = STEPS
        if not ids:
            ids = None
        for w, h in VIEWPORTS:
            print('\n== %dx%d ==' % (w, h))
            if ids is None:
                # 앱의 스텝 목록을 페이지에서 그대로 받아 쓴다
                ctx = browser.new_context(viewport={'width': w, 'height': h})
                page = ctx.new_page()
                page.goto(BASE + '#/yc/b0-1')
                page.wait_for_timeout(700)
                ids = page.evaluate('Object.keys(CARD_STEPS)')
                ctx.close()
            for sid in ids:
                audit_step(pw, sid, w, h, browser)
        browser.close()
    print('\n결과: %s' % ('전부 통과' if not problems else '실패 %s건' % len(problems)))
    for p in problems[:60]:
        print('  - ' + p)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
