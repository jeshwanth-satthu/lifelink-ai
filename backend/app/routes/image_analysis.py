from fastapi import APIRouter, Depends, UploadFile, File, HTTPException

from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.image_analysis import ImageAnalysisResponse
from app.services.image_analyzer import analyze_image

router = APIRouter(tags=["image-analysis"])

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


@router.post("/analyze-image", response_model=ImageAnalysisResponse)
async def analyze_disaster_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {file.content_type}. Use JPEG, PNG, or WEBP.",
        )

    image_bytes = await file.read()

    if len(image_bytes) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="Image too large. Max size is 10MB.")

    result = await analyze_image(image_bytes, file.content_type)
    return ImageAnalysisResponse(**result)