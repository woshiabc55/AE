"""抠图相关路由。"""
from io import BytesIO

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse

from app.core.config import get_settings
from app.services.matting_service import get_matting_service

router = APIRouter(prefix="/api", tags=["matting"])

settings = get_settings()
matting_service = get_matting_service(model_name=settings.rembg_model)

# 允许的图片扩展名
ALLOWED_EXTS = {"jpg", "jpeg", "png", "webp"}
# 最大文件大小：20MB
MAX_FILE_SIZE = 20 * 1024 * 1024


def _validate_upload(file: UploadFile, data: bytes) -> None:
    """校验上传文件的类型与大小。"""
    ext = ""
    if file.filename and "." in file.filename:
        ext = file.filename.rsplit(".", 1)[-1].lower()
    if ext not in ALLOWED_EXTS:
        raise HTTPException(
            status_code=400,
            detail="不支持的图片格式，仅支持 jpg/jpeg/png/webp",
        )
    if not data:
        raise HTTPException(status_code=400, detail="文件内容为空")
    if len(data) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="文件过大，最大支持 20MB")


@router.post("/matting")
async def matting(file: UploadFile = File(...)):
    """抠图接口：返回移除背景后的透明 PNG。"""
    data = await file.read()
    _validate_upload(file, data)
    try:
        result = matting_service.remove_background(data)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"抠图处理失败: {exc}")
    return StreamingResponse(
        BytesIO(result),
        media_type="image/png",
        headers={"Content-Disposition": "attachment; filename=matting.png"},
    )


@router.post("/matting/alpha")
async def matting_alpha(file: UploadFile = File(...)):
    """Alpha 蒙版接口：返回黑白蒙版 PNG。"""
    data = await file.read()
    _validate_upload(file, data)
    try:
        result = matting_service.extract_alpha(data)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"蒙版处理失败: {exc}")
    return StreamingResponse(
        BytesIO(result),
        media_type="image/png",
        headers={"Content-Disposition": "attachment; filename=alpha.png"},
    )
