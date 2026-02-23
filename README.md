# AutopubAI Manuscript Formatter

This repository contains a FastAPI backend (`backend/`) and a Vite React frontend (`frontend/`) for formatting academic manuscripts.

Quick start (backend):

```powershell
cd backend
python -m pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Quick start (frontend):

```powershell
cd frontend
npm ci
npm run dev
```

Deployment notes:
- Backend start command for Render: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Set `OPENAI_API_KEY` in provider environment variables.
- Mount persistent disk and set `UPLOAD_DIR` and `OUTPUT_DIR` to `/data/uploads` and `/data/outputs` respectively.
