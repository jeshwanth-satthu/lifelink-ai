import json
from google import genai
from google.genai import types
from app.core.config import settings

client = genai.Client(api_key=settings.gemini_api_key)
MODEL_NAME = "gemini-3.5-flash-lite"

MEDICAL_VISION_PROMPT = """You are LifeLink AI's Multimodal Medical Computer Vision Diagnostic Engine.
Analyze the attached medical photo (which could be an injury, burn, wound, skin lesion, or eye condition).

Provide a structured clinical vision assessment in JSON format ONLY (no markdown blocks, no text before or after).

JSON Schema:
{
  "scan_category": "Burn Analysis | Full Body Injury | Skin Condition | Eye Condition | Wound Healing",
  "primary_findings": "Detailed description of visible clinical features...",
  "severity_level": "Critical | High | Moderate | Low",
  "confidence_score": 0.92,
  "burn_analysis": {
    "burn_degree": "1st Degree | 2nd Degree (Partial Thickness) | 3rd Degree (Full Thickness) | N/A",
    "estimated_tbsa_percentage": 15.5,
    "parkland_fluid_recommendation": "Estimated 4,500 mL Lactated Ringer's over 24 hours (half in first 8 hrs)",
    "hospital_urgency": "Immediate Burn Center Transfer"
  },
  "injury_mapping": {
    "affected_body_regions": ["Left Arm", "Upper Chest"],
    "injury_depth_estimate": "Superficial Dermis / Subcutaneous",
    "internal_trauma_likelihood": "Low | Moderate | High",
    "tissue_healing_prediction": "Expected full re-epithelialization in 14-21 days with proper dressing"
  },
  "skin_eye_indicators": {
    "suspected_condition": "e.g., Severe Thermal Burn / Eczema / Jaundice / Corneal Abrasion",
    "jaundice_anemia_signs": "Absent / Scleral icterus detected",
    "infection_risk_signs": "Mild erythema at margins, no purulent discharge"
  },
  "recommended_clinical_steps": [
    "Cool burn site with clean running water (do not use ice)",
    "Cover with sterile non-adherent dressing",
    "Initiate fluid resuscitation protocol"
  ]
}
"""

async def analyze_medical_vision(image_bytes: bytes, mime_type: str) -> dict:
    try:
        response = await client.aio.models.generate_content(
            model=MODEL_NAME,
            contents=[
                MEDICAL_VISION_PROMPT,
                types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
            ],
        )
        raw_text = (response.text or "").strip()

        if raw_text.startswith("```"):
            raw_text = raw_text.strip("`")
            raw_text = raw_text.replace("json\n", "", 1).strip()

        return json.loads(raw_text)
    except Exception as e:
        return {
            "scan_category": "Medical Vision Assessment",
            "primary_findings": f"Analysis encountered error: {str(e)}",
            "severity_level": "Moderate",
            "confidence_score": 0.5,
            "burn_analysis": {
                "burn_degree": "N/A",
                "estimated_tbsa_percentage": 0.0,
                "parkland_fluid_recommendation": "Consult burn specialist",
                "hospital_urgency": "Emergency Medical Evaluation Required"
            },
            "injury_mapping": {
                "affected_body_regions": ["Unspecified"],
                "injury_depth_estimate": "Requires manual clinical exam",
                "internal_trauma_likelihood": "Moderate",
                "tissue_healing_prediction": "Evaluation pending"
            },
            "skin_eye_indicators": {
                "suspected_condition": "Clinical Evaluation Required",
                "jaundice_anemia_signs": "Unspecified",
                "infection_risk_signs": "Monitor for swelling or redness"
            },
            "recommended_clinical_steps": ["Seek immediate medical attention"]
        }
