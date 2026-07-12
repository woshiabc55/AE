"""FastAPI 主应用:整合平台搜索、数据库、下载器与静态前端。

启动:
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload
"""
from __future__ import annotations

import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse, JSONResponse

from config import config
from db import db, init_db
from platforms import get_platform, list_platforms
from downloader import download_manager

STATIC_DIR = config.static_dir


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    print(f"[music-collector] DB ready at {config.db_path}")
    print(f"[music-collector] Downloads dir: {config.download_dir}")
    yield
    await db.close()


app = FastAPI(title="音乐收录工具", lifespan=lifespan)


# ---------- 平台与搜索 ----------

@app.get("/api/platforms")
async def api_platforms():
    return {"platforms": list_platforms()}


@app.get("/api/search")
async def api_search(
    platform: str = Query(...),
    keyword: str = Query(..., min_length=1),
    limit: int = Query(20, ge=1, le=50),
):
    p = get_platform(platform)
    if not p:
        raise HTTPException(404, f"未知平台: {platform}")
    try:
        tracks = await p.search(keyword, limit=limit)
    except Exception as e:
        raise HTTPException(500, f"搜索失败: {e}")
    return {"platform": platform, "keyword": keyword, "count": len(tracks), "tracks": [t.to_dict() for t in tracks]}


@app.get("/api/track/{platform}/{track_id}")
async def api_get_track(platform: str, track_id: str):
    p = get_platform(platform)
    if not p:
        raise HTTPException(404, f"未知平台: {platform}")
    track = await p.get_track(track_id)
    if not track:
        raise HTTPException(404, "未找到该曲目")
    return track.to_dict()


# ---------- 收藏库 ----------

@app.get("/api/library")
async def api_library_list(
    status: Optional[str] = Query(None),
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
):
    items = await db.list_tracks(status=status, limit=limit, offset=offset)
    total = await db.count(status=status)
    return {"items": items, "total": total, "limit": limit, "offset": offset}


@app.post("/api/library")
async def api_library_save(track: dict):
    """保存(收藏)一条轨道元数据。track 结构同 Track.to_dict()。"""
    required = ("id", "platform", "title", "artist")
    if not all(k in track for k in required):
        raise HTTPException(400, f"缺少必填字段: {required}")
    saved = await db.upsert_track(track, status="saved")
    return saved


@app.delete("/api/library/{platform}/{track_id}")
async def api_library_delete(platform: str, track_id: str):
    ok = await db.delete_track(platform, track_id)
    if not ok:
        raise HTTPException(404, "未找到记录")
    return {"deleted": True}


@app.get("/api/library/stats")
async def api_library_stats():
    total = await db.count()
    downloaded = await db.count(status="downloaded")
    saved = await db.count(status="saved")
    return {"total": total, "downloaded": downloaded, "saved": saved}


# ---------- 下载 ----------

@app.post("/api/download")
async def api_download(track: dict):
    """提交下载任务。仅支持 audio_download=True 的平台。"""
    platform_name = track.get("platform")
    p = get_platform(platform_name)
    if not p:
        raise HTTPException(404, f"未知平台: {platform_name}")
    if not p.audio_download:
        raise HTTPException(400, f"平台 {p.label} 不支持音频下载:{p.note}")

    track_id = track.get("id")
    title = track.get("title", "untitled")
    source_url = track.get("source_url")
    if not source_url:
        # 尝试由平台解析
        from platforms.base import Track as _T
        t = _T(
            id=str(track_id),
            platform=platform_name,
            title=title,
            artist=track.get("artist", ""),
        )
        source_url = await p.resolve_download_url(t)
    if not source_url:
        raise HTTPException(400, "无法解析下载源 URL")

    job_id = uuid.uuid4().hex[:12]
    status = download_manager.submit(
        job_id=job_id,
        platform=platform_name,
        track_id=str(track_id),
        title=title,
        source_url=source_url,
    )
    return status.to_dict()


@app.get("/api/download/{job_id}")
async def api_download_status(job_id: str):
    s = download_manager.get(job_id)
    if not s:
        raise HTTPException(404, "任务不存在")
    return s.to_dict()


@app.get("/api/downloads/jobs")
async def api_download_jobs():
    return {"jobs": [s.to_dict() for s in download_manager.list_jobs()]}


@app.get("/api/file/{platform}/{track_id}")
async def api_serve_file(platform: str, track_id: str):
    """提供已下载音频文件的流式播放/下载。"""
    item = await db.get_track(platform, track_id)
    if not item or not item.get("file_path"):
        raise HTTPException(404, "文件不存在")
    fp = config.download_dir / item["file_path"]
    if not fp.exists():
        raise HTTPException(404, "文件不存在于磁盘")
    return FileResponse(fp, media_type="audio/mpeg", filename=fp.name)


# ---------- 完成下载并入库 ----------

@app.post("/api/library/finalize/{job_id}")
async def api_finalize(job_id: str):
    """下载完成后,把文件路径写入库记录。"""
    s = download_manager.get(job_id)
    if not s:
        raise HTTPException(404, "任务不存在")
    if s.state != "completed":
        raise HTTPException(400, f"任务未完成,当前状态: {s.state}")

    # 找到对应库记录(可能此前已 save 过)
    existing = await db.get_track(s.platform, s.track_id)
    if existing:
        saved = await db.upsert_track(existing, file_path=s.file_path, status="downloaded")
    else:
        # 没有则用下载任务的最小信息创建一条
        track_dict = {
            "id": s.track_id,
            "platform": s.platform,
            "title": s.title,
            "artist": "未知",
            "source_url": None,
        }
        saved = await db.upsert_track(track_dict, file_path=s.file_path, status="downloaded")
    return saved


# ---------- 静态前端 ----------

@app.get("/")
async def index():
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/{path:path}")
async def static_catchall(path: str):
    """兜底:把 /style.css /app.js 等映射到 static 目录。"""
    fp = STATIC_DIR / path
    if fp.is_file():
        return FileResponse(fp)
    # 单页应用回退
    return FileResponse(STATIC_DIR / "index.html")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
