import json
from google import genai
from google.genai import types

from app.core.config import settings

client = genai.Client(api_key=settings.gemini_api_key)
MODEL_NAME = "gemini-3.5-flash-lite"

IMAGE_ANALYSIS_PROMPT = """You are an emergency response AI analyzing a disaster/incident photo.

Look at the image and identify any of the following hazards present: fire, flood, building_damage, road_blockage, smoke, structural_collapse, none.

Respond ONLY with a valid JSON object, no markdown, no explanation, in this exact format:
{
  "detected_hazards": ["list", "of", "hazards", "found"],
  "severity_estimate": one of ["low", "medium", "high"],
  "description": "one or two sentence description of what you see in the image",
  "confidence": a float between 0 and 1
}
"""


async def analyze_image(image_bytes: bytes, mime_type: str) -> dict:
    try:
        response = await client.aio.models.generate_content(
            model=MODEL_NAME,
            contents=[
                IMAGE_ANALYSIS_PROMPT,
                types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
            ],
        )
        raw_text = (response.text or "").strip()

        if raw_text.startswith("```"):
            raw_text = raw_text.strip("`")
            raw_text = raw_text.replace("json\n", "", 1).strip()

        data = json.loads(raw_text)

        return {
            "detected_hazards": data.get("detected_hazards", []),
            "severity_estimate": data.get("severity_estimate", "medium"),
            "description": data.get("description", ""),
            "confidence": float(data.get("confidence", 0.5)),
        }

    except Exception as e:
        return {
            "detected_hazards": [],
            "severity_estimate": "medium",
            "description": f"Image analysis unavailable: {str(e)}",
            "confidence": 0.0,
        }