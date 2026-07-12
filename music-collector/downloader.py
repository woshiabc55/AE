"""音频下载器。

基于 yt-dlp 提取音轨并转码为 mp3(由 ffmpeg 完成)。
下载在后台线程中执行,通过状态字典暴露进度给前端轮询。
"""
from __future__ import annotations

import asyncio
import re
import threading
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Optional

from yt_dlp import YoutubeDL

from config import config


@dataclass
class DownloadStatus:
    job_id: str
    platform: str
    track_id: str
    title: str
    state: str = "pending"  # pending / downloading / completed / error
    progress: float = 0.0  # 0~1
    file_path: Optional[str] = None
    error: Optional[str] = None
    created_at: float = field(default_factory=time.time)
    updated_at: float = field(default_factory=time.time)

    def to_dict(self) -> dict:
        return {
            "job_id": self.job_id,
            "platform": self.platform,
            "track_id": self.track_id,
            "title": self.title,
            "state": self.state,
            "progress": round(self.progress, 3),
            "file_path": self.file_path,
            "error": self.error,
        }


class DownloadManager:
    """管理下载任务:提交、查询状态、文件路径。"""

    def __init__(self):
        self._jobs: dict[str, DownloadStatus] = {}
        self._lock = threading.Lock()

    def submit(self, job_id: str, platform: str, track_id: str, title: str, source_url: str) -> DownloadStatus:
        status = DownloadStatus(
            job_id=job_id, platform=platform, track_id=track_id, title=title
        )
        with self._lock:
            self._jobs[job_id] = status
        # 在后台线程跑 yt-dlp(它本身是同步的)
        t = threading.Thread(
            target=self._run_download,
            args=(status, source_url),
            daemon=True,
        )
        t.start()
        return status

    def get(self, job_id: str) -> Optional[DownloadStatus]:
        with self._lock:
            return self._jobs.get(job_id)

    def list_jobs(self) -> list[DownloadStatus]:
        with self._lock:
            return list(self._jobs.values())

    def _run_download(self, status: DownloadStatus, source_url: str) -> None:
        status.state = "downloading"
        status.updated_at = time.time()

        out_tmpl = str(config.download_dir / f"{status.job_id}.%(ext)s")
        ydl_opts = {
            "format": "bestaudio/best",
            "outtmpl": out_tmpl,
            "noplaylist": True,
            "quiet": True,
            "no_warnings": True,
        }
        if config.bili_cookie:
            ydl_opts["http_headers"] = {
                "Cookie": config.bili_cookie,
                "Referer": "https://www.bilibili.com",
            }
        ydl_opts["postprocessors"] = [
            {
                "key": "FFmpegExtractAudio",
                "preferredcodec": config.audio_format,
                "preferredquality": config.audio_bitrate,
            },
            {"key": "FFmpegMetadata"},
        ]
        ydl_opts["progress_hooks"] = [lambda d: self._progress_hook(status, d)]

        try:
            with YoutubeDL(ydl_opts) as ydl:
                ydl.download([source_url])

            # 找到生成的 mp3 文件
            final_path = config.download_dir / f"{status.job_id}.{config.audio_format}"
            if final_path.exists():
                # 重命名为更友好的文件名
                friendly = self._safe_filename(f"{status.artist_or_title()}") if hasattr(status, "artist_or_title") else self._safe_filename(status.title)
                friendly_path = config.download_dir / f"{friendly}.{config.audio_format}"
                # 避免重名
                idx = 1
                while friendly_path.exists():
                    friendly_path = config.download_dir / f"{friendly}_{idx}.{config.audio_format}"
                    idx += 1
                final_path.rename(friendly_path)
                status.file_path = str(friendly_path.relative_to(config.download_dir))
                status.state = "completed"
                status.progress = 1.0
            else:
                status.state = "error"
                status.error = "下载完成但未找到输出文件"
        except Exception as e:
            status.state = "error"
            status.error = str(e)
        status.updated_at = time.time()

    def _progress_hook(self, status: DownloadStatus, d: dict) -> None:
        if d["status"] == "downloading":
            total = d.get("total_bytes") or d.get("total_bytes_estimate") or 0
            downloaded = d.get("downloaded_bytes", 0)
            if total > 0:
                status.progress = downloaded / total
            status.updated_at = time.time()
        elif d["status"] == "finished":
            status.progress = 1.0
            status.updated_at = time.time()

    @staticmethod
    def _safe_filename(s: str, max_len: int = 80) -> str:
        s = re.sub(r"[\\/:*?\"<>|\r\n\t]", "_", s or "untitled")
        s = s.strip().strip(".")
        if len(s) > max_len:
            s = s[:max_len]
        return s or "untitled"


download_manager = DownloadManager()
