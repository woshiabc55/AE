"""FastAPI 主应用：创建 app、注册路由、配置中间件、预加载模型。"""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.routers import matting as matting_router
from app.services.matting_service import get_matting_service

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("matting-tool")

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期：启动时预加载 rembg 模型。"""
    service = get_matting_service(model_name=settings.rembg_model)
    try:
        service.warmup()
        logger.info("rembg 模型预加载完成, model=%s", settings.rembg_model)
    except Exception as exc:  # 预加载失败不阻断启动，由后续请求时按需加载
        logger.warning("rembg 模型预加载失败: %s", exc)
    yield


app = FastAPI(title="Matting Tool Backend", version="1.0.0", lifespan=lifespan)

# CORS 配置，允许前端跨域访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(matting_router.router)


@app.get("/api/health")
async def health() -> dict:
    """健康检查。"""
    return {"status": "ok"}
