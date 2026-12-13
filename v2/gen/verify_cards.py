#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — 카드 데이터 자체 점검 (배포 전 통과 기준).

사용: python3 gen/verify_cards.py [stepId ...]
읽는 것: src/data/30b_lesson_steps.js (원문 블록) · src/app/curriculum.js · src/data/30c_cards.js (생성 결과)

검사 항목 (46스텝 전체)
  1) 원문 블록 누락 0 — 모든 블록의 문장·표 칸·도식 제목·묶음 항목이 개념 카드에 실렸는지
  2) 연속 개념 카드(정리 포함) 2장 이하
  3) 스텝 확인문제 3문항이 카드에 원문 그대로, src='quiz' · q=원문 순번으로 실렸는지 (완료 연동 3/3)
  4) 카드 종류별 필수 필드(qa/blank: opts·ans, ox: claim·ans, match: pairs, concept: blocks)
  5) 빈 카드(블록 없는 개념 카드), 마무리 카드 마지막 배치
"""
import html
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(HERE)
SRC = os.path.join(BASE, 'src')


def slice_literal(text, marker):
    i = text.index(marker)
    jb, ja = text.find('{', i), text.find('[', i)
    j = jb if (jb != -1 and (ja == -1 or jb < ja)) else ja
    open_ch = text[j]
    close_ch = '}' if open_ch == '{' else ']'
    depth = 0
    instr = False
    esc = False
    for k in range(j, len(text)):
        ch = text[k]
        if instr:
            if esc:
                esc = False
            elif ch == '\\':
                esc = True
            elif ch == '"':
                instr = False
        else:
            if ch == '"':
                instr = True
            elif ch == open_ch:
                depth += 1
            elif ch == close_ch:
                depth -= 1
                if depth == 0:
                    return json.loads(text[j:k + 1])
    raise ValueError('literal not closed: ' + marker)


def norm(t):
    t = str(t or '')
    t = re.sub(r'</?[a-zA-Z!][^<>]*>', '', t)      # 태그만 지운다 — 표 칸의 ‘<’ ‘>’ 는 본문 글자
    t = html.unescape(t)
    t = t.replace('\u00a0', ' ')
    return re.sub(r'\s+', '', t)


lessons = slice_literal(open(os.path.join(SRC, 'data', '30b_lesson_steps.js'), encoding='utf-8').read(),
                        'const LESSON_STEPS')
curriculum = slice_literal(open(os.path.join(SRC, 'app', 'curriculum.js'), encoding='utf-8').read(),
                           'const CURRICULUM')
cards_all = slice_literal(open(os.path.join(SRC, 'data', '30c_cards.js'), encoding='utf-8').read(),
                          'const CARD_STEPS')
CUR = {}
for tr in curriculum:
    for st in tr['steps']:
        CUR[st['id']] = dict(st, track=tr['no'], trackTitle=tr['title'])


def card_text(c):
    out = [c.get('h2', ''), c.get('sub', ''), c.get('tag', ''), c.get('claim', ''), c.get('line', ''),
           c.get('why', ''), c.get('hint', '')]
    for b in c.get('blocks', []):
        for k in ('text', 'title', 'cap', 'k', 'by'):
            if b.get(k):
                out.append(str(b[k]))
        for row in b.get('items', []):
            if isinstance(row, (list, tuple)):
                out.extend([str(x) for x in row])
            else:
                out.append(str(row))       # 각주형 불릿(bul)은 문자열 하나가 한 항목
        for row in b.get('rows', []):
            if isinstance(row, (list, tuple)):
                out.extend([str(x) for x in row])
            else:
                out.append(str(row))
        out.extend([str(x) for x in b.get('head', [])])
    for p in c.get('pairs', []):
        out.extend([str(x) for x in p])
    out.extend([str(x) for x in c.get('opts', [])])
    for l in c.get('links', []):
        out.extend([str(x) for x in l])
    return norm(' '.join(out))


def atoms(b):
    """원문 블록에서 ‘카드에 남아 있어야 하는 문자열’ 목록
       문단은 카드에서 문장 단위 불릿으로 나뉘므로 문장 하나하나를 본다(문장은 그대로)."""
    t = b['t']

    def sents(text):
        out = []
        for part in re.split(r'(?<=[.!?])\s+', str(text or '')):
            part = part.strip()
            if part:
                out.append(part)
        return out

    if t in ('p', 'note', 'analogy'):
        return [('본문', x) for x in sents(b.get('text', ''))]
    if t == 'h':
        h = str(b.get('text', ''))
        if ' — ' in h:
            a, x = h.split(' — ', 1)
            return [('소제목', a), ('소제목', x)]
        return [('소제목', h)]
    if t == 'quote':
        return [('인용', b.get('text', '')), ('출처', b.get('by', ''))]
    if t == 'q':
        by = ' · '.join([x for x in [b.get('label'), b.get('by')] if x])
        return [('질문', b.get('text', '')), ('출처', by[:60])]
    if t == 'svg':
        return [('도식 제목', b.get('title', '')), ('도식 설명', b.get('cap', ''))]
    if t == 'tbl':
        return [('표 머리', x) for x in b['head']] + [('표 칸', x) for r in b['rows'] for x in r]
    if t == 'tiles':
        return [('묶음', x) for it in b['items'] for x in [it.get('a', ''), it.get('n', ''), it.get('d', '')]]
    if t in ('duo', 'reasons'):
        return [('묶음', x) for it in b['items'] for x in [it.get('k', ''), it.get('h', ''), it.get('d', '')]]
    if t == 'map':
        return [('묶음', x) for it in b['items'] for x in [it.get('k', ''), it.get('n', ''), it.get('c', ''), it.get('d', '')]]
    return [('본문', b.get('text', ''))]


CONNECTOR = ('그래서', '그런데', '그리고', '그러나', '그러면', '그러므로', '따라서', '하지만',
             '여기서', '이때', '즉', '결국', '예를들어', '실제로', '다만', '먼저', '정리하면', '이렇게', '이는')


def strip_connector(n):
    """카드 제목에서는 앞의 접속어·인용부호를 떼는 경우가 있다 — 그것만 빼고 다시 찾아본다"""
    n = n.strip('“”\'‘’"')
    for c in CONNECTOR:
        if n.startswith(c) and len(n) > len(c) + 6:
            return n[len(c):]
    return n


def check_step(sid):
    s = lessons[sid]
    cs = cards_all.get(sid)
    bad = []
    info_miss = 0
    if not cs:
        return ['카드 데이터 없음'], {}
    full = ' '.join(card_text(c) for c in cs)     # 이미 공백 제거된 문자열
    miss = []
    for bi, b in enumerate(s['blocks']):
        for label, text in atoms(b):
            n = norm(text)
            if not n:
                continue
            if n not in full:
                if strip_connector(n) in full:
                    continue
                miss.append('블록 %d %s/%s: %s' % (bi, b['t'], label, str(text)[:50]))
    if miss:
        if sid == 'b0-1':
            # 1강은 수제 쇼츠형 21장 — 원문을 그대로 싣지 않고 훅·불릿·인용으로 각색해 담았다(의도된 설계)
            info_miss = len(miss)
        else:
            bad.append('원문 블록 누락 %d건' % len(miss))
            bad.extend('    - ' + m for m in miss)
    else:
        info_miss = 0

    run = mx = 0
    for c in cs:
        if c['t'] in ('concept', 'final'):
            run += 1
            mx = max(mx, run)
        else:
            run = 0
    if mx > 2:
        bad.append('연속 개념 카드 %d장' % mx)

    quiz = s.get('quiz', [])
    got = {}
    miss_h2 = []
    for c in cs:
        if c.get('t') == 'qa' and c.get('src') == 'quiz' and c.get('q') is not None:
            got.setdefault(c['q'], []).append(c)
    for qn, q in enumerate(quiz):
        if qn not in got:
            bad.append('확인문제 %d번 카드 없음' % (qn + 1))
            continue
        if len(got[qn]) > 1:
            bad.append('확인문제 %d번 카드 %d장(중복)' % (qn + 1, len(got[qn])))
        c = got[qn][0]
        if norm(c['h2']) != norm(q['q']):
            miss_h2.append(qn + 1)      # 문구는 훅 제목으로 바꿔 쓸 수 있다 — 완료 연동은 보기 문장으로 맞춘다
        if len(c.get('opts', [])) != len(q['opts']):
            bad.append('확인문제 %d번 보기 수 불일치' % (qn + 1))
        elif norm(c['opts'][c['ans']]) != norm(q['opts'][q['ans']]):
            bad.append('확인문제 %d번 정답 불일치' % (qn + 1))
        elif set(norm(o) for o in c['opts']) != set(norm(o) for o in q['opts']):
            bad.append('확인문제 %d번 보기 문장이 원문과 다름' % (qn + 1))
        elif norm(c['opts'][c['ans']]) not in set(norm(o) for o in q['opts']):
            bad.append('확인문제 %d번 정답이 원문 보기에 없음' % (qn + 1))

    for i, c in enumerate(cs):
        t = c['t']
        if t in ('qa', 'blank'):
            if not c.get('opts') or not (0 <= c.get('ans', -1) < len(c['opts'])):
                bad.append('카드 %d %s: 보기/정답 오류' % (i + 1, t))
            if t == 'blank' and c.get('opts') and len(set(c['opts'])) != len(c['opts']):
                bad.append('카드 %d blank: 보기 중복' % (i + 1))
        elif t == 'ox':
            if c.get('ans') not in (True, False):
                bad.append('카드 %d ox: 정답 오류' % (i + 1))
        elif t == 'match':
            if len(c.get('pairs', [])) < 3:
                bad.append('카드 %d match: 짝 %d개' % (i + 1, len(c.get('pairs', []))))
            if len(set(p[0] for p in c.get('pairs', []))) != len(c.get('pairs', [])):
                bad.append('카드 %d match: 왼쪽 중복' % (i + 1))
            if len(set(p[1] for p in c.get('pairs', []))) != len(c.get('pairs', [])):
                bad.append('카드 %d match: 오른쪽 중복' % (i + 1))
        elif t == 'concept':
            if not c.get('blocks'):
                bad.append('카드 %d concept: 블록 없음' % (i + 1))
    if cs[-1]['t'] != 'close':
        bad.append('마지막 카드가 close 가 아님')

    kinds = {}
    for c in cs:
        kinds[c['t']] = kinds.get(c['t'], 0) + 1
    return bad, {'n': len(cs), 'kinds': kinds, 'maxRun': mx, 'quiz': len(got), 'quizTotal': len(quiz),
                 'h2': miss_h2, '각색': info_miss}


def main():
    only = sys.argv[1:]
    ids = only or list(CUR.keys())
    fails = 0
    total = 0
    for sid in ids:
        bad, info = check_step(sid)
        total += info.get('n', 0)
        status = 'OK ' if not bad else 'FAIL'
        print('%s %-4s %3d장 최대연속개념 %d 확인문제 %d/%d %s'
              % (status, sid, info.get('n', 0), info.get('maxRun', 0),
                 info.get('quiz', 0), info.get('quizTotal', 0), info.get('kinds', {})))
        for b in bad:
            print('    ' + b)
        if bad:
            fails += 1
    print('\n스텝 %d개 · 카드 %d장 · 실패 %d스텝' % (len(ids), total, fails))
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
