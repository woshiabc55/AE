"""应用配置:路径、平台开关、下载选项等。"""
from __future__ import annotations

import os
from pathlib import Path
from dataclasses import dataclass, field


BASE_DIR = Path(__file__).resolve().parent
DOWNLOAD_DIR = BASE_DIR / "downloads"
DB_PATH = BASE_DIR / "library.db"
STATIC_DIR = BASE_DIR / "static"

# 下载音频的统一格式
AUDIO_FORMAT = "mp3"
AUDIO_BITRATE = "192K"

# 平台是否启用音频下载(受版权与 ToS 限制)
# B站:yt-dlp 公开视频音轨提取,通常允许个人/ archival 使用
# 网易云 / QQ 音乐:商业曲库受版权保护,本工具仅提供元数据搜索,不下载音频
PLATFORM_AUDIO_DOWNLOAD = {
    "bilibili": True,
    "netease": False,
    "qqmusic": False,
}


@dataclass
class AppConfig:
    download_dir: Path = field(default_factory=lambda: DOWNLOAD_DIR)
    db_path: Path = field(default_factory=lambda: DB_PATH)
    static_dir: Path = field(default_factory=lambda: STATIC_DIR)
    audio_format: str = AUDIO_FORMAT
    audio_bitrate: str = AUDIO_BITRATE
    platform_audio_download: dict = field(default_factory=lambda: dict(PLATFORM_AUDIO_DOWNLOAD))
    # B站 cookie:从环境变量 BILI_COOKIE 读取。B站对数据中心 IP 有反爬(412),
    # 在本机使用时,从浏览器复制 cookie 可显著提升可用性。留空则不发送。
    bili_cookie: str = field(default_factory=lambda: os.environ.get("BILI_COOKIE", ""))


config = AppConfig()

# 启动时确保下载目录存在
config.download_dir.mkdir(parents=True, exist_ok=True)
