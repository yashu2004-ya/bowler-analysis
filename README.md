# PaceGuard — AI-Powered Cricket Fast Bowling Analysis Platform

> **Tagline:** Bowl Better. Stay Strong.  
> **Brand Palette:** Cloud White (`#F8FAFC`), Pure White (`#FFFFFF`), Soft Mint (`#E8F5EE`), Emerald Green (`#047857`), Deep Forest Green (`#064E3B`).

---

## 🏏 Overview

**PaceGuard** is a commercial-grade, AI-powered cricket fast bowling analysis and injury risk screening platform. Designed for fast bowlers, cricket coaches, and academies, PaceGuard uses computer vision and generative AI (Google Gemini) to analyze bowling technique from ordinary 2D video, calculate biomechanical joint angles, detect high-risk movement patterns, and produce professional PDF performance reports.

---

## 🌟 Key Features

1. **Light-Themed Commercial Design:** Sophisticated white, soft mint, and emerald green design system inspired by commercial sports technology platforms.
2. **Computer Vision Kinematics:** 33 anatomical landmarks tracked frame-by-frame via MediaPipe Pose and OpenCV.
3. **5-Phase Delivery Partitioning:** Automatic segmentation into Run-up, Back Foot Contact (BFC), Front Foot Contact (FFC), Ball Release, and Follow-through.
4. **Biomechanical Risk Screening:** Objective, transparent rules screening front knee brace collapsing (<140°), lateral trunk tilt (>35°), bowling elbow extension, and landing stability.
5. **Google Gemini Coaching Integration:** Generates practical coaching advice, prioritized drills, and interactive contextual Q&A in simple, non-medical English.
6. **Downloadable PDF Reports:** Professional ReportLab-generated reports ready to share with team coaches and physiotherapists.
7. **Complete 7-Page Architecture:** Home, Video Analysis, Risk Detection, AI Recommendations, Reports, About PaceGuard, and FAQs.

---

## 🚀 Quick Start (Windows)

### Prerequisites
- Python 3.11+
- Node.js 18+ and npm

### One-Click Startup
Run the included PowerShell startup script:
```powershell
.\start.ps1
```

Or start the backend and frontend separately:

#### 1. Backend (FastAPI)
```powershell
$env:PYTHONPATH = "D:\BOWLER_ANALYSIS_PROJECT\backend"
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
API runs at: `http://127.0.0.1:8000`  
Interactive API Docs (Swagger): `http://127.0.0.1:8000/docs`

#### 2. Frontend (React + Vite + Tailwind CSS)
```powershell
cd frontend
npm run dev
```
Website opens at: `http://localhost:5173`

---

## 🛡️ Medical Disclaimer
PaceGuard is an educational sports technology tool designed for technique analysis and injury risk screening. It does not provide medical diagnoses or guarantee injury prevention. If experiencing pain or discomfort, consult a qualified sports physician or physiotherapist.
