"""平台抽象基类与轨道数据模型。"""
from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field, asdict
from typing import Any, Optional


@dataclass
class Track:
    """统一的轨道数据模型,跨平台通用。"""

    id: str  # 平台内的唯一 ID
    platform: str  # bilibili / netease / qqmusic ...
    title: str
    artist: str
    album: Optional[str] = None
    duration: Optional[int] = None  # 秒
    cover_url: Optional[str] = None
    source_url: Optional[str] = None  # 可播放/可下载的来源 URL
    extra: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict:
        d = asdict(self)
        return d


class Platform(ABC):
    """各平台需继承此类并实现抽象方法。"""

    name: str = ""
    label: str = ""  # 中文展示名
    audio_download: bool = False  # 是否支持音频下载
    note: str = ""  # 给用户的说明(版权/限制)

    @abstractmethod
    async def search(self, keyword: str, limit: int = 20) -> list[Track]:
        """按关键词搜索,返回轨道列表。"""

    @abstractmethod
    async def get_track(self, track_id: str) -> Optional[Track]:
        """根据平台 track_id 获取单条轨道详情。"""

    async def resolve_download_url(self, track: Track) -> Optional[str]:
        """返回可直接下载的 URL。默认返回 track.source_url。"""
        return track.source_url
