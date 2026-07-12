"""网易云音乐平台实现(仅元数据搜索)。

- 搜索:调用网易云公开搜索接口
- 音频下载:不支持(商业曲库受版权保护)

如果你需要下载自己已购买/合法拥有的内容,请使用网易云官方客户端。
"""
from __future__ import annotations

from typing import Optional

import httpx

from .base import Platform, Track


_NETEASE_SEARCH = "https://music.163.com/api/search/get"

_DEFAULT_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Referer": "https://music.163.com",
}


class NetEasePlatform(Platform):
    name = "netease"
    label = "网易云音乐"
    audio_download = False
    note = "仅元数据搜索;音频下载请使用官方客户端以尊重版权"

    async def search(self, keyword: str, limit: int = 20) -> list[Track]:
        params = {"s": keyword, "type": 1, "limit": min(limit, 30), "offset": 0}
        async with httpx.AsyncClient(headers=_DEFAULT_HEADERS, timeout=15.0) as client:
            try:
                # 该接口需要 POST,且参数为表单
                resp = await client.post(
                    _NETEASE_SEARCH,
                    data=params,
                    headers={**_DEFAULT_HEADERS, "Content-Type": "application/x-www-form-urlencoded"},
                )
                resp.raise_for_status()
                data = resp.json()
            except Exception as e:
                print(f"[netease] search error: {e}")
                return []

        if data.get("code") != 200:
            print(f"[netease] search code={data.get('code')}")
            return []

        songs = data.get("result", {}).get("songs", []) or []
        tracks: list[Track] = []
        for s in songs[:limit]:
            artists = "/".join(a.get("name", "") for a in s.get("artists", []) or [])
            album = (s.get("album", {}) or {}).get("name")
            cover_url = (s.get("album", {}) or {}).get("picUrl")
            tracks.append(
                Track(
                    id=str(s.get("id")),
                    platform=self.name,
                    title=s.get("name", ""),
                    artist=artists or "未知",
                    album=album,
                    duration=s.get("duration", 0) and s.get("duration") // 1000,
                    cover_url=cover_url,
                    source_url=f"https://music.163.com/#/song?id={s.get('id')}",
                    extra={"song_id": s.get("id"), "album_id": (s.get("album", {}) or {}).get("id")},
                )
            )
        return tracks

    async def get_track(self, track_id: str) -> Optional[Track]:
        # 简化:直接用搜索接口搜 id 不现实,这里返回 None,由调用方使用 search 结果
        return None
