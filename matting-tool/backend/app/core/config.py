"""应用配置：基于 Pydantic 模型，从环境变量读取配置项。"""
import os
from typing import List

from pydantic import BaseModel, field_validator


class Settings(BaseModel):
    """全局配置项。"""

    # 后端服务端口
    port: int = 8000
    # 允许的前端来源（CORS）
    cors_origins: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]
    # rembg 使用的模型，可选 u2net/u2netp/u2net_human_seg/isnet-general-use/isnet-anime
    rembg_model: str = "u2net"

    @field_validator("cors_origins", mode="before")
    @classmethod
    def _split_origins(cls, v):
        """支持以逗号分隔的字符串形式配置 CORS 来源。"""
        if isinstance(v, str):
            return [origin.strip() for origin in v.split(",") if origin.strip()]
        return v


def get_settings() -> Settings:
    """从环境变量构建 Settings 实例。"""
    return Settings(
        port=int(os.getenv("PORT", "8000")),
        cors_origins=os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173",
        ),
        rembg_model=os.getenv("REMBG_MODEL", "u2net"),
    )
