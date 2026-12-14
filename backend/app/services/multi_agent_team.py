import json
from google import genai
from app.core.config import settings

client = genai.Client(api_key=settings.gemini_api_key)
MODEL_NAME = "gemini-3.5-flash-lite"

MULTI_AGENT_PROMPT = """You are LifeLink AI's Multi-Agent Medical Specialist System. You simulate a collaborative medical board comprising:
1. Emergency Physician AI
2. Trauma Surgeon AI
3. Cardiologist AI
4. Radiologist AI
5. Pharmacist AI
6. Neurologist AI
7. Mental Health AI

Analyze the following patient presentation, symptoms, vitals, and medical context:
Symptoms & Case: {symptoms}
Vitals: {vitals}
Medical History: {medical_history}

Provide a comprehensive, highly structured medical evaluation in JSON format ONLY (no markdown blocks, no text before or after).

JSON Schema:
{{
  "multi_agent_opinions": [
    {{
      "role": "Emergency Physician AI",
      "specialty": "Emergency Medicine",
      "opinion": "Key initial assessment and stabilization priorities...",
      "urgency_rating": "Critical | High | Moderate | Low"
    }},
    {{
      "role": "Trauma Surgeon AI",
      "specialty": "Trauma & Surgery",
      "opinion": "Structural/surgical risk evaluation...",
      "urgency_rating": "Critical | High | Moderate | Low"
    }},
    {{
      "role": "Cardiologist AI",
      "specialty": "Cardiovascular Health",
      "opinion": "Heart/vascular analysis...",
      "urgency_rating": "Critical | High | Moderate | Low"
    }},
    {{
      "role": "Radiologist AI",
      "specialty": "Diagnostic Imaging",
      "opinion": "Recommended imaging (CT, X-Ray, MRI) findings and needs...",
      "urgency_rating": "Critical | High | Moderate | Low"
    }},
    {{
      "role": "Pharmacist AI",
      "specialty": "Clinical Pharmacology",
      "opinion": "Immediate medication considerations and contraindication warnings...",
      "urgency_rating": "Critical | High | Moderate | Low"
    }}
  ],
  "reasoning_engine": {{
    "why_predicted": "Clear clinical rationale for primary diagnosis...",
    "supporting_symptoms": ["Symptom 1", "Symptom 2"],
    "missing_information": ["Lab result needed", "ECG needed"],
    "confidence_score": 88
  }},
  "differential_diagnosis": [
    {{
      "disease": "Primary Suspected Disease",
      "probability": 75,
      "severity": "High",
      "recommended_specialist": "Cardiologist",
      "next_steps": "Immediate ECG and Troponin test"
    }},
    {{
      "disease": "Alternative Differential 1",
      "probability": 15,
      "severity": "Moderate",
      "recommended_specialist": "Pulmonologist",
      "next_steps": "Chest CT Scan"
    }},
    {{
      "disease": "Alternative Differential 2",
      "probability": 10,
      "severity": "Low",
      "recommended_specialist": "General Practitioner",
      "next_steps": "Basic metabolic panel"
    }}
  ],
  "disease_progression_forecast": {{
    "in_30_minutes": "Expected physiological status in 30 mins if untreated...",
    "in_6_hours": "Expected status in 6 hours...",
    "in_24_hours": "Expected status in 24 hours...",
    "in_7_days": "Expected status in 7 days...",
    "in_30_days": "Expected long-term outcome in 30 days..."
  }},
  "personalized_treatment_plan": {{
    "immediate_actions": ["Action 1", "Action 2"],
    "medications_to_consider": ["Medication 1 (Dosage)"],
    "precautions": ["Avoid specific triggers", "Monitor blood pressure"],
    "lifestyle_guidance": "Rest, hydration, elevated positioning"
  }}
}}
"""

async def run_multi_agent_consultation(symptoms: str, vitals: dict | None = None, medical_history: str = "") -> dict:
    vitals_str = json.dumps(vitals) if vitals else "Normal / Unspecified"
    prompt = MULTI_AGENT_PROMPT.format(
        symptoms=symptoms,
        vitals=vitals_str,
        medical_history=medical_history or "None provided"
    )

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
            "multi_agent_opinions": [
                {
                    "role": "Emergency Physician AI",
                    "specialty": "Emergency Medicine",
                    "opinion": f"Unable to generate full multi-agent consultation: {str(e)}",
                    "urgency_rating": "Moderate"
                }
            ],
            "reasoning_engine": {
                "why_predicted": "Fallback diagnostic model active.",
                "supporting_symptoms": [symptoms],
                "missing_information": ["Vital telemetry", "Full history"],
                "confidence_score": 50
            },
            "differential_diagnosis": [
                {
                    "disease": "Acute Symptoms - Further Clinical Assessment Required",
                    "probability": 80,
                    "severity": "High",
                    "recommended_specialist": "Emergency Physician",
                    "next_steps": "Seek immediate in-person medical evaluation"
                }
            ],
            "disease_progression_forecast": {
                "in_30_minutes": "Requires clinical observation.",
                "in_6_hours": "Depends on intervention.",
                "in_24_hours": "Pending diagnostic tests.",
                "in_7_days": "Pending treatment.",
                "in_30_days": "Pending treatment."
            },
            "personalized_treatment_plan": {
                "immediate_actions": ["Consult emergency healthcare provider"],
                "medications_to_consider": [],
                "precautions": ["Monitor vitals closely"],
                "lifestyle_guidance": "Rest and seek medical attention"
            }
        }
