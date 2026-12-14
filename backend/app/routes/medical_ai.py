from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from pydantic import BaseModel

from app.core.deps import get_current_user
from app.models.user import User
from app.services.multi_agent_team import run_multi_agent_consultation
from app.services.medical_vision import analyze_medical_vision
from app.services.document_ai import analyze_medical_document
from app.services.audio_analyzer import analyze_medical_audio
from app.services.clinical_doc import generate_soap_clinical_note

router = APIRouter(prefix="/medical-ai", tags=["medical-ai"])

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


async def _read_bounded_upload(file: UploadFile) -> bytes:
    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="Uploaded file exceeds 10 MB limit.")
    return contents


class MultiAgentRequest(BaseModel):
    symptoms: str
    vitals: dict | None = None
    medical_history: str | None = ""


class SOAPNoteRequest(BaseModel):
    notes: str


@router.post("/multi-agent")
async def multi_agent_consultation(
    payload: MultiAgentRequest,
    current_user: User = Depends(get_current_user),
):
    if not payload.symptoms:
        raise HTTPException(status_code=400, detail="Symptoms text is required.")
    return await run_multi_agent_consultation(
        symptoms=payload.symptoms,
        vitals=payload.vitals,
        medical_history=payload.medical_history or "",
    )


@router.post("/vision-scan")
async def vision_scan(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    mime_type = file.content_type or ""
    if not mime_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be an image.")
    contents = await _read_bounded_upload(file)
    return await analyze_medical_vision(contents, mime_type)


@router.post("/document-scan")
async def document_scan(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    contents = await _read_bounded_upload(file)
    mime_type = file.content_type or "image/jpeg"
    return await analyze_medical_document(contents, mime_type)


@router.post("/audio-scan")
async def audio_scan(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    contents = await _read_bounded_upload(file)
    mime_type = file.content_type or "audio/webm"
    return await analyze_medical_audio(contents, mime_type)


@router.post("/soap-note")
async def soap_note_generation(
    payload: SOAPNoteRequest,
    current_user: User = Depends(get_current_user),
):
    if not payload.notes:
        raise HTTPException(status_code=400, detail="Notes text is required.")
    return await generate_soap_clinical_note(payload.notes)
