#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""한약 공부방 v2 — 트랙 1(11스텝) 카드 모드 데이터 생성기.

입력
  src/data/30b_lesson_steps.js   스텝 본문 블록(표·도식·콜아웃)
  src/app/curriculum.js          7트랙 커리큘럼(스텝 제목·영상·노트 링크)
  gen/track1_b01_cards.json      b0-1 수제 21장 — shorts-preview/opt2.html 에서 검증된 카드
                                 (확인문제 3문항에 src='quiz' · q=원문 순번을 박아 완료 연동을 살렸다)
  gen/track1_cards_extras.json   나머지 스텝의 OX·빈칸 확인 카드(직접 작성)
  실제 배포 데이터는 gen/build_all_cards.py 가 만든다.

출력
  src/data/30c_track1_cards.js   const TRACK1_CARDS = {...}

규칙
  · 본문 블록은 하나도 버리지 않는다(축약·누락 금지). 모든 블록이 개념 카드 어딘가에 실린다.
  · 개념 1장 ↔ 확인 1장 교대. 확인 카드는 스텝 확인문제 3문항(그대로) + 표에서 만든 매칭 + 직접 쓴 OX·빈칸.
  · 카드 한 장이 한 화면을 넘지 않도록 블록 무게를 재서 나눈다(기준은 b0-1 검증 카드의 무게).
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(HERE)                     # v2/
SRC  = os.path.join(BASE, 'src')
OUT  = os.path.join(SRC, 'data', '30c_track1_cards.js')

STEPS = ['b0-1', 'b0-2', 'b0-3', 'b0-4', 'b0-5', 'b0-6', 'b1', 'b2', 'b3', 'b4', 'b5']
SPLIT_AT = 3.90          # 이보다 무거우면 두 장으로 나눈다 (b0-1 검증 카드 최대 3.6)
MAX_TBL_MATCH = 2        # 스텝당 표 매칭 카드 최대
MAX_ITEM_MATCH = 2       # 스텝당 타일·듀오·이유 블록 매칭 카드 최대

# ── JS 파일에서 const X = {...} / [...] 떼어내기 ─────────────────────────────
def slice_literal(text, marker):
    i = text.index(marker)
    jb, ja = text.find('{', i), text.find('[', i)
    j = jb if (jb != -1 and (ja == -1 or jb < ja)) else ja
    open_ch = text[j]
    close_ch = '}' if open_ch == '{' else ']'
    depth = 0; instr = False; esc = False
    for k in range(j, len(text)):
        ch = text[k]
        if instr:
            if esc: esc = False
            elif ch == '\\': esc = True
            elif ch == '"': instr = False
        else:
            if ch == '"': instr = True
            elif ch == open_ch:
                depth += 1
            elif ch == close_ch:
                depth -= 1
                if depth == 0:
                    return json.loads(text[j:k+1])
    raise ValueError('literal not closed: ' + marker)

lessons = slice_literal(open(os.path.join(SRC, 'data', '30b_lesson_steps.js'), encoding='utf-8').read(),
                        'const LESSON_STEPS')
curriculum = slice_literal(open(os.path.join(SRC, 'app', 'curriculum.js'), encoding='utf-8').read(),
                           'const CURRICULUM')
CUR = {}
for tr in curriculum:
    for st in tr['steps']:
        CUR[st['id']] = dict(st, track=tr['no'], trackTitle=tr['title'])
b01 = json.load(open(os.path.join(HERE, 'track1_b01_cards.json'), encoding='utf-8'))
extras = json.load(open(os.path.join(HERE, 'track1_cards_extras.json'), encoding='utf-8'))

# ── 무게 (b0-1 검증 카드 2.1~3.6 을 기준으로 맞춤) ──────────────────────────
def weight(b):
    t = b['t']; tx = (b.get('text') or '')
    if t == 'p':      return 0.18 + len(tx) / 235.0
    if t == 'note':   return 0.50 + len(tx) / 330.0
    if t in ('quote', 'q'): return 0.44 + len(tx) / 380.0
    if t == 'analogy': return 0.48 + len(tx) / 340.0
    if t == 'svg':    return 2.0
    if t == 'tbl':    return 0.85 + 0.22 * len(b['rows'])
    if t in ('tiles', 'duo', 'reasons', 'map'): return 0.60 + 0.34 * len(b['items'])
    if t == 'h':      return 0
    return 0.4

def w_cb(b):
    t = b['t']; tx = b.get('text') or ''
    if t == 'p':      return 0.18 + len(tx) / 235.0
    if t == 'note':   return 0.50 + len(tx) / 330.0
    if t == 'quote':  return 0.44 + len(tx) / 380.0
    if t == 'h':      return 0.4
    if t == 'fig':    return 2.0
    if t == 'table':  return 0.85 + 0.22 * len(b['rows'])
    if t in ('tiles', 'duo', 'reasons'): return 0.60 + 0.34 * len(b['items'])
    return 0.4

def blk(b):
    t = b['t']
    if t == 'p':      return {'t': 'p', 'text': b['text']}
    if t == 'h':      return {'t': 'h', 'text': b['text']}
    if t == 'q':
        by = ' · '.join([x for x in [b.get('label'), b.get('by')] if x])
        if len(by) > 90: by = by[:88] + '…'
        return {'t': 'quote', 'text': b['text'], 'by': by}
    if t == 'quote':  return {'t': 'quote', 'text': b['text'], 'by': b.get('by', '')}
    if t == 'analogy':return {'t': 'note', 'title': '비유 · ' + b['title'], 'text': b['text']}
    if t == 'note':   return {'t': 'note', 'title': b.get('title', ''), 'text': b['text'], 'kind': b.get('kind', '')}
    if t == 'svg':    return {'t': 'fig', 'svg': b['svg'], 'title': b.get('title', ''), 'cap': b.get('cap', '')}
    if t == 'tbl':    return {'t': 'table', 'head': b['head'], 'w': b.get('widths') or [], 'rows': b['rows']}
    if t == 'tiles':  return {'t': 'tiles', 'title': b.get('title', ''), 'items': [[i['a'], i['n'], i['d']] for i in b['items']]}
    if t == 'duo':    return {'t': 'duo', 'title': b.get('title', ''), 'items': [[i['k'], i['h'], i.get('d', '')] for i in b['items']]}
    if t == 'reasons':return {'t': 'reasons', 'title': b.get('title', ''), 'items': [[i['k'], i['h'], i.get('d', '')] for i in b['items']]}
    if t == 'map':    return {'t': 'tiles', 'title': b.get('title', ''), 'items': [[i['k'], i['n'], i['d']] for i in b['items']]}
    return {'t': 'p', 'text': b.get('text', '')}

def head_split(h):
    h = h.strip()
    m = re.match(r'^([①-⑳]\s*[^—]+?)\s*—\s*(.+)$', h)
    if m:
        return m.group(1).strip(), m.group(2).strip()
    return h, ''

def h2_of(h):
    tag, tail = head_split(h)
    return tag + ' — <em>' + tail + '</em>' if tail else tag

def plain(card_blocks):
    out = []
    for b in card_blocks:
        for k in ('text', 'title', 'cap', 'k'):
            if b.get(k): out.append(str(b[k]))
        for key in ('items', 'rows'):
            for row in b.get(key, []):
                if isinstance(row, list): out.extend([str(x) for x in row])
                elif isinstance(row, dict): out.extend([str(v) for v in row.values()])
        if b.get('head'): out.extend([str(x) for x in b['head']])
    return ' '.join(out)

def tokens(text):
    text = re.sub(r'<[^>]+>', ' ', text)
    return [t for t in re.findall(r'[가-힣]{2,}|[一-龥]{1,}', text) if len(t) >= 2]

def overlap(quiz_text, card_text):
    score = 0
    for t in set(tokens(quiz_text)):
        if t in card_text:
            score += min(card_text.count(t), 4) * (1 + min(len(t), 4) * 0.15)
    return score

# ── 매칭 카드 만들기 ───────────────────────────────────────────────────────
def mk_match(pairs, left_h, right_h, tag, glyph, src):
    if len(pairs) < 3: return None
    pick = pairs[:4]
    return {'t': 'match', 'glyph': glyph, 'tag': tag,
            'h2': '본문 표, 짝을 맞춰 보세요' if tag.endswith('표') else '본문의 짝을 맞춰 보세요',
            'sub': ('표의 ‘%s’·‘%s’ 칸에서 %d쌍 — 왼쪽 하나, 오른쪽 하나.' % (left_h, right_h, len(pick)))
                   if tag.endswith('표') else ('%d쌍을 맞히면 완료 — 왼쪽 하나, 오른쪽 하나.' % len(pick)),
            'pairs': pick,
            'hint': '본문 %s · %s 칸의 짝 그대로입니다.' % (left_h, right_h),
            'why': '정답 — ' + ' · '.join('%s: %s' % (a, x) for a, x in pick),
            '_src': src}

def best_column(b):
    """표에서 짝지을 만한 열 — 값이 짧고 겹치지 않는 열"""
    head = b['head']; rows = b['rows']
    best = None
    for ci in range(1, len(head)):
        seen = set(); pairs = []
        for r in rows:
            right = r[ci] if ci < len(r) else ''
            if not right or right in seen: continue
            seen.add(right); pairs.append([r[0], right])
        if len(pairs) < 3: continue
        avg = sum(len(p[1]) for p in pairs) / float(len(pairs))
        if best is None or avg < best[0]: best = (avg, ci, pairs)
    return best

def match_from_table(b, idx):
    best = best_column(b)
    if not best: return None
    avg, ci, pairs = best
    if avg > 46: return None
    return mk_match(pairs, b['head'][0] or '구분', b['head'][ci], '확인 · 표', '⇄', idx)

ITEM_LEFT = {'tiles': 'a', 'duo': 'k', 'reasons': 'k', 'map': 'k'}
ITEM_RIGHT = {'tiles': 'n', 'duo': 'h', 'reasons': 'h', 'map': 'n'}
def item_pairs(b):
    lk, rk = ITEM_LEFT.get(b['t']), ITEM_RIGHT.get(b['t'])
    if not lk: return None
    seen = set(); pairs = []
    for it in b['items']:
        left, right = str(it.get(lk, '')), str(it.get(rk, ''))
        if not left or not right or right in seen: continue
        seen.add(right); pairs.append([left, right])
    return pairs if len(pairs) >= 3 else None

def match_from_items(b, idx):
    pairs = item_pairs(b)
    if not pairs: return None
    if sum(len(p[1]) for p in pairs) / float(len(pairs)) > 42: return None
    return mk_match(pairs, '왼쪽', '오른쪽', '확인 · 짝', '⇄', idx)

def rot(seq, k):
    k %= len(seq)
    return seq[k:] + seq[:k]

def blank_from_table(b, seed):
    """바로 앞 카드의 표에서 한 칸 — 보기 4개로 확인한다"""
    best = best_column(b)
    if not best: return None
    avg, ci, pairs = best
    if avg > 44: return None
    if len(pairs) > 4: pairs = pairs[:4]
    opts = rot([p[1] for p in pairs], seed * 3 + 1)
    left, right = pairs[seed % len(pairs)]
    head = b['head']
    return {'t': 'blank', 'glyph': '表', 'tag': '확인 · 표',
            'h2': '방금 표에서 — %s의 ‘%s’' % (left, head[ci]),
            'sub': '앞 카드의 표를 떠올려 보세요.',
            'line': '%s → %s <span class="blank">?</span>' % (esc(left), esc(head[ci])),
            'opts': opts, 'ans': opts.index(right),
            'why': '정답 — %s의 %s 칸은 ‘%s’입니다. 앞 카드 표의 %s 칸을 다시 보세요.'
                   % (left, head[ci], right, head[ci])}

def blank_from_items(b, seed):
    pairs = item_pairs(b)
    if not pairs: return None
    if len(pairs) > 4: pairs = pairs[:4]
    opts = rot([p[1] for p in pairs], seed * 3 + 1)
    left, right = pairs[seed % len(pairs)]
    label = '약' if b['t'] == 'tiles' else '병리'
    return {'t': 'blank', 'glyph': '?', 'tag': '확인 · 짝',
            'h2': '방금 본 묶음에서 — %s' % esc(left),
            'sub': '앞 카드에서 짝지어 본 내용입니다.',
            'line': '%s — <span class="blank">?</span>' % esc(left),
            'opts': opts, 'ans': opts.index(right),
            'why': '정답 — %s: %s' % (left, right)}

def esc(t):
    return str(t).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

# ── 스텝 하나 → 카드 배열 ───────────────────────────────────────────────────
def build_step(sid):
    if sid == 'b0-1':
        # 1강은 수제 21장 쇼츠형 카드 그대로 — 마지막 장은 정리(final), 링크는 close 카드로 뺀다
        cards = json.loads(json.dumps(b01))
        fin = cards[-1]
        links = fin.pop('links', [])
        fin.pop('app', '')
        cards.append({'t': 'close', 'tag': '마무리',
                      'h2': '이어 볼 것 — <em>영상과 기록</em>',
                      'sub': '카드 확인 문제를 모두 맞히면 교재 화면의 학습 완료와도 이어집니다.',
                      'links': links, 'app': '#/y/b0-1'})
        return cards
    s = lessons[sid]; cur = CUR[sid]
    title = re.sub(r'^Step\s*\d+\s*·\s*', '', cur['title'])
    m = re.search(r'^Step\s*(\d+)', cur['title'])
    code = ('Step ' + m.group(1)) if m else ''

    # 1) 본문 블록 → 제목(heading) 단위 덩어리. src = 원문 블록 번호
    groups = []
    hook = {'tag': 'Step · 여는 질문', 'h2': title, 'blocks': [], 'src': [], 'w': 0.0}
    for bi, b in enumerate(s['blocks']):
        if b['t'] == 'h':
            tag, _ = head_split(b['text'])
            groups.append({'tag': tag, 'h2': h2_of(b['text']), 'blocks': [], 'src': [], 'w': 0.0})
            continue
        target = groups[-1] if groups else hook
        target['blocks'].append(blk(b))
        target['src'].append(bi)
        target['w'] += weight(b)

    cards = []
    for g in ([hook] if hook['blocks'] else []) + groups:
        if not g['blocks']: continue
        cards.append({'t': 'concept', 'tag': g['tag'], 'h2': g['h2'], 'sub': '',
                      'blocks': g['blocks'], 'glyph': '藥',
                      '_w': round(g['w'], 2), '_src': list(g['src'])})

    # 2) 한 화면을 넘는 카드는 내용 경계에서 나눈다 (블록은 하나도 버리지 않는다)
    def split_card(c):
        bs = c['blocks']
        if len(bs) < 2: return None
        best, cut = None, 1
        for k in range(1, len(bs)):
            left = sum(w_cb(x) for x in bs[:k]); right = sum(w_cb(x) for x in bs[k:])
            if best is None or abs(left - right) < best: best, cut = abs(left - right), k
        a, b2 = dict(c), dict(c)
        a['blocks'] = bs[:cut]; b2['blocks'] = bs[cut:]
        a['_src'] = c['_src'][:cut]; b2['_src'] = c['_src'][cut:]
        a['_w'] = round(sum(w_cb(y) for y in a['blocks']), 2)
        b2['_w'] = round(sum(w_cb(y) for y in b2['blocks']), 2)
        b2['tag'] = c['tag'] + (' · 이어서' if '이어서' not in c['tag'] else '')
        b2['h2'] = c['h2'] if 'yc-cont' in c['h2'] else c['h2'] + ' <span class="yc-cont">(이어서)</span>'
        return [a, b2]

    i = 0
    while i < len(cards):
        c = cards[i]
        if c['_w'] > SPLIT_AT and len(c['blocks']) >= 2:
            parts = split_card(c)
            if parts and min(p['_w'] for p in parts) > 0.8:
                cards[i:i+1] = parts
                continue
        i += 1

    # 3) 확인 카드 — 스텝 확인문제 3문항(그대로) + 직접 쓴 OX·빈칸 + 표·묶음 매칭
    checks = []
    for qn, q in enumerate(s.get('quiz', [])):
        checks.append({'t': 'qa', 'glyph': '?', 'tag': '확인 · ' + q.get('k', ''),
                       'n': 4 if len(q['opts']) >= 4 else 2, 'h2': esc(q['q']),
                       'sub': '정답 +20 XP · 틀리면 해설로 마무리',
                       'opts': [esc(o) for o in q['opts']], 'ans': q['ans'], 'why': esc(q.get('explain', '')),
                       '_kind': 'quiz',
                       '_qtext': ' '.join([q.get('k', ''), q['q'], q.get('explain', '')] + q['opts']),
                       '_order': qn})
    for xn, x in enumerate(extras.get(sid, [])):
        c = dict(x)
        checks.append(dict(c, _kind='own',
                           _qtext=' '.join([str(c.get(k2, '')) for k2 in ('tag', 'h2', 'claim', 'line', 'why')]),
                           _order=10 + xn))
    tbl_n = item_n = 0
    used_blocks = set()
    for bi, b in enumerate(s['blocks']):
        if b['t'] == 'tbl' and tbl_n < MAX_TBL_MATCH:
            mm = match_from_table(b, bi)
            if mm:
                checks.append(mm); checks[-1]['_kind'] = 'match'; checks[-1]['_order'] = 100 + bi
                used_blocks.add(bi); tbl_n += 1
        elif b['t'] in ('tiles', 'duo', 'reasons') and item_n < MAX_ITEM_MATCH:
            mm = match_from_items(b, bi)
            if mm:
                checks.append(mm); checks[-1]['_kind'] = 'match'; checks[-1]['_order'] = 100 + bi
                used_blocks.add(bi); item_n += 1

    # 4) 확인 카드의 제자리 — 매칭은 그 블록이 실린 카드 뒤, 문제·OX는 내용이 겹치는 카드 뒤
    card_texts = [plain(c['blocks']) for c in cards]
    for ch in checks:
        if ch['_kind'] == 'match':
            pos = 0
            for k, c in enumerate(cards):
                if ch['_src'] in c['_src']: pos = k
            ch['_pos'] = pos
        else:
            best, pos = 0.0, 0
            for k, ct in enumerate(card_texts):
                sc = overlap(ch['_qtext'], ct)
                if sc > best + 1e-9: best, pos = sc, k
            ch['_pos'] = pos if best > 0 else None

    # 5) 카드마다 확인 카드 한 장 — 제자리 확인 카드가 없는 카드는 그 카드의 표·묶음에서 빈칸을 만든다
    buckets = [[] for _ in cards]
    for ch in checks:
        if ch['_pos'] is not None: buckets[ch['_pos']].append(ch)
    for k, c in enumerate(cards):
        if buckets[k]: continue
        made = None
        for bi in c['_src']:
            b = s['blocks'][bi]
            if b['t'] == 'tbl' and bi not in used_blocks:
                made = blank_from_table(b, k)
            elif b['t'] in ('tiles', 'duo', 'reasons') and bi not in used_blocks:
                made = blank_from_items(b, k)
            if made:
                used_blocks.add(bi); made['_kind'] = 'auto'; made['_order'] = 200 + bi
                buckets[k].append(made); break
        if not made:
            # 그 카드에서 만들 게 없으면 이웃 카드의 남는 확인 카드를 하나 당겨 온다
            for j in (k - 1, k + 1):
                if 0 <= j < len(cards) and len(buckets[j]) > 1:
                    buckets[k].append(buckets[j].pop()); break
    # 남은(제자리를 못 찾은) 확인 카드는 빈 카드 뒤에 붙인다
    floaters = [ch for ch in checks if ch['_pos'] is None]
    floaters.sort(key=lambda x: x.get('_order', 0))
    for k, c in enumerate(cards):
        if floaters and len(buckets[k]) == 0:
            buckets[k].append(floaters.pop(0))

    out = []
    for k, c in enumerate(cards):
        out.append(c)
        mine = sorted(buckets[k], key=lambda x: x.get('_order', 0))
        out.extend(mine)
    out.extend(floaters)

    # 6) 마지막 카드 — 정리 + 링크
    take = s.get('takeaways') or s.get('keyTakeaways') or []
    vids = [l for l in (cur.get('links') or []) if 'youtu' in l['u']]
    notes = [l for l in (cur.get('links') or []) if 'youtu' not in l['u']]
    links = [[l['t'] + ((' (' + l['d'] + ')') if l.get('d') else ''), l['u']] for l in vids[:2] + notes[:2]]
    short = title.split('—')[0].strip()
    out.append({'t': 'final', 'tag': '마지막 장',
                'h2': '%s 정리 — <em>%s</em>' % (code or '이 스텝', short),
                'sub': '이 네 줄이 다음 스텝의 바탕이 됩니다.',
                'blocks': [{'t': 'rows', 'title': '이 네 줄만 남으면 됩니다', 'k': '요약',
                            'items': [[str(n + 1), x] for n, x in enumerate(take)]}] if take else [],
                'foot': '카드로 한 번, 교재로 한 번 보면 표와 도식이 함께 남습니다.'})
    out.append({'t': 'close', 'tag': '마무리',
                'h2': '이어 볼 것 — <em>영상과 기록</em>',
                'sub': '카드 확인 문제를 모두 맞히면 교재 화면의 학습 완료와도 이어집니다.',
                'links': links, 'app': '#/y/' + sid})

    for c in out:
        for k2 in ('_w', '_src', '_kind', '_order', '_qtext', '_pos'):
            c.pop(k2, None)
    return out

def main():
    data = {}
    for sid in STEPS:
        data[sid] = build_step(sid)
    js = ('/* 한약 공부방 v2 — 트랙 1(11스텝) 카드 모드 데이터 (자동 생성)\n'
          '   build: python3 gen/build_track1_cards.py  ← gen/track1_cards_extras.json\n'
          '   카드 한 장 = 한 화면. 개념 1장 ↔ 확인 1장 교대. 본문 블록은 버리지 않고 모두 싣는다. */\n'
          'const TRACK1_CARDS = ' + json.dumps(data, ensure_ascii=False, indent=0) + ';\n')
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(js)
    print('written', OUT, len(js), 'chars')
    for sid in STEPS:
        cs = data[sid]; kinds = {}
        for c in cs: kinds[c['t']] = kinds.get(c['t'], 0) + 1
        print(' ', sid, len(cs), '장', kinds)

if __name__ == '__main__':
    main()
