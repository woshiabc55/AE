"""SQLite 数据访问层。

库表 `tracks`:收录的轨道(下载完成的或仅元数据收藏)。
- 主键由 platform + id 组合,确保跨平台唯一
- file_path:下载后的本地文件相对路径(若有)
"""
from __future__ import annotations

import json
import time
from typing import Any, Optional

import aiosqlite

from config import config


_SCHEMA = """
CREATE TABLE IF NOT EXISTS tracks (
    platform TEXT NOT NULL,
    track_id TEXT NOT NULL,
    title TEXT NOT NULL,
    artist TEXT NOT NULL,
    album TEXT,
    duration INTEGER,
    cover_url TEXT,
    source_url TEXT,
    extra TEXT,
    file_path TEXT,
    status TEXT NOT NULL DEFAULT 'saved',
    created_at REAL NOT NULL,
    updated_at REAL NOT NULL,
    PRIMARY KEY (platform, track_id)
);
CREATE INDEX IF NOT EXISTS idx_tracks_title ON tracks(title);
CREATE INDEX IF NOT EXISTS idx_tracks_artist ON tracks(artist);
CREATE INDEX IF NOT EXISTS idx_tracks_status ON tracks(status);
"""


class Database:
    def __init__(self, path):
        self._path = str(path)
        self._conn: Optional[aiosqlite.Connection] = None

    async def connect(self) -> None:
        self._conn = await aiosqlite.connect(self._path)
        self._conn.row_factory = aiosqlite.Row
        await self._conn.executescript(_SCHEMA)
        await self._conn.commit()

    async def close(self) -> None:
        if self._conn:
            await self._conn.close()
            self._conn = None

    @property
    def conn(self) -> aiosqlite.Connection:
        assert self._conn is not None, "Database not connected. Call connect() first."
        return self._conn

    async def upsert_track(self, track_dict: dict, file_path: Optional[str] = None, status: str = "saved") -> dict:
        now = time.time()
        extra = json.dumps(track_dict.get("extra") or {}, ensure_ascii=False)
        await self.conn.execute(
            """
            INSERT INTO tracks (platform, track_id, title, artist, album, duration,
                                cover_url, source_url, extra, file_path, status,
                                created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(platform, track_id) DO UPDATE SET
                title=excluded.title,
                artist=excluded.artist,
                album=excluded.album,
                duration=excluded.duration,
                cover_url=excluded.cover_url,
                source_url=excluded.source_url,
                extra=excluded.extra,
                file_path=COALESCE(excluded.file_path, tracks.file_path),
                status=excluded.status,
                updated_at=excluded.updated_at
            """,
            (
                track_dict["platform"],
                track_dict["id"],
                track_dict["title"],
                track_dict["artist"],
                track_dict.get("album"),
                track_dict.get("duration"),
                track_dict.get("cover_url"),
                track_dict.get("source_url"),
                extra,
                file_path,
                status,
                now,
                now,
            ),
        )
        await self.conn.commit()
        return await self.get_track(track_dict["platform"], track_dict["id"])

    async def get_track(self, platform: str, track_id: str) -> Optional[dict]:
        cur = await self.conn.execute(
            "SELECT * FROM tracks WHERE platform=? AND track_id=?",
            (platform, track_id),
        )
        row = await cur.fetchone()
        return self._row_to_dict(row) if row else None

    async def list_tracks(self, status: Optional[str] = None, limit: int = 100, offset: int = 0) -> list[dict]:
        if status:
            cur = await self.conn.execute(
                "SELECT * FROM tracks WHERE status=? ORDER BY created_at DESC LIMIT ? OFFSET ?",
                (status, limit, offset),
            )
        else:
            cur = await self.conn.execute(
                "SELECT * FROM tracks ORDER BY created_at DESC LIMIT ? OFFSET ?",
                (limit, offset),
            )
        rows = await cur.fetchall()
        return [self._row_to_dict(r) for r in rows]

    async def delete_track(self, platform: str, track_id: str) -> bool:
        cur = await self.conn.execute(
            "DELETE FROM tracks WHERE platform=? AND track_id=?",
            (platform, track_id),
        )
        await self.conn.commit()
        return cur.rowcount > 0

    async def count(self, status: Optional[str] = None) -> int:
        if status:
            cur = await self.conn.execute("SELECT COUNT(*) FROM tracks WHERE status=?", (status,))
        else:
            cur = await self.conn.execute("SELECT COUNT(*) FROM tracks")
        row = await cur.fetchone()
        return row[0] if row else 0

    @staticmethod
    def _row_to_dict(row: aiosqlite.Row) -> dict:
        d = dict(row)
        if d.get("extra"):
            try:
                d["extra"] = json.loads(d["extra"])
            except (json.JSONDecodeError, TypeError):
                pass
        return d


db = Database(config.db_path)


async def init_db() -> None:
    await db.connect()
