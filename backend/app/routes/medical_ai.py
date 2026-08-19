from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from pydantic import BaseModel
import json

from app.services.multi_agent_team import run_multi_agent_consultation
from app.services.medical_vision import analyze_medical_vision
from app.services.document_ai import analyze_medical_document
from app.services.audio_analyzer import analyze_medical_audio
from app.services.clinical_doc import generate_soap_clinical_note

router = APIRouter(prefix="/medical-ai", tags=["medical-ai"])

class MultiAgentRequest(BaseModel):
    symptoms: str
    vitals: dict | None = None
    medical_history: str | None = ""

class SOAPNoteRequest(BaseModel):
    notes: str

@router.post("/multi-agent")
async def multi_agent_consultation(payload: MultiAgentRequest):
    if not payload.symptoms:
        raise HTTPException(status_code=400, detail="Symptoms text is required.")
    return await run_multi_agent_consultation(
        symptoms=payload.symptoms,
        vitals=payload.vitals,
        medical_history=payload.medical_history or ""
    )

@router.post("/vision-scan")
async def vision_scan(file: UploadFile = File(...)):
    mime_type = file.content_type or ""
    if not mime_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be an image.")
    contents = await file.read()
    return await analyze_medical_vision(contents, mime_type)

@router.post("/document-scan")
async def document_scan(file: UploadFile = File(...)):
    contents = await file.read()
    mime_type = file.content_type or "image/jpeg"
    return await analyze_medical_document(contents, mime_type)

@router.post("/audio-scan")
async def audio_scan(file: UploadFile = File(...)):
    contents = await file.read()
    mime_type = file.content_type or "audio/webm"
    return await analyze_medical_audio(contents, mime_type)

@router.post("/soap-note")
async def soap_note_generation(payload: SOAPNoteRequest):
    if not payload.notes:
        raise HTTPException(status_code=400, detail="Notes text is required.")
    return await generate_soap_clinical_note(payload.notes)
