"""抠图服务：封装 rembg 调用逻辑。"""
from io import BytesIO
from typing import Optional

from PIL import Image
from rembg import new_session, remove


class MattingService:
    """基于 rembg 的抠图服务。"""

    def __init__(self, model_name: str = "u2net") -> None:
        self.model_name = model_name
        # 懒加载的 rembg session，避免重复加载模型
        self._session = None

    def _get_session(self):
        if self._session is None:
            self._session = new_session(self.model_name)
        return self._session

    def remove_background(self, image_bytes: bytes) -> bytes:
        """移除背景，返回带透明通道的 PNG 二进制数据。"""
        output = remove(image_bytes, session=self._get_session())
        if isinstance(output, (bytes, bytearray)):
            return bytes(output)
        # 兜底：rembg 偶尔返回 PIL Image
        if hasattr(output, "save"):
            buf = BytesIO()
            output.save(buf, format="PNG")
            return buf.getvalue()
        # 兜底：numpy 数组
        img = Image.fromarray(output)
        buf = BytesIO()
        img.save(buf, format="PNG")
        return buf.getvalue()

    def extract_alpha(self, image_bytes: bytes) -> bytes:
        """提取 alpha 蒙版，返回黑白 PNG（前景白、背景黑）。"""
        output_bytes = self.remove_background(image_bytes)
        img = Image.open(BytesIO(output_bytes)).convert("RGBA")
        alpha = img.getchannel("A")
        # 将单通道 alpha 转为三通道 RGB 黑白图
        mask = Image.merge("RGB", (alpha, alpha, alpha))
        buf = BytesIO()
        mask.save(buf, format="PNG")
        return buf.getvalue()

    def warmup(self) -> None:
        """预加载模型：用一张 1x1 小图跑一次 remove，避免首次请求慢。"""
        tiny = Image.new("RGB", (1, 1), (255, 255, 255))
        buf = BytesIO()
        tiny.save(buf, format="PNG")
        self.remove_background(buf.getvalue())


# 模块级单例：确保 warmup 预加载的 session 与路由处理请求时复用同一个 session
_singleton: Optional[MattingService] = None


def get_matting_service(model_name: str = "u2net") -> MattingService:
    global _singleton
    if _singleton is None:
        _singleton = MattingService(model_name=model_name)
    return _singleton
