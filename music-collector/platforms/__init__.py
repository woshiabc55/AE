"""平台抽象层与各平台实现。

每个平台继承 `Platform`,实现 `search` / `get_track` / `resolve_download_url`。
通过 `get_platform(name)` 获取实例,`list_platforms()` 枚举可用平台。
"""
from __future__ import annotations

from .base import Platform, Track
from .bilibili import BilibiliPlatform
from .netease import NetEasePlatform
from .qqmusic import QQMusicPlatform

_REGISTRY: dict[str, Platform] = {}


def _register(platform: Platform) -> Platform:
    _REGISTRY[platform.name] = platform
    return platform


bilibili = _register(BilibiliPlatform())
netease = _register(NetEasePlatform())
qqmusic = _register(QQMusicPlatform())


def get_platform(name: str) -> Platform | None:
    return _REGISTRY.get(name)


def list_platforms() -> list[dict]:
    return [
        {
            "name": p.name,
            "label": p.label,
            "audio_download": p.audio_download,
            "note": p.note,
        }
        for p in _REGISTRY.values()
    ]


__all__ = [
    "Platform",
    "Track",
    "get_platform",
    "list_platforms",
]
