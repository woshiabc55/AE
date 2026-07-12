"""QQ音乐平台实现(仅元数据搜索)。

- 搜索:调用 QQ 音乐公开搜索接口 (c.y.qq.com)
- 音频下载:不支持(商业曲库受版权保护)

如需下载,请使用 QQ 音乐官方客户端。
"""
from __future__ import annotations

from typing import Optional

import httpx

from .base import Platform, Track


_QQ_SEARCH = "https://c.y.qq.com/soso/fcgi-bin/client_search_cp"

_DEFAULT_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Referer": "https://y.qq.com/",
}


class QQMusicPlatform(Platform):
    name = "qqmusic"
    label = "QQ音乐"
    audio_download = False
    note = "仅元数据搜索;音频下载请使用官方客户端以尊重版权"

    async def search(self, keyword: str, limit: int = 20) -> list[Track]:
        params = {
            "w": keyword,
            "format": "json",
            "p": 1,
            "n": min(limit, 30),
            "cr": 1,
            "g_tk": 5381,
        }
        async with httpx.AsyncClient(headers=_DEFAULT_HEADERS, timeout=15.0) as client:
            try:
                resp = await client.get(_QQ_SEARCH, params=params)
                resp.raise_for_status()
                # 接口有时返回 jsonp 包裹,callback 包裹的 json
                text = resp.text.strip()
                if text.startswith("callback"):
                    text = text[text.index("(") + 1 : text.rindex(")")]
                data = resp.json() if text.startswith("{") else {}
                if not data:
                    import json as _json
                    data = _json.loads(text)
            except Exception as e:
                print(f"[qqmusic] search error: {e}")
                return []

        if data.get("code"):
            print(f"[qqmusic] search code={data.get('code')}")
            return []

        songs = (data.get("data", {}) or {}).get("song", {}).get("list", []) or []
        tracks: list[Track] = []
        for s in songs[:limit]:
            singers = "/".join(si.get("name", "") for si in s.get("singer", []) or [])
            album = (s.get("album", {}) or {}).get("name")
            mid = s.get("songmid")
            cover_url = None
            if mid:
                cover_url = f"https://y.gtimg.cn/music/photo_new/T002R300x300M000{(s.get('album', {}) or {}).get('mid', '')}.jpg"
            tracks.append(
                Track(
                    id=str(s.get("songid") or mid),
                    platform=self.name,
                    title=s.get("songname", ""),
                    artist=singers or "未知",
                    album=album,
                    duration=s.get("interval"),
                    cover_url=cover_url,
                    source_url=f"https://y.qq.com/n/ryqq/songDetail/{mid}" if mid else None,
                    extra={"songmid": mid, "songid": s.get("songid")},
                )
            )
        return tracks

    async def get_track(self, track_id: str) -> Optional[Track]:
        return None
