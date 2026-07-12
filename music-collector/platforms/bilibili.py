"""B站平台实现。

- 搜索:调用 B站公开搜索接口 (search_type=video)
- 详情:调用 video/view 接口
- 下载:通过 yt-dlp 提取视频音轨为 mp3

注:仅处理公开可访问的视频。涉及付费/会员/区域限制的内容不在支持范围。
"""
from __future__ import annotations

import re
from typing import Optional
from urllib.parse import quote

import httpx

from .base import Platform, Track
from config import config


_BILI_SEARCH = "https://api.bilibili.com/x/web-interface/search/type"
_BILI_VIEW = "https://api.bilibili.com/x/web-interface/view"
_BILI_VIDEO_URL = "https://www.bilibili.com/video/{bvid}"

_DEFAULT_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Referer": "https://www.bilibili.com",
}

_BVID_RE = re.compile(r"BV[1-9A-HJ-NP-Za-km-z]{10}")


class BilibiliPlatform(Platform):
    name = "bilibili"
    label = "B站"
    audio_download = True
    note = "通过 yt-dlp 提取公开视频音轨,仅供个人/archival 使用"

    def _headers(self) -> dict:
        h = dict(_DEFAULT_HEADERS)
        if config.bili_cookie:
            h["Cookie"] = config.bili_cookie
        return h

    async def search(self, keyword: str, limit: int = 20) -> list[Track]:
        params = {
            "search_type": "video",
            "keyword": keyword,
            "page": 1,
            "page_size": min(limit, 40),
        }
        async with httpx.AsyncClient(headers=self._headers(), timeout=15.0) as client:
            try:
                resp = await client.get(_BILI_SEARCH, params=params)
                resp.raise_for_status()
                data = resp.json()
            except Exception as e:
                # 网络错误或被风控时返回空,避免整站 500
                print(f"[bilibili] search error: {e}")
                return []

        if data.get("code") != 0:
            print(f"[bilibili] search api code={data.get('code')} msg={data.get('message')}")
            return []

        results = data.get("data", {}).get("result", []) or []
        tracks: list[Track] = []
        for item in results[:limit]:
            bvid = item.get("bvid")
            if not bvid:
                continue
            # 标题里含 <em class="keyword"> 高亮标签,清理掉
            title = re.sub(r"<[^>]+>", "", item.get("title", "")).strip()
            author = item.get("author", "未知")
            duration_str = item.get("duration", "0:00")
            duration_sec = self._parse_duration(duration_str)
            cover_url = item.get("pic", "")
            if cover_url and cover_url.startswith("//"):
                cover_url = "https:" + cover_url

            tracks.append(
                Track(
                    id=bvid,
                    platform=self.name,
                    title=title or "(无标题)",
                    artist=author,
                    album=None,
                    duration=duration_sec,
                    cover_url=cover_url,
                    source_url=_BILI_VIDEO_URL.format(bvid=bvid),
                    extra={
                        "bvid": bvid,
                        "play": item.get("play", 0),
                        "duration_str": duration_str,
                    },
                )
            )
        return tracks

    async def get_track(self, track_id: str) -> Optional[Track]:
        bvid = self._normalize_bvid(track_id)
        if not bvid:
            return None
        params = {"bvid": bvid}
        async with httpx.AsyncClient(headers=self._headers(), timeout=15.0) as client:
            try:
                resp = await client.get(_BILI_VIEW, params=params)
                resp.raise_for_status()
                data = resp.json()
            except Exception as e:
                print(f"[bilibili] get_track error: {e}")
                return None

        if data.get("code") != 0:
            return None
        v = data.get("data", {})
        owner = v.get("owner", {})
        return Track(
            id=v.get("bvid", bvid),
            platform=self.name,
            title=v.get("title", ""),
            artist=owner.get("name", "未知"),
            album=None,
            duration=v.get("duration"),
            cover_url=v.get("pic"),
            source_url=_BILI_VIDEO_URL.format(bvid=v.get("bvid", bvid)),
            extra={"bvid": v.get("bvid", bvid), "aid": v.get("aid")},
        )

    async def resolve_download_url(self, track: Track) -> Optional[str]:
        # B站下载交给 yt-dlp 处理,直接返回视频页 URL
        return track.source_url or _BILI_VIDEO_URL.format(bvid=track.id)

    @staticmethod
    def _parse_duration(s: str) -> Optional[int]:
        try:
            parts = s.split(":")
            if len(parts) == 2:
                return int(parts[0]) * 60 + int(parts[1])
            if len(parts) == 3:
                return int(parts[0]) * 3600 + int(parts[1]) * 60 + int(parts[2])
        except (ValueError, IndexError):
            return None
        return None

    @staticmethod
    def _normalize_bvid(s: str) -> Optional[str]:
        if not s:
            return None
        if s.upper().startswith("BV"):
            return s
        m = _BVID_RE.search(s)
        return m.group(0) if m else None
