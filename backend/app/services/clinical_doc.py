import json
from google import genai
from app.core.config import settings

client = genai.Client(api_key=settings.gemini_api_key)
MODEL_NAME = "gemini-3.5-flash-lite"

SOAP_NOTE_PROMPT = """You are LifeLink AI's Clinical Documentation Assistant for Physicians.
Transform the following clinical encounter notes, symptoms, and diagnostic findings into a formal, structured SOAP Note and Referral Letter.

Patient Notes & Case: {notes}

Return the document in JSON format ONLY (no markdown blocks, no text before or after).

JSON Schema:
{{
  "soap_note": {{
    "subjective": "Chief complaint, history of present illness (HPI), patient reported symptoms...",
    "objective": "Vital signs, physical exam findings, lab & imaging results...",
    "assessment": "Primary clinical diagnosis, differential diagnoses, clinical severity status...",
    "plan": "Immediate treatment, medication orders, diagnostic workup, follow-up instructions..."
  }},
  "consultation_summary": "Concise 3-bullet point executive summary of the encounter...",
  "referral_letter": "Formal referral letter to specialist (if required), detailing clinical rationale..."
}}
"""

async def generate_soap_clinical_note(notes: str) -> dict:
    prompt = SOAP_NOTE_PROMPT.format(notes=notes)
    try:
        response = await client.aio.models.generate_content(
            model=MODEL_NAME, contents=prompt
        )
        raw_text = (response.text or "").strip()

        if raw_text.startswith("```"):
            raw_text = raw_text.strip("`")
            raw_text = raw_text.replace("json\n", "", 1).strip()

        return json.loads(raw_text)
    except Exception as e:
        return {
            "soap_note": {
                "subjective": f"Patient presented with: {notes}",
                "objective": "Vitals within normal limits. Exam pending.",
                "assessment": "Acute presentation requiring evaluation.",
                "plan": "Continue monitoring and complete clinical documentation."
            },
            "consultation_summary": f"Documentation error: {str(e)}",
            "referral_letter": "Referral documentation pending."
        }
