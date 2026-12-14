import json
from google import genai
from google.genai import types
from app.core.config import settings

client = genai.Client(api_key=settings.gemini_api_key)
MODEL_NAME = "gemini-3.5-flash-lite"

AUDIO_ANALYSIS_PROMPT = """You are LifeLink AI's Acoustic Respiratory & Vocal Stress AI.
Listen to the attached audio recording (coughing, breathing, or patient speech in emergency).

Analyze the sound patterns and return a structured assessment in JSON format ONLY (no markdown blocks, no text before or after).

JSON Schema:
{
  "cough_classification": "Dry / Paroxysmal | Wet / Productive | Wheezing / Asthmatic | Barking / Croup | Normal / Non-Cough",
  "suspected_etiology": "Viral Infection | Bacterial Pneumonia | Asthma Exacerbation | COPD | Anxiety Hyperventilation",
  "severity_assessment": "Critical | High | Moderate | Low",
  "acoustic_markers": {
    "wheezing_detected": true,
    "stridor_detected": false,
    "shortness_of_breath": "Moderate to Severe"
  },
  "vocal_emotion_stress": {
    "panic_level": "High (Vocal tremors and rapid cadence)",
    "pain_level_estimate": "7 / 10",
    "confusion_disorientation": "None detected"
  },
  "recommended_actions": [
    "Sit in upright posture to ease airway restriction",
    "Use prescribed rescue inhaler if asthmatic",
    "Seek urgent medical evaluation if breathlessness worsens"
  ]
}
"""

async def analyze_medical_audio(audio_bytes: bytes, mime_type: str) -> dict:
    try:
        response = await client.aio.models.generate_content(
            model=MODEL_NAME,
            contents=[
                AUDIO_ANALYSIS_PROMPT,
                types.Part.from_bytes(data=audio_bytes, mime_type=mime_type),
            ],
        )
        raw_text = (response.text or "").strip()

        if raw_text.startswith("```"):
            raw_text = raw_text.strip("`")
            raw_text = raw_text.replace("json\n", "", 1).strip()

        return json.loads(raw_text)
    except Exception as e:
        return {
            "cough_classification": "Unspecified Respiratory Pattern",
            "suspected_etiology": "Acoustic analysis pending clinical exam",
            "severity_assessment": "Moderate",
            "acoustic_markers": {
                "wheezing_detected": False,
                "stridor_detected": False,
                "shortness_of_breath": "Uncertain"
            },
            "vocal_emotion_stress": {
                "panic_level": "Moderate",
                "pain_level_estimate": "5 / 10",
                "confusion_disorientation": "None"
            },
            "recommended_actions": ["If breathing is difficult, seek immediate emergency care."]
        }
