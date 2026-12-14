import json
import logging
from google import genai

from app.core.config import settings
from app.models.incident import IncidentType, SeverityLevel

logger = logging.getLogger(__name__)
client = genai.Client(api_key=settings.gemini_api_key)
MODEL_NAME = "gemini-3.5-flash-lite"

CLASSIFICATION_PROMPT = """You are an emergency dispatch AI. Analyze the incident report below and classify it.

Title: {title}
Description: {description}

Respond ONLY with a valid JSON object, no markdown, no explanation, in this exact format:
{{
  "incident_type": one of ["fire", "flood", "earthquake", "medical_emergency", "landslide", "building_collapse", "other"],
  "severity": one of ["low", "medium", "high"],
  "summary": a one-sentence summary of the situation,
  "confidence": a float between 0 and 1 representing your confidence in this classification
}}
"""


async def classify_incident(title: str, description: str) -> dict:
    prompt = CLASSIFICATION_PROMPT.format(title=title, description=description)

    try:
        response = await client.aio.models.generate_content(
            model=MODEL_NAME, contents=prompt
        )
        raw_text = (response.text or "").strip()

        # Gemini sometimes wraps JSON in ```json ... ``` even when told not to
        if raw_text.startswith("```"):
            raw_text = raw_text.strip("`")
            raw_text = raw_text.replace("json\n", "", 1).strip()

        data = json.loads(raw_text)

        incident_type = IncidentType(data.get("incident_type", "other"))
        severity = SeverityLevel(data.get("severity", "medium"))
        summary = data.get("summary", "")
        confidence = float(data.get("confidence", 0.5))

        return {
            "incident_type": incident_type,
            "severity": severity,
            "ai_summary": summary,
            "ai_confidence": confidence,
        }

    except Exception:
        logger.exception("AI classification failed")
        # Fail-safe: if Gemini errors out or returns bad JSON, don't crash the report flow
        return {
            "incident_type": IncidentType.other,
            "severity": SeverityLevel.medium,
            "ai_summary": "AI classification temporarily unavailable.",
            "ai_confidence": 0.0,
        }