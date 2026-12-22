#!/usr/bin/env python3
"""生成题库 js/bank.js 和配套语音 audio/*.mp3。

用法（在项目根目录）：
    tools/.venv/bin/python tools/build.py             # 题库 + 语音（只合成还没有的句子）
    tools/.venv/bin/python tools/build.py --no-audio  # 只生成题库

所有要朗读的句子都在这里登记（zh()/en()），按“声音+文字”的哈希命名成 mp3，
所以改了哪句就只会重新合成哪句。语音用 edge-tts（微软神经网络语音，需要联网）。

题目三种类型：
    c 选择题   {say, text, stage, opts:[{b,l,c}], ans, after}
    o 排序题   {say, text, stage, tiles:[{b,l,c}], ans:[b...], after}   按 ans 的顺序点 tiles
    p 连连看   {say, text, left:[{b,c,a}], right:[...], match:[right 下标]}
"""
import asyncio
import hashlib
import json
import math
import random
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / 'audio'
ZH_VOICE, ZH_RATE = 'zh-CN-XiaoyiNeural', '-8%'
EN_VOICE, EN_RATE = 'en-US-AnaNeural', '-15%'

rng = random.Random(20261219)
clips = {}   # id -> (voice, rate, text)


def _clip(voice, rate, text):
    cid = hashlib.md5(f'{voice}|{rate}|{text}'.encode()).hexdigest()[:10]
    clips[cid] = (voice, rate, text)
    return cid


def zh(text):
    return _clip(ZH_VOICE, ZH_RATE, text)


def en(text):
    return _clip(EN_VOICE, EN_RATE, text)


def S(x):
    """朗读内容：字符串当作中文一句；列表里应当已经是 clip id。"""
    if x is None:
        return []
    return [zh(x)] if isinstance(x, str) else list(x)


# ---------------------------------------------------------------- 小工具
def cn(n):
    """量词前的数字：2 读“两”。"""
    return '两' if n == 2 else str(n)


def opt(b, l=None, c=None, a=None):
    d = {'b': str(b)}
    if l:
        d['l'] = l
    if c:
        d['c'] = c
    if a:
        d['a'] = a
    return d


def mc(ans, cands, n):
    """正确答案 + 从 cands 里挑 n-1 个干扰项，打乱。返回 (选项值列表, 正确下标)。"""
    pool = []
    for v in cands:
        if v != ans and v not in pool:
            pool.append(v)
    assert len(pool) >= n - 1, (ans, cands, n)
    vals = rng.sample(pool, n - 1) + [ans]
    rng.shuffle(vals)
    return vals, vals.index(ans)


def near(ans, lo, hi, extra=()):
    return [v for v in [ans + d for d in (-3, -2, -1, 1, 2, 3)] + list(extra) if lo <= v <= hi]


def choice(say, stage, vals, ai, fmt=None, after=None, text=None):
    q = {'t': 'c', 'say': S(say), 'text': text or (say if isinstance(say, str) else ''),
         'stage': stage, 'opts': [fmt(v) if fmt else opt(v) for v in vals], 'ans': ai}
    if after:
        q['after'] = S(after)
    return q


def order(say, stage, seq, after=None, text=None):
    tiles = list(seq)
    for _ in range(50):
        rng.shuffle(tiles)
        if [t['b'] for t in tiles] != [t['b'] for t in seq]:
            break
    q = {'t': 'o', 'say': S(say), 'text': text or (say if isinstance(say, str) else ''),
         'stage': stage, 'tiles': tiles, 'ans': [t['b'] for t in seq]}
    if after:
        q['after'] = S(after)
    return q


def pairs(say, items, text=None):
    """items: [(左, 右)]，左右都是 opt。"""
    left = [p[0] for p in items]
    right = [p[1] for p in items]
    li = list(range(len(items)))
    ri = list(range(len(items)))
    rng.shuffle(li)
    rng.shuffle(ri)
    return {'t': 'p', 'say': S(say), 'text': text or (say if isinstance(say, str) else ''),
            'left': [left[i] for i in li], 'right': [right[i] for i in ri],
            'match': [ri.index(i) for i in li]}


def uniq(n, fn):
    """反复调用 fn 直到凑够 n 道互不相同的题。"""
    out, seen = [], set()
    for _ in range(n * 300):
        q = fn()
        key = json.dumps([q.get('text'), q.get('stage'), q.get('ans'), q['say'], sorted(o['b'] for o in q.get('left', []))], ensure_ascii=False)
        if key not in seen:
            seen.add(key)
            out.append(q)
            if len(out) == n:
                break
    return out


def pic(e, cls=''):
    return f'<div class="pic{" " + cls if cls else ""}">{e}</div>'


def grp(e, n, gone=0, sm=False):
    cells = ''.join(f'<span>{e}</span>' for _ in range(n - gone)) + ''.join(f'<span class="gone">{e}</span>' for _ in range(gone))
    return f'<div class="grp{" sm" if sm else ""}">{cells}</div>'


def eq(s):
    return '<div class="eq">' + s.replace('?', '<b>?</b>') + '</div>'


# ================================================================ 数学
WHO = ['小兔子', '小猴子', '小熊', '小猫咪', '小松鼠', '小刺猬']
ITEMS = [('🍎', '个', '苹果'), ('🍌', '根', '香蕉'), ('🍓', '颗', '草莓'), ('🥕', '根', '胡萝卜'), ('🍪', '块', '饼干'),
         ('🌸', '朵', '小花'), ('⭐', '颗', '星星'), ('🎈', '个', '气球'), ('🍬', '颗', '糖果'), ('🥚', '个', '鸡蛋')]
ADD_T = ['{who}有{a}{m}{it}，妈妈又给了它{b}{m}，现在一共有几{m}{it}呀？',
         '{who}找到了{a}{m}{it}，后来又找到了{b}{m}，它一共找到了几{m}{it}呢？',
         '盒子里有{a}{m}{it}，{who}又放进去{b}{m}，现在盒子里有几{m}{it}？']
SUB_T = ['{who}有{a}{m}{it}，送给好朋友{b}{m}，还剩下几{m}呀？',
         '{who}有{a}{m}{it}，不小心弄丢了{b}{m}，现在还有几{m}呢？',
         '篮子里有{a}{m}{it}，{who}拿走了{b}{m}，篮子里还剩几{m}？']


def story_add(a, b, hi, sm):
    e, m, it = rng.choice(ITEMS)
    say = rng.choice(ADD_T).format(who=rng.choice(WHO), a=cn(a), b=cn(b), m=m, it=it)
    vals, ai = mc(a + b, near(a + b, 1, hi), 4)
    stage = f'<div class="row">{grp(e, a, sm=sm)}<span class="op">+</span>{grp(e, b, sm=sm)}</div>' + eq(f'{a} + {b} = ?')
    return choice(say, stage, vals, ai, after=f'{a} 加 {b}，等于 {a + b}。')


def story_sub(a, b, hi, sm):
    e, m, it = rng.choice(ITEMS)
    say = rng.choice(SUB_T).format(who=rng.choice(WHO), a=cn(a), b=cn(b), m=m, it=it)
    vals, ai = mc(a - b, near(a - b, 0, hi), 4)
    stage = grp(e, a, gone=b, sm=sm) + eq(f'{a} − {b} = ?')
    return choice(say, stage, vals, ai, after=f'{a} 减 {b}，等于 {a - b}。')


def m_within10():
    if rng.random() < 0.5:
        a = rng.randint(2, 8)
        return story_add(a, rng.randint(1, 10 - a), 10, False)
    a = rng.randint(4, 10)
    return story_sub(a, rng.randint(1, a - 1), 10, False)


def m_add20():
    while True:
        a, b = rng.randint(5, 9), rng.randint(3, 9)
        if a + b >= 11:
            return story_add(a, b, 20, True)


def m_sub20():
    while True:
        a, b = rng.randint(11, 18), rng.randint(3, 9)
        if a - b >= 2 and a % 10 < b:
            return story_sub(a, b, 20, True)


def m_sort():
    nums = sorted(rng.sample(range(1, 101), 4))
    up = rng.random() < 0.65
    seq = nums if up else nums[::-1]
    say = '小火车要出发啦！把车厢上的数，从小到大排好吧。' if up else '这一次反过来，把车厢上的数，从大到小排好吧。'
    return order(say, '<div class="row train"><span class="loco">🚂</span></div>', [opt(v, c='num') for v in seq],
                 after='，'.join(str(v) for v in seq) + '。', text='从小到大排一排' if up else '从大到小排一排')


PATTERN_SETS = [('🔴', '🔵'), ('🍎', '🍌'), ('🐱', '🐶'), ('⭐', '🌙'), ('🌸', '🍃'), ('🚗', '🚌'), ('🔺', '⚫')]
PATTERN_UNITS = ['AB', 'AAB', 'ABB', 'ABC', 'AABB']


def m_pattern():
    if rng.random() < 0.55:        # 数字规律
        step = rng.choice([2, 5, 10, 2, 5, -1, -2, -10])
        start = rng.randint(1, 10) * abs(step) if step > 0 else rng.randint(50, 99) if step > -10 else rng.randint(6, 9) * 10
        if step == 2 and rng.random() < 0.5:
            start += 1
        seq = [start + i * step for i in range(5)]
        hole = rng.randint(2, 4)
        ans = seq[hole]
        vals, ai = mc(ans, [ans + d for d in (-abs(step), abs(step), -1, 1, 2, -2) if ans + d > 0], 3)
        cars = ''.join(f'<span class="car{" q" if i == hole else ""}">{"?" if i == hole else v}</span>' for i, v in enumerate(seq))
        return choice('这些数是按规律排队的。想一想，问号的地方应该是几？', f'<div class="row train">{cars}</div>', vals, ai,
                      after='，'.join(str(v) for v in seq) + '。')
    unit = rng.choice(PATTERN_UNITS)
    a, b = rng.choice(PATTERN_SETS)
    c = rng.choice([x for s in PATTERN_SETS for x in s if x not in (a, b)])
    m = {'A': a, 'B': b, 'C': c}
    full = (unit * 4)[:len(unit) * 2 + rng.randint(1, len(unit))]
    ans = m[full[-1]]
    shown = ''.join(f'<span>{m[x]}</span>' for x in full[:-1]) + '<span class="qm">?</span>'
    vals = [a, b, c]
    rng.shuffle(vals)
    return choice('看一看它们排队的规律，接下来应该是哪一个呢？', f'<div class="pattern">{shown}</div>', vals, vals.index(ans))


def clock_svg(h, m):
    nums = ''.join(f'<text x="{50 + 37 * math.sin(math.radians(i * 30)):.1f}" y="{50 - 37 * math.cos(math.radians(i * 30)) + 3.6:.1f}">{i}</text>'
                   for i in range(1, 13))
    return (f'<svg class="clock" viewBox="0 0 100 100"><circle class="face" cx="50" cy="50" r="47"/>{nums}'
            f'<line class="hh" x1="50" y1="50" x2="50" y2="27" transform="rotate({(h % 12) * 30 + m * 0.5} 50 50)"/>'
            f'<line class="mh" x1="50" y1="50" x2="50" y2="21" transform="rotate({m * 6} 50 50)"/><circle class="pin" cx="50" cy="50" r="3"/></svg>')


def m_clock_all():
    lab = lambda h, m: f'{(h - 1) % 12 + 1}点' + ('半' if m else '')
    asks = ['小闹钟在问你：现在是几点钟呀？', '看一看钟面上的两根针，现在几点啦？', '短针是时针，长针是分针。现在是几点呢？']
    out = []
    for h in range(1, 13):
        for m in (0, 30):
            vals, ai = mc(lab(h, m), [lab(h, 30 - m), lab(h + 1, m), lab(h - 1, m), lab(h + 1, 30 - m)], 3)
            out.append(choice(rng.choice(asks), clock_svg(h, m), vals, ai, fmt=lambda v: opt(v, c='txt'), after=f'现在是{lab(h, m)}。'))
    return out


def m_tens():
    k = rng.randint(0, 3)
    if k == 0:
        a = rng.randint(1, 8) * 10
        b = rng.randint(1, (100 - a) // 10) * 10
        op, ans = '加', a + b
    elif k == 1:
        a = rng.randint(3, 9) * 10
        b = rng.randint(1, a // 10 - 1) * 10
        op, ans = '减', a - b
    elif k == 2:
        a = rng.randint(2, 9) * 10 + rng.randint(1, 7)
        b = rng.randint(1, 9 - a % 10)
        op, ans = '加', a + b
    else:
        a = rng.randint(2, 9) * 10 + rng.randint(3, 9)
        b = rng.randint(1, a % 10)
        op, ans = '减', a - b
    vals, ai = mc(ans, [v for v in (ans - 10, ans + 10, ans - 1, ans + 1, ans + 2, ans - 2) if 0 <= v <= 100], 4)
    say = rng.choice(['算一算，{a} {op} {b}，等于多少？', '{a} {op} {b}，等于多少呢？', '开动小脑筋：{a} {op} {b}，等于多少？']).format(a=a, op=op, b=b)
    return choice(say, eq(f'{a} {"+" if op == "加" else "−"} {b} = ?'), vals, ai, after=f'{a} {op} {b}，等于 {ans}。')


SHOP = [('🍎', '一个苹果', 3), ('🍌', '一根香蕉', 2), ('🍬', '一颗糖果', 1), ('🍦', '一个冰淇淋', 5), ('🥛', '一盒牛奶', 4), ('🍰', '一块蛋糕', 8),
        ('🍞', '一个面包', 6), ('🎈', '一个气球', 2), ('📖', '一本故事书', 9), ('⚽', '一个皮球', 7), ('✏️', '一支铅笔', 1)]
tag = lambda e, p: f'<div class="tag">{e}<span>{p}元</span></div>'
yuan = lambda v: opt(f'{v}元', c='txt')


def m_shop():
    who = rng.choice(WHO)
    if rng.random() < 0.55:
        (e1, n1, p1), (e2, n2, p2) = rng.sample(SHOP, 2)
        s = p1 + p2
        vals, ai = mc(s, near(s, 1, 20), 4)
        return choice(f'{who}去商店，买了{n1}，和{n2}。一共要付多少元呢？', f'<div class="row">{tag(e1, p1)}<span class="op">+</span>{tag(e2, p2)}</div>',
                      vals, ai, fmt=yuan, after=f'{p1}元加{p2}元，一共是{s}元。')
    e, n, p = rng.choice(SHOP)
    r = 10 - p
    vals, ai = mc(r, near(r, 0, 10), 4)
    return choice(f'{n}卖{cn(p)}元。{who}付了10元，售货员应该找回几元呢？', f'<div class="row">{tag(e, p)}<span class="op">←</span>{tag("💰", 10)}</div>',
                  vals, ai, fmt=yuan, after=f'10 减 {p}，等于 {r}。应该找回{cn(r)}元。')


def m_carry():
    if rng.random() < 0.5:
        while True:
            a, b = rng.randint(15, 89), rng.randint(2, 9)
            if a % 10 + b >= 10:
                op, ans = '加', a + b
                break
    else:
        while True:
            a, b = rng.randint(21, 95), rng.randint(2, 9)
            if a % 10 < b:
                op, ans = '减', a - b
                break
    vals, ai = mc(ans, [ans - 10, ans + 10, ans - 1, ans + 1, ans + 2, ans - 2], 4)
    say = rng.choice(['这道题有点难哦：{a} {op} {b}，等于多少？', '认真想一想，{a} {op} {b}，等于多少呢？']).format(a=a, op=op, b=b)
    return choice(say, eq(f'{a} {"+" if op == "加" else "−"} {b} = ?'), vals, ai, after=f'{a} {op} {b}，等于 {ans}。')


def m_times():
    g, k = rng.randint(2, 5), rng.randint(2, 5)
    e, m, it = rng.choice(ITEMS)
    ans = g * k
    vals, ai = mc(ans, near(ans, 2, 30, (ans - k, ans + k, g + k)), 4)
    plates = ''.join(f'<div class="plate">{e * k}</div>' for _ in range(g))
    return choice(f'每个盘子里有{cn(k)}{m}{it}。{cn(g)}个盘子里，一共有多少{m}{it}呢？', f'<div class="plates">{plates}</div>', vals, ai,
                  after=f'{g}个{k}加在一起，等于{ans}。')


MATH = {'name': '果园岛', 'sub': '数学', 'icon': '🍎', 'color': '#ff7b6b',
        'intro': '果园岛到啦！选一个关卡，我们一起闯关吧！', 'levels': [
            {'name': '10以内加减', 'intro': '小动物们遇到了数学难题，快来帮帮它们吧！', 'qs': uniq(30, m_within10)},
            {'name': '20以内加法', 'intro': '这一关的数变大啦，数一数，算一算！', 'qs': uniq(30, m_add20)},
            {'name': '20以内减法', 'intro': '东西变少了，还剩下多少呢？我们来算一算。', 'qs': uniq(30, m_sub20)},
            {'name': '数字排排队', 'intro': '小火车的车厢乱了，快帮它排好队！', 'qs': uniq(30, m_sort)},
            {'name': '找规律', 'intro': '仔细观察，找一找藏起来的规律。', 'qs': uniq(30, m_pattern)},
            {'name': '认识钟表', 'intro': '滴答滴答，我们来认一认钟表上的时间。', 'qs': m_clock_all()},
            {'name': '大数加减', 'intro': '这一关要算更大的数啦，你一定可以的！', 'qs': uniq(30, m_tens)},
            {'name': '小小商店', 'intro': '欢迎光临小小商店！看看价钱，算一算要付多少钱。', 'qs': uniq(30, m_shop)},
            {'name': '进位和退位', 'intro': '这一关是数学小高手的挑战，加油！', 'qs': uniq(30, m_carry)},
            {'name': '几个几', 'intro': '好多盘子呀！每个盘子里的东西都一样多，一共有多少呢？', 'qs': uniq(30, m_times)},
        ]}

# ================================================================ 英语
ANIMALS = [('cat', '🐱', '小猫'), ('dog', '🐶', '小狗'), ('fish', '🐟', '鱼'), ('bird', '🐦', '小鸟'), ('pig', '🐷', '小猪'),
           ('duck', '🦆', '鸭子'), ('cow', '🐮', '奶牛'), ('lion', '🦁', '狮子'), ('monkey', '🐵', '猴子'), ('rabbit', '🐰', '兔子'),
           ('tiger', '🐯', '老虎'), ('bear', '🐻', '熊'), ('elephant', '🐘', '大象'), ('horse', '🐴', '马'), ('sheep', '🐑', '绵羊'),
           ('frog', '🐸', '青蛙'), ('chicken', '🐔', '鸡'), ('bee', '🐝', '蜜蜂'), ('panda', '🐼', '熊猫'), ('mouse', '🐭', '老鼠')]
FOOD = [('apple', '🍎', '苹果'), ('banana', '🍌', '香蕉'), ('orange', '🍊', '橙子'), ('egg', '🥚', '鸡蛋'), ('milk', '🥛', '牛奶'),
        ('cake', '🍰', '蛋糕'), ('bread', '🍞', '面包'), ('rice', '🍚', '米饭'), ('ice cream', '🍦', '冰淇淋'), ('candy', '🍬', '糖果'),
        ('pizza', '🍕', '披萨'), ('strawberry', '🍓', '草莓'), ('watermelon', '🍉', '西瓜'), ('carrot', '🥕', '胡萝卜'), ('grapes', '🍇', '葡萄')]
THINGS = [('sun', '☀️', '太阳'), ('moon', '🌙', '月亮'), ('star', '⭐', '星星'), ('tree', '🌳', '大树'), ('flower', '🌸', '花'),
          ('car', '🚗', '汽车'), ('bus', '🚌', '公共汽车'), ('ball', '⚽', '球'), ('book', '📖', '书'), ('hat', '🎩', '帽子'),
          ('bed', '🛏️', '床'), ('door', '🚪', '门'), ('key', '🔑', '钥匙'), ('clock', '⏰', '闹钟'), ('rain', '🌧️', '下雨'),
          ('snow', '❄️', '雪'), ('house', '🏠', '房子'), ('boat', '⛵', '小船'), ('train', '🚂', '火车'), ('plane', '✈️', '飞机'),
          ('bike', '🚲', '自行车'), ('shoe', '👟', '鞋子')]
COLORS = [('red', '#e53935', '红色'), ('blue', '#1e88e5', '蓝色'), ('green', '#43a047', '绿色'), ('yellow', '#fdd835', '黄色'),
          ('pink', '#f48fb1', '粉色'), ('purple', '#8e24aa', '紫色'), ('black', '#222222', '黑色'), ('white', '#ffffff', '白色')]
NUMW = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
PICWORDS = ANIMALS + FOOD + THINGS
ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'


def e_listen(group):
    out = []
    for w in group:
        vals, ai = mc(w, group, 4)
        out.append(choice([zh('找一找，哪一个是'), en(w[0] + '?')], f'{pic("🎈", "sm")}<div class="word">{w[0]}</div>', vals, ai,
                          fmt=lambda v: opt(v[1]), after=[en(w[0] + '.'), zh(w[2] + '。')], text=f'哪一个是 {w[0]}？'))
    return out


def e_colors_numbers():
    out = []
    for c in COLORS:
        vals, ai = mc(c, COLORS, 4)
        out.append(choice([zh('找一找，哪一个是'), en(c[0] + '?')], f'{pic("🎨", "sm")}<div class="word">{c[0]}</div>', vals, ai,
                          fmt=lambda v: opt(f'<i class="sw" style="background:{v[1]}"></i>'), after=[en(c[0] + '.'), zh(c[2] + '。')],
                          text=f'哪一个是 {c[0]}？'))
    for i, w in enumerate(NUMW):
        n = i + 1
        vals, ai = mc(n, [v for v in range(1, 11)], 4)
        out.append(choice([zh('找一找，哪一个是'), en(w + '?')], f'{pic("🔢", "sm")}<div class="word">{w}</div>', vals, ai,
                          after=[en(w + '.'), zh(f'数字{n}。')], text=f'哪一个是 {w}？'))
    return out


def e_read():
    w = rng.choice(PICWORDS)
    group = next(g for g in (ANIMALS, FOOD, THINGS) if w in g)
    vals, ai = mc(w, group, 3)
    return choice('这是什么呀？不听声音，自己读一读，找出它的英文名字。', pic(w[1]), vals, ai, fmt=lambda v: opt(v[0], c='txt'),
                  after=[en(w[0] + '.'), zh(w[2] + '。')], text='找出它的英文名字')


def e_letter():
    w = rng.choice(PICWORDS)
    L = w[0][0].upper()
    vals, ai = mc(L, list(ABC), 4)
    return choice([en(w[0] + '.'), zh('它是哪个字母开头的呢？')], f'{pic(w[1])}<div class="word"><span class="blank">_</span>{w[0][1:]}</div>',
                  vals, ai, fmt=lambda v: opt(v + v.lower(), c='txt'), after=[en(L + '.'), en(w[0] + '.')], text=f'{w[0]} 是哪个字母开头的？')


def e_spell_all():
    out = []
    for w in PICWORDS:
        if 3 <= len(w[0]) <= 5 and ' ' not in w[0]:
            out.append(order([zh('听一听，把这个单词拼出来：'), en(w[0] + '.')], pic(w[1], 'sm'), [opt(ch, c='num') for ch in w[0]],
                             after=[en(w[0] + '.'), zh(w[2] + '。')], text=f'拼一拼：{w[2]}'))
    return out


def e_pairs():
    ws = rng.sample(PICWORDS, 4)
    return pairs('把单词和图片连起来吧！点一下单词，可以听一听它怎么读。',
                 [(opt(w[0], c='txt', a=en(w[0] + '.')), opt(w[1])) for w in ws], text='把单词和图片连起来')


PLURAL = [('cat', 'cats', '🐱'), ('dog', 'dogs', '🐶'), ('apple', 'apples', '🍎'), ('banana', 'bananas', '🍌'), ('egg', 'eggs', '🥚'),
          ('star', 'stars', '⭐'), ('car', 'cars', '🚗'), ('ball', 'balls', '⚽'), ('book', 'books', '📖'), ('duck', 'ducks', '🦆'),
          ('pig', 'pigs', '🐷'), ('bird', 'birds', '🐦')]


def e_sentence():
    sg, pl, e = rng.choice(PLURAL)
    n = rng.randint(1, 5)
    n2 = rng.choice([v for v in range(1, 6) if v != n])
    e2 = rng.choice([p[2] for p in PLURAL if p[2] != e])
    sent = f'I see {NUMW[n - 1]} {pl if n > 1 else sg}.'
    vals = [(n, e), (n2, e), (n, e2)]
    rng.shuffle(vals)
    return choice([zh('听一听这句话，哪张图片是对的？'), en(sent)], f'<div class="word sm">{sent}</div>', vals, vals.index((n, e)),
                  fmt=lambda v: opt(v[1] * v[0], c='multi'), after=[en(sent)], text='哪张图片是对的？')


ENGLISH = {'name': '气球岛', 'sub': '英语', 'icon': '🎈', 'color': '#4aa8ff',
           'intro': '气球岛到啦！选一个关卡，一起来学英语吧！', 'levels': [
               {'name': '动物朋友', 'intro': '好多小动物呀！听一听，它们的英文名字是什么。', 'qs': e_listen(ANIMALS)},
               {'name': '好吃的', 'intro': '肚子饿了吗？我们来认一认好吃的东西。', 'qs': e_listen(FOOD)},
               {'name': '身边的东西', 'intro': '看一看我们身边的东西，用英语怎么说呢？', 'qs': e_listen(THINGS)},
               {'name': '颜色和数字', 'intro': '这一关，我们来学颜色和数字。', 'qs': e_colors_numbers()},
               {'name': '我会读单词', 'intro': '这一关没有声音提示哦，要自己读单词。', 'qs': uniq(36, e_read)},
               {'name': '开头的字母', 'intro': '听一听单词，它是哪个字母开头的？', 'qs': uniq(36, e_letter)},
               {'name': '拼单词', 'intro': '把字母一个一个排好，拼出单词吧！', 'qs': e_spell_all()},
               {'name': '连连看', 'intro': '单词和图片走散了，帮它们找到好朋友吧！', 'qs': uniq(15, e_pairs)},
               {'name': '听句子', 'intro': '这一关要听一整句话，竖起小耳朵哦！', 'qs': uniq(36, e_sentence)},
           ]}

# ================================================================ 语文
CHARS = [('日', '日出'), ('月', '月亮'), ('山', '大山'), ('水', '喝水'), ('火', '大火'), ('木', '木头'), ('人', '大人'), ('口', '门口'),
         ('手', '小手'), ('耳', '耳朵'), ('花', '花朵'), ('鸟', '小鸟'), ('鱼', '小鱼'), ('马', '小马'), ('牛', '小牛'), ('羊', '小羊'),
         ('云', '白云'), ('雨', '下雨'), ('雪', '雪花'), ('风', '大风'), ('门', '开门'), ('车', '汽车'), ('星', '星星'), ('米', '大米'),
         ('瓜', '西瓜'), ('草', '小草'), ('虫', '虫子'), ('电', '闪电'), ('天', '天空'), ('地', '大地'), ('土', '泥土'), ('石', '石头'),
         ('田', '田地'), ('白', '白色'), ('红', '红色'), ('爸', '爸爸'), ('妈', '妈妈'), ('我', '我们'), ('你', '你好'), ('好', '好朋友'),
         ('学', '上学'), ('生', '学生'), ('开', '开心'), ('头', '头发'), ('足', '足球'), ('牙', '牙齿'), ('刀', '小刀'), ('毛', '毛巾'),
         ('果', '水果'), ('树', '大树'), ('家', '回家'), ('笑', '笑脸'), ('吃', '吃饭'), ('走', '走路'), ('飞', '飞机'), ('春', '春天'),
         ('冬', '冬天'), ('东', '东边'), ('大', '大小'), ('太', '太阳')]
SIMILAR = ['日白田电目', '人大天太', '土石生', '木米果树', '牛生毛手', '鸟马', '我你好妈', '雨雪云电', '山出', '刀力', '开天', '东车', '门口田']
CHAR_PICS = [('日', '☀️'), ('月', '🌙'), ('山', '⛰️'), ('水', '💧'), ('火', '🔥'), ('木', '🌳'), ('口', '👄'), ('手', '✋'), ('耳', '👂'),
             ('花', '🌸'), ('鸟', '🐦'), ('鱼', '🐟'), ('马', '🐴'), ('牛', '🐮'), ('羊', '🐑'), ('云', '☁️'), ('雨', '🌧️'), ('雪', '❄️'),
             ('门', '🚪'), ('车', '🚗'), ('星', '⭐'), ('米', '🍚'), ('瓜', '🍉'), ('草', '🌱'), ('虫', '🐛'), ('电', '⚡'), ('牙', '🦷'), ('刀', '🔪')]
CHAR_PICS = [p for p in CHAR_PICS if p[1] not in ('🦷',)]   # 🦷 太新，旧平板可能显示不了
PHRASES = [('月亮', '🌙'), ('太阳', '☀️'), ('星星', '⭐'), ('白云', '☁️'), ('大山', '⛰️'), ('小鸟', '🐦'), ('小鱼', '🐟'), ('花朵', '🌸'),
           ('西瓜', '🍉'), ('汽车', '🚗'), ('火车', '🚂'), ('雪花', '❄️'), ('下雨', '🌧️'), ('米饭', '🍚'), ('苹果', '🍎'), ('牛奶', '🥛'),
           ('耳朵', '👂'), ('小手', '✋'), ('飞机', '✈️'), ('雨伞', '☂️'), ('老虎', '🐯'), ('熊猫', '🐼'), ('大象', '🐘'), ('兔子', '🐰'),
           ('蝴蝶', '🦋'), ('蜜蜂', '🐝'), ('香蕉', '🍌'), ('草莓', '🍓'), ('面包', '🍞'), ('蛋糕', '🍰'), ('眼睛', '👁️'), ('房子', '🏠'),
           ('电话', '📞'), ('铅笔', '✏️'), ('足球', '⚽'), ('钥匙', '🔑')]


def prefer(cands, n, key):
    """优先挑 key(c) 为真的干扰项（长得像/有相同的字），不够再随机补。"""
    good = [c for c in cands if key(c)]
    rest = [c for c in cands if not key(c)]
    rng.shuffle(good)
    rng.shuffle(rest)
    return (good + rest)[:n]


def c_listen_all():
    out = []
    allc = [c[0] for c in CHARS]
    for zi, word in CHARS:
        sim = set(''.join(g for g in SIMILAR if zi in g))
        ds = prefer([c for c in allc if c != zi], 3, lambda c: c in sim)
        vals, ai = mc(zi, ds, 4)
        out.append(choice(f'哪一个是“{zi}”字呢？{word}的{zi}。', f'{pic("👂")}<div class="hint">点小狐狸可以再听一遍</div>', vals, ai,
                          fmt=lambda v: opt(v, c='txt'), after=f'{zi}，{word}的{zi}。', text='听一听，找出这个字'))
    return out


def c_phrase_all():
    out = []
    for p in PHRASES:
        ds = prefer([x for x in PHRASES if x != p], 3, lambda x: any(ch in p[0] for ch in x[0]))
        vals, ai = mc(p, ds, 4)
        out.append(choice('看一看图片，哪个词语是它的名字？', pic(p[1]), vals, ai, fmt=lambda v: opt(v[0], c='txt'), after=p[0] + '。'))
    return out


OPPOSITES = ['大小', '上下', '左右', '多少', '长短', '高矮', '胖瘦', '快慢', '黑白', '冷热', '开关', '来去', '前后', '哭笑', '早晚', '里外',
             '新旧', '好坏', '轻重', '远近']


def c_opposite_all():
    out = []
    pool = [ch for p in OPPOSITES for ch in p]
    for p in OPPOSITES:
        for a, b in (p, p[::-1]):
            vals, ai = mc(b, [c for c in pool if c not in (a, b)], 4)
            out.append(choice(f'和“{a}”意思相反的字，是哪一个呢？', f'<div class="word big">{a} <span class="op">↔</span> <span class="blank">?</span></div>',
                              vals, ai, fmt=lambda v: opt(v, c='txt'), after=f'{a}和{b}，是一对反义词。'))
    return out


def c_pairs():
    ps = rng.sample(CHAR_PICS, 4)
    return pairs('汉字和图片走散了。帮它们连一连，找到好朋友吧！', [(opt(z, c='txt'), opt(e)) for z, e in ps], text='把汉字和图片连起来')


MEASURE = [('🐮', '牛', '头'), ('🐦', '小鸟', '只'), ('🐟', '鱼', '条'), ('📖', '书', '本'), ('🌸', '花', '朵'), ('🚗', '汽车', '辆'),
           ('🌳', '树', '棵'), ('☂️', '雨伞', '把'), ('🐴', '马', '匹'), ('👟', '鞋', '双'), ('👕', '衣服', '件'), ('🍃', '树叶', '片'),
           ('⭐', '星星', '颗'), ('🐱', '小猫', '只'), ('🐍', '蛇', '条'), ('✈️', '飞机', '架'), ('⛰️', '山', '座'), ('⛵', '船', '艘'),
           ('🚲', '自行车', '辆'), ('✏️', '铅笔', '支'), ('🚪', '门', '扇'), ('🍚', '米饭', '碗'), ('🥛', '牛奶', '杯'), ('🔑', '钥匙', '把')]
MW_POOL = ['本', '朵', '辆', '棵', '把', '匹', '双', '件', '片', '架', '座', '扇', '碗', '杯', '支', '头']
MW_ALSO_OK = {'牛奶': '碗', '米饭': '杯', '树': '片', '花': '把片棵', '星星': '片', '山': '片', '树叶': '把', '铅笔': '把', '雨伞': '支',
              '飞机': '辆', '马': '头', '牛': '匹', '钥匙': '片', '衣服': '双', '鞋': '件'}


def c_measure_all():
    out = []
    for e, name, mw in MEASURE:
        vals, ai = mc(mw, [m for m in MW_POOL if m not in MW_ALSO_OK.get(name, '')], 4)
        out.append(choice(f'我们怎么数{name}呢？一什么{name}？', f'{pic(e)}<div class="word">一（<span class="blank">?</span>）{name}</div>', vals, ai,
                          fmt=lambda v: opt(v, c='txt'), after=f'一{mw}{name}。', text=f'一（ ）{name}'))
    return out


SENTENCES = ['我/爱/妈妈', '小鸟/在/天上/飞', '小鱼/在/水里/游', '我/喜欢/吃/苹果', '太阳/出来/了', '妹妹/在/唱歌', '小猫/爱/吃/鱼',
             '我们/一起/去/公园', '爸爸/在/看/书', '月亮/弯弯的/像/小船', '小白兔/爱/吃/萝卜', '天上/有/很多/星星', '春天/来/了',
             '我/会/自己/穿衣服', '小狗/在/草地上/跑', '妈妈/给/我/讲故事', '花儿/开/了', '下雨/了/要/打伞', '我/是/中国人',
             '老师/教/我们/唱歌', '弟弟/在/玩/皮球', '奶奶/做的/饭/真香', '大象/的/鼻子/长', '我/和/爷爷/去/散步']


def c_sentence_all():
    return [order([zh('听一听这句话，把词语按顺序排好：'), zh(s.replace('/', '') + '。')], pic('📝', 'sm'),
                  [opt(w, c='txt') for w in s.split('/')], after=s.replace('/', '') + '。', text='把句子排好') for s in SENTENCES]


POEMS = [('静夜思', '床前明月光', '疑是地上霜'), ('静夜思', '举头望明月', '低头思故乡'), ('春晓', '春眠不觉晓', '处处闻啼鸟'),
         ('春晓', '夜来风雨声', '花落知多少'), ('咏鹅', '白毛浮绿水', '红掌拨清波'), ('悯农', '锄禾日当午', '汗滴禾下土'),
         ('悯农', '谁知盘中餐', '粒粒皆辛苦'), ('登鹳雀楼', '白日依山尽', '黄河入海流'), ('登鹳雀楼', '欲穷千里目', '更上一层楼'),
         ('画', '远看山有色', '近听水无声'), ('寻隐者不遇', '松下问童子', '言师采药去'), ('江雪', '千山鸟飞绝', '万径人踪灭'),
         ('相思', '红豆生南国', '春来发几枝'), ('夜宿山寺', '危楼高百尺', '手可摘星辰')]


def c_poem_all():
    out = []
    for title, a, b in POEMS:
        vals, ai = mc(b, [p[2] for p in POEMS], 3)
        out.append(choice(f'古诗《{title}》里，{a}，下一句是什么呢？', f'{pic("📜", "sm")}<div class="word sm">《{title}》</div><div class="word">{a}，</div>',
                          vals, ai, fmt=lambda v: opt(v, c='line'), after=f'{a}，{b}。', text='下一句是什么？'))
    return out


RIDDLES = [('🐰', '小兔子', '耳朵长长，尾巴短短，红红的眼睛，最爱吃萝卜。'), ('🐘', '大象', '鼻子长长像钩子，耳朵大大像扇子，四条腿儿像柱子。'),
           ('🐸', '青蛙', '小时候有尾巴没有腿，长大了有腿没尾巴，呱呱呱，爱唱歌。'), ('🐓', '大公鸡', '头戴红帽子，身穿花袍子，每天早上喔喔叫，叫大家起床。'),
           ('🐱', '小猫', '胡子翘翘，喵喵地叫，走路没有声音，最爱捉老鼠。'), ('🐝', '小蜜蜂', '嗡嗡嗡，飞到花丛中，采来花粉酿成蜜。'),
           ('🐢', '乌龟', '背着硬硬的壳，走路慢吞吞，遇到危险，就把头缩进去。'), ('🐌', '蜗牛', '背着小房子，走路慢悠悠，身后留下一条亮亮的线。'),
           ('🦒', '长颈鹿', '脖子长长，个子高高，身上穿着花格子衣服，爱吃树上的叶子。'), ('🐧', '企鹅', '穿着黑色的礼服，走路摇摇摆摆，住在冰天雪地里。'),
           ('🦆', '小鸭子', '嘴巴扁扁，走路摇摇摆摆，在水里游得快，嘎嘎嘎地叫。'), ('🐼', '大熊猫', '像熊又不是熊，戴着一副黑眼镜，最爱吃竹子。'),
           ('☀️', '太阳', '一个大火球，天天挂在天上，照得大地亮堂堂、暖洋洋。'), ('🌙', '月亮', '有时候像小船，有时候像圆盘，晚上出来，白天不见。'),
           ('⭐', '星星', '天上一闪一闪亮晶晶，数也数不清，晚上才出来。'), ('🌧️', '雨', '千条线，万条线，落到水里看不见。'),
           ('☂️', '雨伞', '一朵花，手中拿，晴天不开，下雨才开花。'), ('🍉', '西瓜', '身穿绿衣裳，肚子里红通通，还有好多黑色的小娃娃。'),
           ('👁️', '眼睛', '上边毛，下边毛，中间一颗黑葡萄。'), ('⏰', '闹钟', '滴答滴答走不停，早上叮铃铃，叫你快起床。')]


def c_riddle_all():
    out = []
    for i, r in enumerate(RIDDLES):
        same = RIDDLES[:12] if i < 12 else RIDDLES[12:]
        vals, ai = mc(r, same, 4)
        out.append(choice(f'猜一猜：{r[2]}这是什么呢？', pic('❓'), vals, ai, fmt=lambda v: opt(v[0], l=v[1]), after=f'是{r[1]}！', text=r[2]))
    return out


CHINESE = {'name': '汉字村', 'sub': '语文', 'icon': '🏮', 'color': '#f5a623',
           'intro': '汉字村到啦！选一个关卡，我们来认字、读诗、猜谜语！', 'levels': [
               {'name': '听音找字', 'intro': '竖起小耳朵，听一听，把汉字找出来。', 'qs': c_listen_all()},
               {'name': '看图认词', 'intro': '看看图片，自己读一读，哪个词语是它的名字？', 'qs': c_phrase_all()},
               {'name': '汉字连连看', 'intro': '汉字和图片是好朋友，帮它们连一连。', 'qs': uniq(15, c_pairs)},
               {'name': '反义词', 'intro': '大和小是相反的。我们来找一找意思相反的字。', 'qs': c_opposite_all()},
               {'name': '量词', 'intro': '一头牛，一只鸟。数东西的时候，要用对的字哦。', 'qs': c_measure_all()},
               {'name': '排句子', 'intro': '词语宝宝站错队了，帮它们排成一句话吧！', 'qs': c_sentence_all()},
               {'name': '古诗接龙', 'intro': '我说上一句，你来找下一句。我们一起读古诗！', 'qs': c_poem_all()},
               {'name': '猜谜语', 'intro': '猜谜语的时间到啦！仔细听，动脑筋想一想。', 'qs': c_riddle_all()},
           ]}

# ================================================================ 科学
# (动物图, 名字, 食物图, 食物名, 三个干扰项)
FOODS = [('🐼', '大熊猫', '🎋', '竹子', ['🐟', '🍖', '🧀']), ('🐰', '小兔子', '🥕', '胡萝卜', ['🐟', '🍖', '🐛']),
         ('🐵', '小猴子', '🍌', '香蕉', ['🌱', '🐟', '🎋']), ('🐱', '小猫', '🐟', '小鱼', ['🥕', '🌱', '🎋']),
         ('🐶', '小狗', '🍖', '肉骨头', ['🌱', '🎋', '🌸']), ('🐝', '小蜜蜂', '🌸', '花蜜', ['🍖', '🐟', '🧀']),
         ('🐮', '奶牛', '🌱', '青草', ['🍖', '🐟', '🐛']), ('🐿️', '小松鼠', '🌰', '松果', ['🐟', '🍖', '🎋']),
         ('🐭', '小老鼠', '🧀', '奶酪', ['🎋', '🌸', '🐟']), ('🐔', '小鸡', '🐛', '小虫子', ['🍖', '🐟', '🍌']),
         ('🐸', '青蛙', '🐛', '小虫子', ['🥕', '🍌', '🌰']), ('🐑', '小羊', '🌱', '青草', ['🍖', '🐟', '🐛']),
         ('🐻', '小熊', '🍯', '蜂蜜', ['🎋', '🌱', '🐛']), ('🐧', '企鹅', '🐟', '小鱼', ['🥕', '🍌', '🌰']),
         ('🦁', '狮子', '🍖', '肉', ['🥕', '🌱', '🍌'])]
FOOD_NAMES = {'🎋': '竹子', '🥕': '胡萝卜', '🍌': '香蕉', '🐟': '小鱼', '🍖': '肉', '🌸': '花蜜', '🌱': '青草', '🌰': '松果', '🧀': '奶酪',
              '🐛': '小虫子', '🍯': '蜂蜜'}


def s_food_all():
    out = []
    for e, name, fe, fname, ds in FOODS:
        vals, ai = mc(fe, ds, 4)
        out.append(choice(f'{name}最爱吃什么呢？', pic(e), vals, ai, fmt=lambda v: opt(v, l=FOOD_NAMES[v]), after=f'{name}最爱吃{fname}。'))
    return out


HOMES = [('🌊', '大海'), ('🌳', '森林'), ('🏜️', '沙漠'), ('❄️', '冰雪世界')]
ANIMAL_HOME = [('🐳', '鲸鱼', 0), ('🐬', '海豚', 0), ('🐙', '章鱼', 0), ('🦈', '鲨鱼', 0), ('🐢', '海龟', 0), ('🐵', '猴子', 1),
               ('🦉', '猫头鹰', 1), ('🐿️', '松鼠', 1), ('🦌', '小鹿', 1), ('🐯', '老虎', 1), ('🐪', '骆驼', 2), ('🦂', '蝎子', 2),
               ('🦎', '蜥蜴', 2), ('🐧', '企鹅', 3), ('⛄', '雪人', 3)]


def s_home_all():
    return [choice(f'{name}的家在哪里呢？', pic(e), HOMES, h, fmt=lambda v: opt(v[0], l=v[1]), after=f'{name}住在{HOMES[h][1]}。')
            for e, name, h in ANIMAL_HOME]


FLOATERS = [('🔑', '钥匙', False, '钥匙是金属做的，比水重，所以沉下去了。'), ('⚓', '船锚', False, '船锚又大又重，所以沉下去了。'),
            ('🔩', '螺丝钉', False, '螺丝钉是铁做的，所以沉下去了。'), ('🥄', '铁勺子', False, '铁勺子比水重，所以沉下去了。'),
            ('🔨', '锤子', False, '锤子的头是铁做的，很重，所以沉下去了。'), ('🧱', '砖头', False, '砖头很重，所以沉下去了。'),
            ('🔒', '铁锁', False, '铁锁很重，所以沉下去了。'), ('⚽', '皮球', True, '皮球里面装满了空气，所以浮起来了。'),
            ('🍎', '苹果', True, '苹果里面藏着很多小小的空气，所以能浮在水面上。'), ('🦆', '小鸭子', True, '小鸭子的羽毛不怕水，所以能浮在水面上。'),
            ('🍃', '树叶', True, '树叶很轻很轻，所以能浮在水面上。'), ('🎈', '气球', True, '气球里面都是空气，所以浮起来了。'),
            ('⛵', '小船', True, '小船的肚子是空的，所以能浮在水面上。')]


def s_float_all():
    return [choice(f'把{name}放进水里，它会浮起来，还是沉下去呢？',
                   f'<div class="tank"><div class="water"></div><div class="obj {"float" if fl else "sink"}">{e}</div></div>',
                   [('⬆️', '浮起来'), ('⬇️', '沉下去')], 0 if fl else 1, fmt=lambda v: opt(v[0], l=v[1]), after=why)
            for e, name, fl, why in FLOATERS]


def s_body_all():
    senses = [('👁️', '眼睛'), ('👂', '耳朵'), ('👃', '鼻子'), ('👅', '舌头'), ('✋', '小手')]
    tools = [('☂️', '雨伞'), ('👒', '遮阳帽'), ('🧣', '围巾'), ('🔦', '手电筒')]
    f = lambda v: opt(v[0], l=v[1])
    out = []
    for ask, i, why in [('花儿香不香，我们用什么来闻一闻？', 2, '鼻子可以闻到香味和臭味。'), ('小鸟在唱歌，我们用什么来听？', 1, '耳朵可以听到各种各样的声音。'),
                        ('彩虹真漂亮，我们用什么来看？', 0, '眼睛可以看到颜色和形状。'), ('糖果甜不甜，我们用什么来尝一尝？', 3, '舌头可以尝出酸、甜、苦、咸。'),
                        ('小猫的毛软不软，我们用什么来摸一摸？', 4, '小手可以摸出软和硬、冷和热。')]:
        out.append(choice(ask, pic('🤔'), senses, i, fmt=f, after=why))
    for e, ask, i, why in [('🌧️', '下雨了，出门要带什么？', 0, '下雨了要打雨伞，这样就不会淋湿。'), ('☀️', '太阳好晒呀，出门要带什么？', 1, '戴上遮阳帽，就不怕晒了。'),
                           ('❄️', '下雪了，好冷呀，出门要带什么？', 2, '围上围巾，脖子就暖和了。'), ('🌙', '天黑了，看不清路，出门要带什么？', 3, '手电筒会发光，可以照亮小路。')]:
        out.append(choice(ask, pic(e), tools, i, fmt=f, after=why))
    quiz = [('吃饭之前，要先做什么呢？', '🍽️', [('🧼', '洗手'), ('⚽', '踢球'), ('📺', '看电视')], 0, '吃饭前要洗手，把细菌洗掉，才不会生病。'),
            ('吃太多哪一样，牙齿会长蛀牙？', '😬', [('🍬', '糖果'), ('🥕', '胡萝卜'), ('🥛', '牛奶')], 0, '糖吃多了会长蛀牙，吃完要记得刷牙哦。'),
            ('想要长得高高的，可以多喝什么？', '📏', [('🥛', '牛奶'), ('🍭', '糖水'), ('🍦', '冰淇淋')], 0, '牛奶里有很多营养，能帮助我们长高。'),
            ('眼睛看累了，应该怎么办？', '👁️', [('🌳', '看看远处'), ('📱', '玩手机'), ('📺', '看电视')], 0, '眼睛累了，就看看远处的绿树，让眼睛休息一下。'),
            ('晚上睡觉之前，要做什么？', '🛏️', [('🦷', '刷牙'), ('🍬', '吃糖'), ('🏃', '跑步')], 0, '睡觉前要刷牙，牙齿才会干干净净。')]
    for ask, e, os_, i, why in quiz:
        os_ = [(('✨', l) if b == '🦷' else (b, l)) for b, l in os_]
        vals = list(os_)
        ans = vals[i]
        rng.shuffle(vals)
        out.append(choice(ask, pic(e), vals, vals.index(ans), fmt=f, after=why))
    return out


GROW = [('小鸡是怎么长大的？按顺序排一排。', [('🥚', '鸡蛋'), ('🐣', '破壳'), ('🐥', '小鸡'), ('🐔', '大鸡')], '小鸡从鸡蛋里钻出来，慢慢长成大鸡。'),
        ('一棵大树是怎么长出来的？按顺序排一排。', [('🌰', '种子'), ('🌱', '发芽'), ('🌿', '小苗'), ('🌳', '大树')], '种子先发芽，长成小苗，最后变成大树。'),
        ('蝴蝶是怎么变出来的？按顺序排一排。', [('🥚', '卵'), ('🐛', '毛毛虫'), ('🦋', '蝴蝶')], '小小的卵变成毛毛虫，毛毛虫最后变成美丽的蝴蝶。'),
        ('人是怎么慢慢长大的？按顺序排一排。', [('👶', '宝宝'), ('👦', '小朋友'), ('👨', '大人'), ('👴', '老爷爷')], '我们从小宝宝，慢慢长成小朋友，再变成大人。'),
        ('一天的时间是怎么过的？从早晨开始排一排。', [('🌅', '早晨'), ('☀️', '中午'), ('🌇', '傍晚'), ('🌙', '夜晚')], '早晨，中午，傍晚，夜晚，一天就过去啦。'),
        ('一年有四个季节。从春天开始排一排。', [('🌸', '春天'), ('☀️', '夏天'), ('🍂', '秋天'), ('❄️', '冬天')], '春，夏，秋，冬，一年有四个季节。'),
        ('下雨的故事，是怎么发生的？按顺序排一排。', [('☁️', '乌云来了'), ('🌧️', '下雨'), ('🌈', '出彩虹')], '乌云来了就下雨，雨停了，有时候能看到彩虹。'),
        ('谁最小，谁最大？从小到大排一排。', [('🐜', '蚂蚁'), ('🐱', '小猫'), ('🐘', '大象'), ('🐳', '鲸鱼')], '蚂蚁最小，鲸鱼最大。鲸鱼是世界上最大的动物。'),
        ('谁跑得慢，谁跑得快？从慢到快排一排。', [('🐌', '蜗牛'), ('🐢', '乌龟'), ('🚗', '汽车'), ('✈️', '飞机')], '蜗牛最慢，飞机最快。'),
        ('小花是怎么开出来的？按顺序排一排。', [('🌱', '发芽'), ('🌿', '长叶子'), ('🌷', '开花')], '先发芽，再长叶子，最后开出漂亮的花。'),
        ('小朋友的一天。按顺序排一排。', [('⏰', '起床'), ('🍞', '吃早饭'), ('🎒', '去上学'), ('🛏️', '睡觉')], '起床，吃早饭，去上学，晚上睡觉。'),
        ('月亮是怎么变圆的？从弯弯的月亮开始排一排。', [('🌒', '月牙'), ('🌓', '半个月亮'), ('🌕', '圆月亮')], '月亮先是弯弯的月牙，然后一天一天变圆。')]


def s_grow_all():
    return [order(ask, pic('🔎', 'sm'), [opt(b, l=l) for b, l in seq], after=why) for ask, seq, why in GROW]


MAGNET = [('📎', '回形针', True, '铁'), ('🔩', '螺丝钉', True, '铁'), ('✂️', '剪刀', True, '铁'), ('🔨', '铁锤', True, '铁'),
          ('⛓️', '铁链', True, '铁'), ('📖', '书', False, '纸'), ('🍎', '苹果', False, None), ('⚽', '皮球', False, '橡胶'),
          ('✏️', '铅笔', False, '木头'), ('🍃', '树叶', False, None), ('🎈', '气球', False, '橡胶'), ('🧱', '砖头', False, '泥土'),
          ('👕', '衣服', False, '布'), ('🥛', '玻璃杯', False, '玻璃')]


def s_magnet_all():
    out = []
    for e, name, yes, mat in MAGNET:
        why = f'{name}是{mat}做的，磁铁能吸住铁。' if yes else (f'{name}是{mat}做的，磁铁吸不住{mat}。' if mat else f'磁铁吸不住{name}，它只喜欢铁做的东西。')
        out.append(choice(f'磁铁能把{name}吸起来吗？', f'<div class="row"><span class="pic">🧲</span><span class="op">?</span><span class="pic">{e}</span></div>',
                          [('⭕', '能吸住'), ('❌', '吸不住')], 0 if yes else 1, fmt=lambda v: opt(v[0], l=v[1]), after=why))
    return out


CATS = [('哪一个是有生命的？', '{}是有生命的，它会长大。', [('🌳', '大树'), ('🐶', '小狗'), ('🌸', '小花'), ('🐟', '小鱼'), ('🐛', '毛毛虫')],
         [('🚗', '汽车'), ('⚽', '皮球'), ('📖', '书'), ('🔑', '钥匙'), ('🏠', '房子'), ('⏰', '闹钟')]),
        ('哪一个会飞？', '{}会飞。', [('🐦', '小鸟'), ('🦋', '蝴蝶'), ('🐝', '蜜蜂'), ('✈️', '飞机'), ('🦅', '老鹰')],
         [('🐟', '鱼'), ('🐶', '小狗'), ('🐘', '大象'), ('🐢', '乌龟'), ('🐷', '小猪')]),
        ('哪一个是水果？', '{}是水果。', [('🍎', '苹果'), ('🍌', '香蕉'), ('🍇', '葡萄'), ('🍓', '草莓'), ('🍑', '桃子')],
         [('🥕', '胡萝卜'), ('🍞', '面包'), ('🥚', '鸡蛋'), ('🌽', '玉米'), ('🍄', '蘑菇')]),
        ('哪一个是蔬菜？', '{}是蔬菜。', [('🥕', '胡萝卜'), ('🌽', '玉米'), ('🍆', '茄子'), ('🥒', '黄瓜'), ('🥦', '西兰花')],
         [('🍎', '苹果'), ('🍌', '香蕉'), ('🍰', '蛋糕'), ('🍞', '面包'), ('🍓', '草莓')]),
        ('哪一个是昆虫？', '{}是昆虫，昆虫有六条腿。', [('🐝', '蜜蜂'), ('🦋', '蝴蝶'), ('🐜', '蚂蚁'), ('🐞', '瓢虫')],
         [('🐟', '鱼'), ('🐦', '小鸟'), ('🐸', '青蛙'), ('🐢', '乌龟'), ('🐶', '小狗')]),
        ('哪一个生活在水里？', '{}生活在水里。', [('🐟', '小鱼'), ('🐬', '海豚'), ('🐙', '章鱼'), ('🐳', '鲸鱼'), ('🦈', '鲨鱼')],
         [('🐱', '小猫'), ('🐦', '小鸟'), ('🐵', '猴子'), ('🐘', '大象'), ('🐑', '小羊')]),
        ('哪一个是交通工具？', '{}是交通工具，可以带我们去远方。', [('🚗', '汽车'), ('🚌', '公共汽车'), ('🚂', '火车'), ('✈️', '飞机'), ('⛵', '小船')],
         [('🏠', '房子'), ('🌳', '大树'), ('📖', '书'), ('⚽', '皮球'), ('🐶', '小狗')]),
        ('哪一个自己会发光？', '{}自己会发光。', [('☀️', '太阳'), ('🔦', '手电筒'), ('💡', '电灯'), ('🔥', '火')],
         [('📖', '书'), ('⚽', '皮球'), ('🔑', '钥匙'), ('🧱', '砖头'), ('🌳', '大树')])]


def s_cat_all():
    out = []
    for ask, why, yes, no in CATS:
        for good in rng.sample(yes, 3):
            vals = rng.sample(no, 3) + [good]
            rng.shuffle(vals)
            out.append(choice(ask, pic('🔎'), vals, vals.index(good), fmt=lambda v: opt(v[0], l=v[1]), after=why.format(good[1])))
    return out


QUIZ = [('太阳每天早上，从哪一边升起来？', '🌅', [('东边',), ('西边',), ('南边',)], '太阳每天从东边升起来，从西边落下去。'),
        ('彩虹一共有几种颜色呢？', '🌈', [('7种',), ('3种',), ('5种',)], '彩虹有七种颜色：红、橙、黄、绿、青、蓝、紫。'),
        ('我们住在哪一个星球上？', '🚀', [('🌍', '地球'), ('🌙', '月亮'), ('☀️', '太阳')], '我们住在地球上，地球是我们的家。'),
        ('冰块融化以后，会变成什么？', '❄️', [('💧', '水'), ('🔥', '火'), ('🧱', '石头')], '冰是水冻成的，融化以后又变回水。'),
        ('小树苗想要长大，最需要什么？', '🌱', [('☀️', '阳光和水'), ('🍬', '糖果'), ('🎈', '气球')], '植物长大需要阳光、水，还有空气。'),
        ('哪一个季节会下雪？', '⛄', [('❄️', '冬天'), ('🌸', '春天'), ('☀️', '夏天'), ('🍂', '秋天')], '冬天很冷，有些地方会下雪。'),
        ('下面哪个小动物，是从蛋里孵出来的？', '🥚', [('🐥', '小鸡'), ('🐶', '小狗'), ('🐱', '小猫'), ('🐰', '小兔子')], '小鸡是从鸡蛋里孵出来的。小狗、小猫和小兔子，是妈妈直接生下来的。'),
        ('月亮自己会发光吗？', '🌙', [('⭕', '会'), ('❌', '不会')], '月亮自己不会发光。它像一面镜子，把太阳的光照到我们这里。', 1),
        ('一年有几个季节？', '📅', [('4个',), ('2个',), ('12个',)], '一年有春、夏、秋、冬，四个季节。'),
        ('一个星期有几天？', '📅', [('7天',), ('5天',), ('10天',)], '一个星期有七天，从星期一到星期日。'),
        ('蝴蝶小的时候，是什么样子的？', '🦋', [('🐛', '毛毛虫'), ('🐜', '蚂蚁'), ('🐝', '蜜蜂')], '蝴蝶小时候是毛毛虫，长大以后才变成蝴蝶。'),
        ('青蛙小的时候，叫什么名字？', '🐸', [('小蝌蚪',), ('小金鱼',), ('小虫子',)], '青蛙小时候叫小蝌蚪，在水里游来游去。'),
        ('打雷下雨的时候，我们是先看到闪电，还是先听到雷声？', '⛈️', [('⚡', '先看到闪电'), ('🔊', '先听到雷声')], '光跑得比声音快，所以我们先看到闪电，再听到雷声。'),
        ('小蜜蜂采了花蜜，会做出什么？', '🐝', [('🍯', '蜂蜜'), ('🥛', '牛奶'), ('🧀', '奶酪')], '蜜蜂把花蜜带回家，酿成甜甜的蜂蜜。'),
        ('小鱼在水里，用什么呼吸？', '🐟', [('鳃',), ('鼻子',), ('尾巴',)], '小鱼用鳃呼吸，鳃长在它头的两边。'),
        ('地球是什么形状的？', '🌍', [('⚽', '圆圆的球'), ('📦', '方方的盒子'), ('🍪', '扁扁的饼')], '地球是一个圆圆的大球。'),
        ('什么时候，能看到自己的影子？', '👤', [('☀️', '有光的时候'), ('🌑', '黑漆漆的时候')], '有光照着我们的时候，身后就会出现影子。'),
        ('小鸟为什么能飞起来？', '🐦', [('有翅膀',), ('有尾巴',), ('有嘴巴',)], '小鸟有一对翅膀，扇动翅膀就能飞起来。'),
        ('水烧开以后，摸起来是什么感觉？千万不能真的去摸哦！', '♨️', [('🔥', '很烫'), ('❄️', '很冰')], '烧开的水非常烫，小朋友一定要离远一点。'),
        ('晚上为什么会天黑？', '🌃', [('太阳照不到我们了',), ('太阳睡觉了',), ('太阳被吃掉了',)], '地球会转动。我们这一边转到背着太阳的时候，就是晚上。')]


def s_quiz_all():
    out = []
    for row in QUIZ:
        ask, e, os_, why = row[:4]
        ai = row[4] if len(row) > 4 else 0
        vals = list(os_)
        ans = vals[ai]
        if len(vals) > 2:
            rng.shuffle(vals)
        f = (lambda v: opt(v[0], l=v[1])) if len(os_[0]) == 2 else (lambda v: opt(v[0], c='line' if len(v[0]) > 4 else 'txt'))
        out.append(choice(ask, pic(e), vals, vals.index(ans), fmt=f, after=why))
    return out


SCIENCE = {'name': '实验室', 'sub': '科学', 'icon': '🔬', 'color': '#4cc38a',
           'intro': '探索实验室到啦！选一个关卡，我们一起去发现大自然的秘密！', 'levels': [
               {'name': '动物吃什么', 'intro': '小动物们肚子饿了，它们最爱吃什么呢？', 'qs': s_food_all()},
               {'name': '动物的家', 'intro': '小动物们要回家了，它们的家在哪里呢？', 'qs': s_home_all()},
               {'name': '沉与浮', 'intro': '我们来做一个小实验：把东西放进水里，看看会怎么样。', 'qs': s_float_all()},
               {'name': '身体与生活', 'intro': '我们的身体有好多本领，一起来认识一下吧！', 'qs': s_body_all()},
               {'name': '成长的顺序', 'intro': '万物都在慢慢长大。先是什么，后是什么呢？', 'qs': s_grow_all()},
               {'name': '神奇的磁铁', 'intro': '磁铁有魔法，能把一些东西吸起来。它能吸住什么呢？', 'qs': s_magnet_all()},
               {'name': '分类小能手', 'intro': '仔细看一看，把对的那一个找出来。', 'qs': s_cat_all()},
               {'name': '科学小问答', 'intro': '科学小问答开始啦！这些问题，你知道答案吗？', 'qs': s_quiz_all()},
           ]}

# ================================================================ 汇总与校验
GAMES = {'math': MATH, 'english': ENGLISH, 'chinese': CHINESE, 'science': SCIENCE}
LINES = {
    'hello': [zh('你好呀！我是小狐狸豆豆，欢迎来到学习岛！你想先去哪座小岛玩呢？')],
    'map': [zh('你想去哪座小岛玩呢？')],
    'praise': [zh(t) for t in ['太棒了！', '答对啦！', '你真聪明！', '好厉害呀！', '真不错！', '完全正确！', '哇，你怎么这么棒！', '对啦对啦！']],
    'retry': [zh(t) for t in ['没关系，再想一想。', '再试一次吧。', '差一点点，再看看。', '不着急，慢慢想。', '嗯，好像不太对哦。']],
    'end1': [zh('闯关成功！你拿到了一颗星星。多练习几次，会越来越棒的！')],
    'end2': [zh('真不错！你拿到了两颗星星。再玩一次，说不定就能拿到三颗啦！')],
    'end3': [zh('哇，三颗星星全都拿到啦！你太厉害了！')],
}


def validate():
    n = 0
    for gid, g in GAMES.items():
        g['intro'] = [zh(g['intro'])]
        for lv in g['levels']:
            lv['intro'] = [zh(lv['intro'])]
            assert len(lv['qs']) >= 6, (gid, lv['name'], len(lv['qs']))
            for q in lv['qs']:
                n += 1
                if q['t'] == 'c':
                    bs = [o['b'] + '|' + o.get('l', '') for o in q['opts']]
                    assert len(set(bs)) == len(bs) and 0 <= q['ans'] < len(bs), q
                elif q['t'] == 'o':
                    assert sorted(t['b'] for t in q['tiles']) == sorted(q['ans']), q
                else:
                    assert sorted(q['match']) == list(range(len(q['left']))), q
            print(f'  {g["name"]} {lv["name"]}: {len(lv["qs"])} 题')
    return n


# ================================================================ 语音合成
async def synth_all():
    import edge_tts
    AUDIO.mkdir(exist_ok=True)
    todo = [(cid, v) for cid, v in clips.items() if not (AUDIO / f'{cid}.mp3').exists()]
    print(f'语音：共 {len(clips)} 句，需要新合成 {len(todo)} 句')
    sem = asyncio.Semaphore(6)
    failed = []
    done = 0

    async def one(cid, voice, rate, text):
        nonlocal done
        out = AUDIO / f'{cid}.mp3'
        tmp = AUDIO / f'{cid}.part'
        async with sem:
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(text, voice, rate=rate).save(str(tmp))
                    if tmp.stat().st_size > 500:
                        tmp.rename(out)
                        break
                except Exception as e:      # 网络抖动：等一下重试
                    err = e
                await asyncio.sleep(1.5 * (attempt + 1))
            else:
                failed.append((cid, text))
            done += 1
            if done % 100 == 0:
                print(f'  {done}/{len(todo)}', flush=True)

    await asyncio.gather(*(one(cid, *v) for cid, v in todo))
    for p in AUDIO.glob('*.part'):
        p.unlink()
    stale = [p for p in AUDIO.glob('*.mp3') if p.stem not in clips]
    for p in stale:
        p.unlink()
    print(f'语音完成：失败 {len(failed)} 句，清理不再使用的 {len(stale)} 个文件')
    for cid, text in failed[:20]:
        print('  失败：', cid, text)
    return len(failed)


def main():
    total = validate()
    bank = {'games': GAMES, 'lines': LINES}
    (ROOT / 'js' / 'bank.js').write_text('/* 由 tools/build.py 生成，请不要手改 */\nconst BANK = '
                                         + json.dumps(bank, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    print(f'题库：{total} 道题，{sum(len(g["levels"]) for g in GAMES.values())} 关，{len(clips)} 句语音')
    if '--no-audio' not in sys.argv:
        sys.exit(1 if asyncio.run(synth_all()) else 0)


if __name__ == '__main__':
    main()
