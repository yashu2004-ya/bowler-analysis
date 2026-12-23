import os
import uuid
import shutil
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse, Response
from typing import Optional, Dict, Any
from app.core.config import settings
from app.schemas.analysis import (
    VideoUploadResponse,
    FullAnalysisResult,
    AIQuestionRequest,
    AIQuestionResponse,
    PhaseMarkers
)
from app.services.video_processor import (
    process_bowling_video,
    get_frame_image_bytes,
    recalculate_analysis_with_phases,
    get_analysis_landmarks
)
from app.services.ai_service import answer_ai_question
from app.services.report_generator import generate_pdf_report
from app.services.database_service import save_analysis, get_analysis, list_analyses, delete_analysis

router = APIRouter()

@router.post("/upload", response_model=VideoUploadResponse)
async def upload_video(
    file: UploadFile = File(...),
    bowler_name: Optional[str] = Form("Bowler"),
    age: Optional[int] = Form(None),
    bowling_arm: Optional[str] = Form("Right"),
    camera_angle: Optional[str] = Form("Side View")
):
    """Handles video file upload, generates analysis_id, and validates file extension."""
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".mp4", ".mov", ".avi", ".mkv"]:
        raise HTTPException(status_code=400, detail="Unsupported video format. Please upload MP4, MOV, or AVI.")

    analysis_id = str(uuid.uuid4())[:8]
    save_filename = f"{analysis_id}_{file.filename}"
    save_path = os.path.join(settings.UPLOADS_DIR, save_filename)

    with open(save_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Process video immediately or in background
    analysis_data = process_bowling_video(
        video_path=save_path,
        analysis_id=analysis_id,
        bowler_name=bowler_name,
        age=age,
        bowling_arm=bowling_arm,
        camera_angle=camera_angle
    )

    # Generate PDF report
    generate_pdf_report(analysis_data)

    # Persist in DB
    save_analysis(analysis_id, analysis_data)

    return VideoUploadResponse(
        analysis_id=analysis_id,
        filename=file.filename,
        duration_sec=analysis_data["duration_sec"],
        fps=analysis_data["fps"],
        total_frames=analysis_data["total_frames"],
        resolution="HD",
        video_url=analysis_data["original_video_url"]
    )

@router.get("/analysis/{analysis_id}", response_model=FullAnalysisResult)
async def get_analysis_result(analysis_id: str):
    """Retrieves full analysis results, measurements, risk screening, and AI coaching data."""
    data = get_analysis(analysis_id)
    if not data:
        raise HTTPException(status_code=404, detail="Analysis session not found.")
    return data

@router.get("/analysis/{analysis_id}/frame/{frame_idx}")
async def get_frame_snapshot(analysis_id: str, frame_idx: int):
    """Returns a specific frame preview image (with skeleton overlay) as JPEG."""
    data = get_analysis(analysis_id)
    if not data:
        raise HTTPException(status_code=404, detail="Analysis session not found.")
    
    img_bytes = get_frame_image_bytes(data, frame_idx)
    if not img_bytes:
        raise HTTPException(status_code=404, detail="Frame not available.")
    
    return Response(content=img_bytes, media_type="image/jpeg")

@router.get("/analysis/{analysis_id}/landmarks")
async def get_analysis_pose_landmarks(analysis_id: str):
    """Returns per-frame normalized pose landmarks for Risk Detection zoom & region tracking."""
    data = get_analysis(analysis_id)
    if not data:
        raise HTTPException(status_code=404, detail="Analysis session not found.")
    return get_analysis_landmarks(data)

@router.put("/analysis/{analysis_id}/phases", response_model=FullAnalysisResult)
async def update_phase_markers(analysis_id: str, phases: PhaseMarkers):
    """Allows manual fine-tuning and confirmation of bowling phase frame numbers."""
    data = get_analysis(analysis_id)
    if not data:
        raise HTTPException(status_code=404, detail="Analysis session not found.")
    
    updated_data = recalculate_analysis_with_phases(data, phases.dict())
    # Re-generate PDF and update DB
    generate_pdf_report(updated_data)
    save_analysis(analysis_id, updated_data)
    return updated_data

@router.post("/analysis/question", response_model=AIQuestionResponse)
async def ask_analysis_question(req: AIQuestionRequest):
    """Contextual Q&A regarding current bowling analysis using Gemini AI."""
    data = get_analysis(req.analysis_id)
    if not data:
        raise HTTPException(status_code=404, detail="Analysis session not found.")
    
    res = answer_ai_question(data, req.question)
    return AIQuestionResponse(
        question=req.question,
        answer=res["answer"],
        source=res["source"]
    )

@router.get("/reports/{analysis_id}.pdf")
async def download_report(analysis_id: str):
    """Downloads the generated PDF report."""
    pdf_path = os.path.join(settings.REPORTS_DIR, f"{analysis_id}.pdf")
    if not os.path.exists(pdf_path):
        data = get_analysis(analysis_id)
        if data:
            generate_pdf_report(data)
        else:
            raise HTTPException(status_code=404, detail="Report not found.")
            
    return FileResponse(
        pdf_path,
        media_type="application/pdf",
        filename=f"PaceGuard_Analysis_{analysis_id}.pdf"
    )

@router.delete("/analysis/{analysis_id}")
async def remove_analysis(analysis_id: str):
    """Deletes analysis session and associated files."""
    deleted = delete_analysis(analysis_id)
    return {"success": deleted, "message": "Analysis session deleted."}
