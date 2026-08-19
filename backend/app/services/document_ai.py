import json
import google.generativeai as genai
from app.core.config import settings

genai.configure(api_key=settings.gemini_api_key)
model = genai.GenerativeModel("gemini-2.5-flash")

DOCUMENT_AI_PROMPT = """You are LifeLink AI's Document AI Clinical Reader.
Analyze the attached medical document image/text (Prescription, Lab Test Report, Radiology Report, or Discharge Summary).

Extract structured medical data in JSON format ONLY (no markdown blocks, no text before or after).

JSON Schema:
{
  "document_type": "Prescription | Lab Report | Discharge Summary | Radiology Report",
  "patient_summary": "Clear 2-3 sentence summary in patient-friendly language explaining the document...",
  "extracted_prescriptions": [
    {
      "medicine_name": "Amoxicillin 500mg",
      "dosage": "500 mg",
      "timing": "3 times daily after meals",
      "duration": "7 days",
      "purpose": "Bacterial infection treatment"
    }
  ],
  "lab_test_findings": [
    {
      "test_name": "Hemoglobin",
      "value": "10.2 g/dL",
      "reference_range": "13.5 - 17.5 g/dL",
      "status": "Low",
      "clinical_significance": "Indicates mild anemia. Suggest checking ferritin and dietary iron."
    },
    {
      "test_name": "White Blood Cell Count (WBC)",
      "value": "14,500 /uL",
      "reference_range": "4,500 - 11,000 /uL",
      "status": "High",
      "clinical_significance": "Leukocytosis suggesting active infection or inflammatory response."
    }
  ],
  "abnormal_highlights": [
    "Elevated WBC count indicating infection",
    "Mildly decreased Hemoglobin"
  ],
  "suggested_doctor_questions": [
    "Should I start antibiotic therapy based on elevated WBC?",
    "Do I need an iron supplement for mild anemia?"
  ]
}
"""

async def analyze_medical_document(file_bytes: bytes, mime_type: str) -> dict:
    try:
        response = model.generate_content([
            DOCUMENT_AI_PROMPT,
            {"mime_type": mime_type, "data": file_bytes}
        ])
        raw_text = response.text.strip()

        if raw_text.startswith("```"):
            raw_text = raw_text.strip("`")
            raw_text = raw_text.replace("json\n", "", 1).strip()

        return json.loads(raw_text)
    except Exception as e:
        return {
            "document_type": "Medical Document",
            "patient_summary": f"Unable to parse document completely: {str(e)}",
            "extracted_prescriptions": [],
            "lab_test_findings": [],
            "abnormal_highlights": ["Document scan requires manual physician review."],
            "suggested_doctor_questions": ["Please confirm prescription dosage with your pharmacist."]
        }
