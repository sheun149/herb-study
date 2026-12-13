#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — 7트랙 46스텝 전체 카드 모드 데이터 생성기.

입력
  src/data/30b_lesson_steps.js   스텝 본문 블록(표·도식·콜아웃) 46스텝
  src/app/curriculum.js          7트랙 커리큘럼(스텝 제목·영상·노트 링크)
  src/data/20_herbs.js · 10_formulas.js   본초·처방 이름(빈칸 보기 만들 때)
  gen/track1_cards_extras.json   스텝별 직접 쓴 OX·빈칸 (46스텝 공통 경로)
  gen/track1_b01_cards.json      b0-1 수제 21장(쇼츠형) — 트랙 1 경로(build_track1_cards.py)가 쓴다

출력
  src/data/30c_cards.js          const CARD_STEPS = {...}  — 46스텝 전체

규칙 (트랙 1에서 검증한 것 그대로)
  · 본문 블록은 하나도 버리지 않는다. 모든 블록이 개념 카드 어딘가에 실린다.
  · 개념 1장 ↔ 확인 1장 교대. 연속 개념 카드는 최대 2장.
  · 확인 카드 = 스텝 확인문제 3문항(그대로) + 표·묶음 매칭/빈칸 + 사례 4지선다 + OX.
    표·묶음·문장에서 만드는 확인 카드는 모두 원문 셀·문장을 그대로 잘라 만든다(값 변형 없음).
  · 카드 한 장이 한 화면을 넘지 않도록 블록 무게를 재서 나눈다(기준은 b0-1 검증 카드의 무게).
  · b0-1 은 수제 21장 쇼츠형 카드를 그대로 쓴다(연속 개념 규칙 예외) — 2026-12-13 복구.
"""
import importlib.util
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(HERE)                     # v2/
SRC  = os.path.join(BASE, 'src')
OUT  = os.path.join(SRC, 'data', '30c_cards.js')

# 트랙 1 생성기(검증된 카드)를 그대로 불러 쓴다
_spec = importlib.util.spec_from_file_location('t1', os.path.join(HERE, 'build_track1_cards.py'))
t1 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(t1)

lessons = t1.lessons
CUR = t1.CUR

TRACK1 = ['b0-1', 'b0-2', 'b0-3', 'b0-4', 'b0-5', 'b0-6', 'b1', 'b2', 'b3', 'b4', 'b5']
NEW = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm8b', 'm9',
       'c0', 'c1', 'c2', 'c3', 'c4', 'c4b', 'c5', 'c6', 'c6b', 'c7', 'c8', 'c9',
       'o1', 'o2', 'o3', 'o4',
       'e1', 'e2', 'e3',
       'd1', 'd2', 'd3', 'd4', 'd5', 'd6']
ALL_STEPS = TRACK1 + NEW
assert len(ALL_STEPS) == 46, len(ALL_STEPS)

extras = json.load(open(os.path.join(HERE, 'track1_cards_extras.json'), encoding='utf-8'))
extras_new = json.load(open(os.path.join(HERE, 'all_cards_extras.json'), encoding='utf-8'))
for _k, _v in extras_new.items():
    if _k != '_note':
        extras[_k] = extras.get(_k, []) + _v


def _names(path):
    txt = open(path, encoding='utf-8').read()
    return set(re.findall(r'"name"\s*:\s*"([^"]+)"', txt))


HERBS = _names(os.path.join(SRC, 'data', '20_herbs.js'))
FORMS = _names(os.path.join(SRC, 'data', '10_formulas.js'))

STOP = set('''그래서 그러나 그리고 이것 저것 그것 우리 사람 환자 때로 하지 없는 있다 없다 같다
이런 저런 모든 어떤 다른 같은 하나 둘 셋 때문 경우 상태 의미 이야기 문제 방법 생각 공부
스텝 처방 본초 약재 증상 치료 정도 기준 내용 설명 첫째 둘째 셋째 이제 여기 저기 지금
교수님 여러분 본문 표 도식 강의 수업 시간 정도 부분 다음 먼저 나중 마지막 처음
아니라 아니다 것이다 것을 것이 위해 위한 통해 대해 따라 대개 서로 아주 조금
'''.split())

MAX_CONCEPT_RUN = 2


# ── 공통 유틸 ────────────────────────────────────────────────────────────────
def strip(t):
    t = re.sub(r'<[^>]+>', ' ', str(t or ''))
    t = t.replace('&nbsp;', ' ').replace('·', '·')
    return re.sub(r'\s+', ' ', t).strip()


def sentences(text):
    out = []
    for part in re.split(r'(?<=[.!?])\s+', text):
        part = part.strip()
        if part:
            out.append(part)
    return out


def uniq(seq):
    seen = set()
    out = []
    for x in seq:
        if x and x not in seen:
            seen.add(x)
            out.append(x)
    return out


def rotate(seq, k):
    if not seq:
        return seq
    k %= len(seq)
    return seq[k:] + seq[:k]


def step_text(s):
    return ' '.join(strip(b.get('text', '')) for b in s['blocks'])


# ── 스텝 어휘 — 표·묶음의 ‘이름’만 + 본문에 나오는 본초·처방명 ────────────────
def _namelike(tok):
    tok = strip(tok).strip('“”\'‘’·、,.')
    if not (2 <= len(tok) <= 14):
        return False
    if not re.search(r'[가-힣]', tok):
        return False
    if tok in STOP:
        return False
    if tok in HERBS or tok in FORMS:          # 본초·처방명은 모양과 상관없이 이름이다
        return True
    if re.search(r'(습니다|합니다|입니다|였다|된다|하는|있는|없는|되는|으로|에서|부터|까지)$', tok):
        return False
    if tok[-1] in '다요죠고면지여며게아어나든한된인는은을를이가과와도만로서습하되에의라까네군커러기':
        return False
    if any(x in tok for x in '()[]{}“”‘’"\''):
        return False
    if tok.startswith('－') or tok.startswith('+') or tok.startswith('·') or tok.endswith('·'):
        return False
    return True


def match_from_items(b, idx):
    """tiles·duo·reasons·map 에서 매칭 카드 — 왼쪽 이름이 겹치면 뺀다"""
    pairs = t1.item_pairs(b)
    if not pairs:
        return None
    seen = set()
    ded = []
    for left, right in pairs:
        if left in seen:
            continue
        seen.add(left)
        ded.append([left, right])
    if len(ded) < 3:
        return None
    if sum(len(p[1]) for p in ded) / float(len(ded)) > 42:
        return None
    return t1.mk_match(ded, '왼쪽', '오른쪽', '확인 · 짝', '⇄', idx)


def step_vocab(s):
    """빈칸으로 가릴 만한 ‘이름’ — 표의 첫 열·짧은 칸, 묶음의 이름, 소제목·요약의 핵심어, 본초·처방명"""
    vocab = {}

    def add(tok, cls='name'):
        tok = strip(tok).strip('“”\'‘’·、,.')
        if _namelike(tok):
            vocab.setdefault(tok, cls)

    for b in s['blocks']:
        if b['t'] == 'tbl':
            for r in b['rows']:
                for ci, cell in enumerate(r):
                    if ci == 0:
                        add(cell)
            for ci in range(1, len(b['head'])):
                pairs = col_pairs(b, ci)
                if not pairs:
                    continue
                avg = sum(len(p[1]) for p in pairs) / float(len(pairs))
                if avg > 16:
                    continue
                for _, v in pairs:
                    if ' ' not in strip(v):
                        add(v)
        if b['t'] in ('tiles', 'duo', 'reasons', 'map'):
            for it in b['items']:
                for k in ('n', 'k', 'a', 'h'):
                    tok = it.get(k, '')
                    if ' ' not in strip(tok):
                        add(tok)
        if b['t'] == 'h':
            for seg in re.split(r'—|·', b['text']):
                for tok in re.split(r'\s+', seg):
                    add(re.sub(r'[(\[{][^)\]}]*[)\]}]', ' ', tok))
    # 스텝 요약은 손으로 고른 핵심어 — 마지막에 더해 우선순위를 높인다
    for line in (s.get('takeaways') or s.get('keyTakeaways') or []):
        head = line.split('—')[0]
        for tok in re.split(r'[·,、/()\[\]\s]+', head):
            tok = strip(tok).strip('“”\'‘’')
            if _namelike(tok) and len(tok) >= 2:
                vocab[tok] = 'key'
    text = step_text(s)
    for name in sorted(HERBS | FORMS):        # 정렬해 돌린다 — 빌드마다 같은 보기가 나오도록
        if name in text:
            vocab[name] = 'herb' if name in HERBS else 'form'
    for k, v in list(vocab.items()):
        if k in HERBS:
            vocab[k] = 'herb'
        elif k in FORMS:
            vocab[k] = 'form'
    # 본문에 실제로 나오는 것만
    return {k: v for k, v in vocab.items() if k in text}


# ── 빈칸·사례·OX — 표에서 ────────────────────────────────────────────────────
def col_pairs(b, ci):
    """표의 왼쪽 열 ↔ ci 열 — 값이 겹치지 않는 짝만"""
    vals = []
    for r in b['rows']:
        v = strip(r[ci]) if ci < len(r) else ''
        if v:
            vals.append(v)
    if len(set(vals)) != len(vals):      # 같은 값이 두 줄에 있으면 OX·사례에 쓰지 않는다
        return None
    pairs = []
    seen_left = set()
    for r in b['rows']:
        if ci >= len(r):
            continue
        left, right = strip(r[0]), strip(r[ci])
        if not right or left in seen_left:   # 왼쪽 이름이 두 번 나오면 카드가 겹친다
            continue
        seen_left.add(left)
        pairs.append((left, right))
    return pairs


def match_from_table(b, idx):
    """표에서 매칭 카드 — 양쪽 이름이 모두 겹치지 않을 때만"""
    best = None
    for ci in range(1, len(b['head'])):
        pairs = col_pairs(b, ci)
        if not pairs or len(pairs) < 3:
            continue
        avg = sum(len(p[1]) for p in pairs) / float(len(pairs))
        if best is None or avg < best[0]:
            best = (avg, ci, pairs)
    if not best:
        return None
    avg, ci, pairs = best
    if avg > 46:
        return None
    return t1.mk_match(pairs, b['head'][0] or '구분', b['head'][ci], '확인 · 표', '⇄', idx)


def short_cols(b):
    out = []
    for ci in range(1, len(b['head'])):
        pairs = col_pairs(b, ci)
        if not pairs or len(pairs) < 3:
            continue
        avg = sum(len(p[1]) for p in pairs) / float(len(pairs))
        out.append((ci, avg, pairs))
    return out


def blank_tbl(b, seed):
    cols = [c for c in short_cols(b) if c[1] <= 30]
    if not cols:
        return None
    ci, avg, pairs = min(cols, key=lambda c: c[1])
    if len(pairs) > 4:
        pairs = pairs[:4]
    left, right = pairs[seed % len(pairs)]
    opts = rotate([p[1] for p in pairs], seed * 3 + 1)
    if right not in opts:
        return None
    return {'t': 'blank', 'glyph': '表', 'tag': '확인 · 표',
            'h2': '방금 표에서 — ‘%s’의 ‘%s’' % (left, b['head'][ci]),
            'sub': '앞 카드 표의 ‘%s’ 칸을 떠올려 보세요.' % b['head'][ci],
            'line': '%s · %s → <span class="blank">?</span>' % (t1.esc(left), t1.esc(b['head'][ci])),
            'opts': [t1.esc(o) for o in opts], 'ans': opts.index(right),
            'why': '정답 — 표에서 ‘%s’의 ‘%s’은 ‘%s’입니다.' % (left, b['head'][ci], right),
            '_kind': 'tblblank'}


def qa_case_tbl(b, seed):
    if len(b['head']) < 2:
        return None
    cols = short_cols(b)
    if not cols:
        return None
    ci, avg, pairs = max(cols, key=lambda c: c[1])
    if avg < 12:
        return None
    pairs = [p for p in pairs if len(p[0]) <= 14]
    if len(pairs) < 3:
        return None
    if len(pairs) > 4:
        pairs = rotate(pairs, seed)[:4]
    left, right = pairs[seed % len(pairs)]
    opts = rotate([p[0] for p in pairs], seed * 2 + 1)
    if len(set(opts)) != len(opts) or left not in opts:
        return None
    return {'t': 'qa', 'glyph': '?', 'tag': '확인 · 사례', 'n': 4,
            'h2': '‘%s’ — 어느 %s일까요?' % (t1.esc(right), b['head'][0] or '것'),
            'sub': '앞 카드 표의 ‘%s’·‘%s’ 줄에서.' % (b['head'][0], b['head'][ci]),
            'opts': [t1.esc(o) for o in opts], 'ans': opts.index(left),
            'why': '정답 — %s. ‘%s’ 칸이 ‘%s’인 줄입니다.' % (left, b['head'][ci], right),
            '_kind': 'case'}


def ox_tbl(b, seed, allow_false=True):
    """앞 카드 표의 한 칸을 옳게/바꿔서 말한다 — 표를 그대로 읽는 문제라 값이 틀릴 수 없다"""
    cols = []
    for ci in range(1, len(b['head'])):
        h = strip(b['head'][ci]) or ('%d열' % (ci + 1))
        pairs = col_pairs(b, ci)
        if not pairs or len(pairs) < 3:
            continue
        avg = sum(len(p[1]) for p in pairs) / float(len(pairs))
        if avg > 44:
            continue
        cols.append((ci, h, pairs))
    if not cols:
        return None
    ci, h, pairs = cols[seed % len(cols)]
    i = (seed // 3) % len(pairs)
    left, right = pairs[i]
    false = allow_false and (seed % 3 == 1)
    if false:
        others = [p[1] for j, p in enumerate(pairs) if p[1] != right]
        if others:
            other = others[(seed * 5) % len(others)]
            return {'t': 'ox', 'glyph': '◉', 'tag': '확인 · OX',
                    'h2': '앞 카드 표에서, 이 칸이 맞을까요?', 'sub': '표의 ‘%s’ 칸.' % h,
                    'claim': '‘%s’의 ‘%s’ 칸은 ‘%s’입니다' % (t1.esc(left), t1.esc(h), t1.esc(other)),
                    'ans': False,
                    'why': '아닙니다 — 표에서 ‘%s’의 ‘%s’은 ‘%s’입니다.' % (left, h, right),
                    '_kind': 'oxtbl'}
    return {'t': 'ox', 'glyph': '◉', 'tag': '확인 · OX',
            'h2': '앞 카드 표에서, 이 칸이 맞을까요?', 'sub': '표의 ‘%s’ 칸 그대로.' % h,
            'claim': '‘%s’의 ‘%s’ 칸은 ‘%s’입니다' % (t1.esc(left), t1.esc(h), t1.esc(right)),
            'ans': True,
            'why': '맞습니다 — 표에서 ‘%s’의 ‘%s’은 ‘%s’입니다.' % (left, h, right),
            '_kind': 'oxtbl'}


# ── 빈칸·OX — 묶음(tiles·duo·reasons·map)에서 ────────────────────────────────
def blank_items(b, seed):
    pairs = t1.item_pairs(b)
    if not pairs:
        return None
    if len(pairs) > 4:
        pairs = pairs[:4]
    left, right = pairs[seed % len(pairs)]
    opts = rotate([p[1] for p in pairs], seed * 3 + 1)
    if right not in opts:
        return None
    label = '약' if b['t'] == 'tiles' else '짝'
    return {'t': 'blank', 'glyph': '?', 'tag': '확인 · 짝',
            'h2': '방금 본 묶음에서 — %s' % t1.esc(left),
            'sub': '앞 카드에서 짝지어 본 내용입니다.',
            'line': '%s — <span class="blank">?</span>' % t1.esc(left),
            'opts': [t1.esc(o) for o in opts], 'ans': opts.index(right),
            'why': '정답 — %s: %s' % (left, right),
            '_kind': 'itemb'}


def ox_items(b, seed):
    if b['t'] == 'tiles':
        pairs = [(strip(it['n']), strip(it['a'])) for it in b['items'] if it.get('n') and it.get('a')]
        tmpl = '{L}은 {V}를 더한 처방이다'
        col = '더한 약재'
    elif b['t'] in ('duo', 'reasons'):
        pairs = [(strip(it['k']), strip(it['h'])) for it in b['items'] if it.get('k') and it.get('h')]
        tmpl = '{L} — {V}'
        col = '짝'
    elif b['t'] == 'map':
        pairs = [(strip(it['k']), strip(it['n'])) for it in b['items'] if it.get('k') and it.get('n')]
        tmpl = '{V}는 {L}에 속한다'
        col = '갈래'
    else:
        return None
    pairs = uniq(pairs)
    if len(pairs) < 3 or len(set(p[1] for p in pairs)) != len(pairs):
        return None
    if any(len(p[1]) > 24 for p in pairs):
        return None
    i = seed % len(pairs)
    left, right = pairs[i]
    if seed % 3 == 2:
        others = [p[1] for j, p in enumerate(pairs) if j != i]
        other = others[(seed * 5) % len(others)]
        return {'t': 'ox', 'glyph': '◉', 'tag': '확인 · OX',
                'h2': '다음 설명, 맞을까요?', 'sub': '앞 카드의 %s 그대로.' % col,
                'claim': tmpl.format(L=t1.esc(left), V=t1.esc(other)), 'ans': False,
                'why': '아닙니다 — %s: %s' % (left, right), '_kind': 'oxitem'}
    return {'t': 'ox', 'glyph': '◉', 'tag': '확인 · OX',
            'h2': '다음 설명, 맞을까요?', 'sub': '앞 카드의 %s 그대로.' % col,
            'claim': tmpl.format(L=t1.esc(left), V=t1.esc(right)), 'ans': True,
            'why': '맞습니다 — %s: %s' % (left, right), '_kind': 'oxitem'}


# ── OX — 본문 문장 그대로 (보기가 필요 없는 확인 카드) ─────────────
def text_ox(s):
    """개념 카드 하나에 표·묶음이 없어 확인 카드를 만들 재료가 없을 때 쓸 카드.
       본문 문장 하나를 그대로 가져와 ‘본문 그대로인가’를 묻는다 — 값 변형이 없어 틀릴 수 없다."""
    out = []
    seen = set()
    for bi, b in enumerate(s['blocks']):
        if b['t'] not in ('p', 'note', 'quote', 'analogy'):
            continue
        for sent in sentences(strip(b.get('text', ''))):
            if not (24 <= len(sent) <= 110):
                continue
            if sent in seen:
                continue
            seen.add(sent)
            out.append({'t': 'ox', 'glyph': '◉', 'tag': '확인 · OX',
                        'h2': '앞 카드의 문장, 그대로일까요?', 'sub': '본문 문장 하나를 그대로 가져왔습니다.',
                        'claim': t1.esc(sent), 'ans': True,
                        'why': '맞습니다 — 본문: “%s”' % sent,
                        '_kind': 'oxtxt', '_bi': bi})
            break                     # 블록 하나에서 한 장만
    return out


# ── 빈칸 — 문장에서 (원문 문장을 그대로 잘라 만든다) ─────────────────────────
def pick_distractors(term, vocab, sentence, seed):
    """보기 — 같은 종류(본초/처방/그 밖의 이름)에서, 모양이 비슷하고 문장에 없는 것만"""
    if term in FORMS:
        pool = [x for x in vocab if x in FORMS]
    elif term in HERBS:
        pool = [x for x in vocab if x in HERBS]
    else:
        pool = [x for x in vocab if x not in FORMS and x not in HERBS
                and abs(len(x) - len(term)) <= 4]

    pool = uniq([x for x in pool
                 if x != term and x in vocab and x not in sentence and term not in x and x not in term
                 and x not in STOP and 2 <= len(x) <= 14
                 and (' ' in x) == (' ' in term)
                 and (x in HERBS or x in FORMS or abs(len(x) - len(term)) <= 4)])
    if len(pool) < 3:
        return None
    return rotate(pool, seed)[:3]


def text_blanks(s, vocab, seed_base=0):
    """본문 문장 하나에서 이름 하나를 가린 빈칸 카드 후보들 — 블록 번호와 함께 돌려준다
       같은 이름은 스텝 안에서 한 번만 가린다. 문장 첫머리에서 가리는 것은 _weak 로 뒤에 둔다."""
    out = []
    terms = sorted([t for t in vocab if len(t) >= 2], key=lambda x: (-len(x), x))
    used_terms = set()
    for pret in (False, True):                 # 1회차: 문장 중간 , 2회차: 문장 첫머리도
        for bi, b in enumerate(s['blocks']):
            if b['t'] not in ('p', 'note', 'quote', 'analogy'):
                continue
            text = strip(b.get('text', ''))
            for si, sent in enumerate(sentences(text)):
                if not (28 <= len(sent) <= 128):
                    continue
                best = None
                for term in terms:
                    if term in used_terms or len(term) > 12 or term in STOP:
                        continue
                    if sent.count(term) != 1:
                        continue
                    at = sent.index(term)
                    if at == 0 and not pret:
                        continue
                    if at == 0 and len(sent) < 42:
                        continue
                    cls = 2 if (term in FORMS or term in HERBS) else 1
                    if cls == 1 and len(term) < 3:
                        continue
                    score = cls * 100 + len(term)
                    if best is None or score > best[0]:
                        best = (score, term)
                if not best:
                    continue
                term = best[1]
                ds = pick_distractors(term, vocab, sent, seed_base + bi * 7 + si)
                if not ds:
                    continue
                used_terms.add(term)
                opts = rotate([term] + ds, (bi * 3 + si * 5) % 4)
                masked = sent.replace(term, '<span class="blank">?</span>')
                out.append({'t': 'blank', 'glyph': '?', 'tag': '확인 · 문장',
                            'h2': '빈칸을 채워 보세요',
                            'sub': '앞 카드의 문장 그대로입니다.',
                            'line': t1.esc(masked).replace('&lt;span class="blank"&gt;?&lt;/span&gt;',
                                                           '<span class="blank">?</span>'),
                            'opts': [t1.esc(o) for o in opts], 'ans': opts.index(term),
                            'why': '정답 — %s. 본문: “%s”' % (term, sent),
                            '_kind': 'txtblank', '_bi': bi, '_weak': pret})
    return out


# ── 스텝 하나 → 카드 배열 ───────────────────────────────────────────────────
def blk(b):
    """본문 블록 → 카드 블록. map 은 구성(c)까지 합쳐 한 칸도 버리지 않는다."""
    if b['t'] == 'map':
        items = []
        for it in b['items']:
            d = it.get('d', '')
            c = it.get('c', '')
            items.append([it['k'], it['n'], (c + ' — ' + d) if c else d])
        return {'t': 'tiles', 'title': b.get('title', ''), 'items': items}
    return t1.blk(b)


def concept_cards(s, sid):
    cur = CUR[sid]
    title = re.sub(r'^Step\s*\d+\s*·\s*', '', cur['title'])
    groups = []
    hook = {'tag': 'Step · 여는 질문', 'h2': title, 'blocks': [], 'src': [], 'w': 0.0}
    for bi, b in enumerate(s['blocks']):
        if b['t'] == 'h':
            tag, _ = t1.head_split(b['text'])
            groups.append({'tag': tag, 'h2': t1.h2_of(b['text']), 'blocks': [], 'src': [], 'w': 0.0})
            continue
        target = groups[-1] if groups else hook
        target['blocks'].append(blk(b))
        target['src'].append(bi)
        target['w'] += t1.weight(b)

    cards = []
    for g in ([hook] if hook['blocks'] else []) + groups:
        if not g['blocks']:
            continue
        cards.append({'t': 'concept', 'tag': g['tag'], 'h2': g['h2'], 'sub': '',
                      'blocks': g['blocks'], 'glyph': '藥',
                      '_w': round(g['w'], 2), '_src': list(g['src'])})

    def split_card(c):
        bs = c['blocks']
        if len(bs) < 2:
            return None
        best, cut = None, 1
        for k in range(1, len(bs)):
            left = sum(t1.w_cb(x) for x in bs[:k])
            right = sum(t1.w_cb(x) for x in bs[k:])
            if best is None or abs(left - right) < best:
                best, cut = abs(left - right), k
        a, b2 = dict(c), dict(c)
        a['blocks'] = bs[:cut]
        b2['blocks'] = bs[cut:]
        a['_src'] = c['_src'][:cut]
        b2['_src'] = c['_src'][cut:]
        a['_w'] = round(sum(t1.w_cb(y) for y in a['blocks']), 2)
        b2['_w'] = round(sum(t1.w_cb(y) for y in b2['blocks']), 2)
        b2['tag'] = c['tag'] + (' · 이어서' if '이어서' not in c['tag'] else '')
        b2['h2'] = c['h2'] if 'yc-cont' in c['h2'] else c['h2'] + ' <span class="yc-cont">(이어서)</span>'
        return [a, b2]

    i = 0
    while i < len(cards):
        c = cards[i]
        if c['_w'] > t1.SPLIT_AT and len(c['blocks']) >= 2:
            parts = split_card(c)
            if parts and min(p['_w'] for p in parts) > 0.8:
                cards[i:i + 1] = parts
                continue
        i += 1
    return cards, title


def build_step(sid):
    s = lessons[sid]
    cur = CUR[sid]
    cards, title = concept_cards(s, sid)
    m = re.search(r'^Step\s*(\d+)', cur['title'])
    code = ('Step ' + m.group(1)) if m else ''

    # 1) 기본 확인 카드 — 스텝 확인문제 + 트랙 1에서 직접 쓴 OX·빈칸
    base = []
    for qn, q in enumerate(s.get('quiz', [])):
        base.append({'t': 'qa', 'glyph': '?', 'tag': '확인 · ' + q.get('k', ''),
                     'n': 4 if len(q['opts']) >= 4 else 2, 'h2': t1.esc(q['q']),
                     'sub': '정답 +20 XP · 틀리면 해설로 마무리',
                     'opts': [t1.esc(o) for o in q['opts']], 'ans': q['ans'],
                     'why': t1.esc(q.get('explain', '')),
                     'src': 'quiz', 'q': qn,
                     '_qtext': ' '.join([q.get('k', ''), q['q'], q.get('explain', '')] + q['opts']),
                     '_order': qn})
    for xn, x in enumerate(extras.get(sid, [])):
        c = dict(x)
        c.pop('_anchor', None)
        base.append(dict(c, src='custom',
                         _qtext=' '.join([str(c.get(k2, '')) for k2 in ('tag', 'h2', 'claim', 'line', 'why')]),
                         _anchor=x.get('_anchor'),
                         _order=10 + xn))
    tbl_n = item_n = 0
    used_tbl = set()
    for bi, b in enumerate(s['blocks']):
        if b['t'] == 'tbl' and tbl_n < 2:
            mm = match_from_table(b, bi)
            if mm:
                base.append(dict(mm, src='custom', _order=100 + bi))
                used_tbl.add(bi)
                tbl_n += 1
        elif b['t'] in ('tiles', 'duo', 'reasons', 'map') and item_n < 2:
            mm = match_from_items(b, bi)
            if mm:
                base.append(dict(mm, src='custom', _order=100 + bi))
                item_n += 1

    card_texts = [t1.plain(c['blocks']) for c in cards]
    for ch in base:
        ch['_cands'] = None
        anchor = ch.get('_anchor')
        if anchor:
            hit = [k for k, c in enumerate(cards) if anchor in t1.plain(c['blocks'])]
            ch['_cands'] = hit + [k for k in range(len(cards)) if k not in hit]
            continue
        if ch['t'] == 'match':
            pos = 0
            for k, c in enumerate(cards):
                if ch['_src'] in c['_src']:
                    pos = k
            ch['_cands'] = [pos] + [pos + i for i in range(1, len(cards) - pos)]
        else:
            scored = []
            for k, ct in enumerate(card_texts):
                sc = t1.overlap(ch['_qtext'], ct)
                if sc > 0:
                    scored.append((sc, k))
            scored.sort(key=lambda x: (-x[0], x[1]))
            ch['_cands'] = [k for _, k in scored] + [
                k for k in range(len(cards)) if k not in [x for _, x in scored]]

    # 2) 카드마다 만들 수 있는 확인 카드 후보(그 카드의 블록에서만)
    vocab = step_vocab(s)
    txt = text_blanks(s, vocab)
    oxs = text_ox(s)
    derived = [[] for _ in cards]

    def owner(bi):
        for k, c in enumerate(cards):
            if bi in c['_src']:
                return k
        return None

    for bi, b in enumerate(s['blocks']):
        k = owner(bi)
        if k is None:
            continue
        if b['t'] == 'tbl':
            got = 0
            for maker, seed in ((blank_tbl, bi), (ox_tbl, bi + 2), (qa_case_tbl, bi + 1)):
                c = maker(b, seed)
                if c and got < 3:
                    derived[k].append(c)
                    got += 1
        elif b['t'] in ('tiles', 'duo', 'reasons', 'map'):
            got = 0
            for maker, seed in ((blank_items, bi), (ox_items, bi + 1)):
                c = maker(b, seed)
                if c and got < 2:
                    derived[k].append(c)
                    got += 1
    for c in txt:
        k = owner(c['_bi'])
        if k is not None:
            derived[k].append(c)
    for c in oxs:
        k = owner(c['_bi'])
        if k is not None:
            derived[k].append(c)

    used_ids = set()
    placed_kind = {}
    KIND_CYCLE = ['oxtbl', 'oxitem', 'case', 'tblblank', 'itemb', 'txtblank', 'oxtxt']
    KIND_CAP = {'oxtbl': 3, 'oxitem': 2, 'case': 3, 'oxtxt': 2}

    def take(k, prefer=None, skip=()):
        """k번 카드의 후보 중 안 쓴 것 하나 — 스텝 안에서 종류가 고르게 돌아가도록"""
        cand = [c for c in derived[k] if id(c) not in used_ids and c['_kind'] not in skip]
        if not cand:
            return None
        if prefer:
            hit = [c for c in cand if c['_kind'] in prefer]
            if hit:
                cand = hit
        under = [c for c in cand if placed_kind.get(c['_kind'], 0) < KIND_CAP.get(c['_kind'], 99)]
        if under:
            cand = under
        rank = {k2: i for i, k2 in enumerate(KIND_CYCLE)}
        cand.sort(key=lambda c: (placed_kind.get(c['_kind'], 0),
                                 1 if c.get('_weak') else 0,
                                 rank.get(c['_kind'], 99), c['_kind']))
        c = cand[0]
        used_ids.add(id(c))
        return c

    buckets = [[] for _ in cards]

    # _anchor 가 있는 확인 카드는 그 문장이 실린 카드 뒤에 그대로 붙인다
    anchored = [ch for ch in base if ch.get('_anchor')]
    rest = [ch for ch in base if not ch.get('_anchor')]
    for ch in anchored:
        hits = [k for k, c in enumerate(cards) if ch['_anchor'] in t1.plain(c['blocks'])]
        pos = hits[-1] if hits else 0
        buckets[pos].append(ch)
        kind = ch['_kind'] if '_kind' in ch else ch['t']
        placed_kind[kind] = placed_kind.get(kind, 0) + 1

    # 나머지 기본 확인문제(퀴즈·매칭) — 겹치는 카드 순으로, 한 카드에 2장이 넘지 않게
    for ch in rest:
        cands = ch['_cands'] or []
        pos = None
        for want in (0, 1):
            for k in cands:
                if len(buckets[k]) <= want:
                    pos = k
                    break
            if pos is not None:
                break
        if pos is None:
            pos = cands[0] if cands else None
        if pos is None:
            continue
        buckets[pos].append(ch)
        kind = ch['_kind'] if '_kind' in ch else ch['t']
        placed_kind[kind] = placed_kind.get(kind, 0) + 1

    # 빈 카드에 후보를 하나씩 (본문 문장 OX는 연속 개념을 끊을 때만 쓴다 — 다른 스텝의 카드 구성을 바꾸지 않도록)
    for k in range(len(cards)):
        if buckets[k]:
            continue
        c = take(k, skip=('oxtxt',))
        if c:
            buckets[k].append(c)
            placed_kind[c['_kind']] = placed_kind.get(c['_kind'], 0) + 1

    # 3) 연속 개념 카드가 2장을 넘지 않게 — 이어진 개념 카드가 3장째가 되면 앞 카드 뒤에 확인 카드를 붙인다
    #    (카드 k에 확인 카드를 달면 그 카드 뒤에 확인 카드가 오므로, k까지 3장이 이어지면 이미 늦다 — k-1 뒤에 붙인다)
    run = 0
    for k in range(len(cards)):
        if cards[k]['t'] != 'concept':
            run = 0
            continue
        if run >= MAX_CONCEPT_RUN:
            placed = False
            for j in (k - 1, k - 2):
                if j < 0 or buckets[j]:
                    continue
                c = take(j)
                if c:
                    buckets[j].append(c)
                    placed_kind[c['_kind']] = placed_kind.get(c['_kind'], 0) + 1
                    placed = True
                    break
            if placed:
                run = 1                     # 이 카드 앞에 확인 카드가 섰다 — 이어진 것은 이 카드 하나
            else:
                c = take(k)                 # 앞 카드에 붙일 재료가 없으면 이 카드 뒤로
                if c:
                    buckets[k].append(c)
                    placed_kind[c['_kind']] = placed_kind.get(c['_kind'], 0) + 1
                    run = 0
                else:
                    run += 1
            if buckets[k]:
                run = 0
            continue
        run += 1
        if buckets[k]:
            run = 0

    # 4) 스텝마다 OX·사례형 객관식이 최소 2장은 섞이게 — 쓰이지 않은 후보를 제자리에 붙인다
    def n_placed(kinds):
        return sum(placed_kind.get(x, 0) for x in kinds)

    for kinds in (('oxtbl', 'oxitem'), ('case',)):
        if n_placed(('oxtbl', 'oxitem', 'case')) >= 2:
            break
        for k in range(len(cards)):
            spare = [c for c in derived[k] if id(c) not in used_ids and c['_kind'] in kinds]
            if not spare:
                continue
            c = take(k, prefer=kinds)
            if not c:
                continue
            buckets[k].append(c)
            placed_kind[c['_kind']] = placed_kind.get(c['_kind'], 0) + 1
            if n_placed(('oxtbl', 'oxitem', 'case')) >= 2:
                break

    out = []
    for k, c in enumerate(cards):
        out.append(c)
        out.extend(sorted(buckets[k], key=lambda x: x.get('_order', 500)))

    # 4) 마지막 장 — 정리 + 링크
    take_ = s.get('takeaways') or s.get('keyTakeaways') or []
    vids = [l for l in (cur.get('links') or []) if 'youtu' in l['u']]
    notes = [l for l in (cur.get('links') or []) if 'youtu' not in l['u']]
    links = [[l['t'] + ((' (' + l['d'] + ')') if l.get('d') else ''), l['u']] for l in vids[:2] + notes[:2]]
    short = title.split('—')[0].strip()
    out.append({'t': 'final', 'tag': '마지막 장',
                'h2': '%s 정리 — <em>%s</em>' % (code or '이 스텝', short),
                'sub': '이 네 줄이 다음 스텝의 바탕이 됩니다.',
                'blocks': [{'t': 'rows', 'title': '이 네 줄만 남으면 됩니다', 'k': '요약',
                            'items': [[str(n + 1), x] for n, x in enumerate(take_)]}] if take_ else [],
                'foot': '카드로 한 번, 교재로 한 번 보면 표와 도식이 함께 남습니다.'})
    out.append({'t': 'close', 'tag': '마무리',
                'h2': '이어 볼 것 — <em>영상과 기록</em>',
                'sub': '카드 확인 문제를 모두 맞히면 교재 화면의 학습 완료와도 이어집니다.',
                'links': links, 'app': '#/y/' + sid})

    for c in out:
        for k2 in ('_w', '_src', '_kind', '_order', '_qtext', '_pos', '_bi', '_cands', '_weak', '_anchor'):
            c.pop(k2, None)
    return out


def track1_step(sid):
    """트랙 1은 검증된 생성기 결과를 그대로 쓰고, 확인문제 카드에는 순번만 박느다
       h2가 원문 문제와 같으면 확정, 아니면 정답 보기 문장이 같은 문제로 잉어 준다
       (보기 순서가 다른 카드도 완료 연동이 맞게 되도록 ycQuizResults는 보기 문장으로 비교한다)."""
    cards = t1.build_step(sid)
    quiz = lessons[sid].get('quiz', [])
    by_q = {t1.esc(q['q']): qn for qn, q in enumerate(quiz)}
    by_ans = {}
    for qn, q in enumerate(quiz):
        by_ans.setdefault(t1.esc(q['opts'][q['ans']]), qn)
    taken = set()
    for c in cards:
        if c['t'] != 'qa':
            continue
        if c.get('src') == 'quiz' and c.get('q') is not None:   # 수제 카드에 이미 박아 둔 순번
            taken.add(c['q'])
            continue
        qn = by_q.get(c['h2'])
        if qn is not None and qn not in taken:
            c['src'] = 'quiz'
            c['q'] = qn
            taken.add(qn)
            continue
        right = c['opts'][c['ans']] if 0 <= c['ans'] < len(c['opts']) else None
        qn = by_ans.get(right)
        if qn is not None and qn not in taken:
            c['src'] = 'quiz'
            c['q'] = qn
            taken.add(qn)
        else:
            c['src'] = 'custom'
    return cards


def main():
    data = {}
    for sid in ALL_STEPS:
        # b0-1 은 수제 21장 그대로(트랙 1 경로 안에서 처리한다) — 2026-12-13 사용자 요청으로 복구
        data[sid] = track1_step(sid) if sid in TRACK1 else build_step(sid)
    js = ('/* 한약 공부방 v2 — 7트랙 46스텝 카드 모드 데이터 (자동 생성)\n'
          '   build: python3 gen/build_all_cards.py  ← src/data/30b_lesson_steps.js · src/app/curriculum.js\n'
          '          gen/track1_cards_extras.json · gen/all_cards_extras.json (트랙 1 나머지는 gen/build_track1_cards.py)\n'
          '   카드 한 장 = 한 화면. 개념 1장 ↔ 확인 1장 교대(연속 개념 최대 2장). 본문 블록은 버리지 않고 모두 싣는다.\n'
          '   확인 카드의 표·묶음·문장 빈칸과 OX는 본문 셀·문장을 그대로 잘라 만들었다. */\n'
          'const CARD_STEPS = ' + json.dumps(data, ensure_ascii=False, indent=0) + ';\n')
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(js)
    print('written', OUT, len(js), 'chars')
    bad = 0
    for sid in ALL_STEPS:
        cs = data[sid]
        kinds = {}
        for c in cs:
            kinds[c['t']] = kinds.get(c['t'], 0) + 1
        run = mx = 0
        for c in cs:
            if c['t'] in ('concept', 'final'):
                run += 1
                mx = max(mx, run)
            else:
                run = 0
        flag = '  <<<' if mx > MAX_CONCEPT_RUN else ''
        if mx > MAX_CONCEPT_RUN:
            bad += 1
        print(' ', sid, len(cs), '장', kinds, 'maxRun', mx, flag)
    print('maxRun>%d: %d steps' % (MAX_CONCEPT_RUN, bad))


if __name__ == '__main__':
    main()
