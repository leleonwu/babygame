#!/usr/bin/env python3
"""可选离线语音升级脚本：
为 js/v3-data.js 中新增的古诗、绘本、象形、Phonics 固定文本批量预合成 edge-tts mp3，
存放在 audio/ 下（沿用 tools/build.py 的 MD5 命名与 XiaoyiNeural / AnaNeural 声音）。
若未运行本脚本，浏览器端也会自动使用 Web Speech API 朗读，不会静音。

用法（在装有 edge-tts 的 Python 环境中）：
    pip install edge-tts
    python tools/sync_v3_audio.py
"""
import asyncio
import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / 'audio'
V3_DATA = ROOT / 'js' / 'v3-data.js'
ZH_VOICE, ZH_RATE = 'zh-CN-XiaoyiNeural', '-8%'
EN_VOICE, EN_RATE = 'en-US-AnaNeural', '-15%'


def clip_id(voice, rate, text):
    return hashlib.md5(f'{voice}|{rate}|{text}'.encode()).hexdigest()[:10]


def collect_clips():
    src = V3_DATA.read_text(encoding='utf-8')
    items = {}
    for m in re.finditer(r"tts:\s*'([^']+)'", src):
        t = m.group(1)
        items[clip_id(ZH_VOICE, ZH_RATE, t)] = (ZH_VOICE, ZH_RATE, t)
    for m in re.finditer(r"funNote:\s*'([^']+)'", src):
        t = m.group(1)
        items[clip_id(ZH_VOICE, ZH_RATE, t)] = (ZH_VOICE, ZH_RATE, t)
    for m in re.finditer(r"sound:\s*'([^']+)'", src):
        t = m.group(1)
        items[clip_id(EN_VOICE, EN_RATE, t)] = (EN_VOICE, EN_RATE, t)
    return items


async def main():
    import edge_tts
    AUDIO.mkdir(exist_ok=True)
    clips = collect_clips()
    todo = [(cid, v) for cid, v in clips.items() if not (AUDIO / f'{cid}.mp3').exists()]
    print(f'发现 v3 固定语句 {len(clips)} 条，待合成 {len(todo)} 条')
    sem = asyncio.Semaphore(5)

    async def one(cid, voice, rate, text):
        out = AUDIO / f'{cid}.mp3'
        async with sem:
            await edge_tts.Communicate(text, voice, rate=rate).save(str(out))

    await asyncio.gather(*(one(cid, *v) for cid, v in todo))
    print('完成！')


if __name__ == '__main__':
    asyncio.run(main())
