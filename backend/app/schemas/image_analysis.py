from pydantic import BaseModel


class ImageAnalysisResponse(BaseModel):
    detected_hazards: list[str]
    severity_estimate: str
    description: str
    confidence: float