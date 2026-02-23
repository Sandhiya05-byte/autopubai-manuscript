from fastapi import FastAPI, UploadFile, File, Form, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from manuscript_parser import ManuscriptParser
from ai_layer import AISemanticLayer
from formatter import ManuscriptFormatter
import os
import shutil

app = FastAPI(title="AI Manuscript Formatter API")

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
OUTPUT_DIR = os.getenv("OUTPUT_DIR", "outputs")
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ai_layer = AISemanticLayer()

@app.get("/")
async def root():
    return {
        "status": "online",
        "message": "AI Manuscript Formatter API is running",
        "endpoints": ["/process", "/download/{filename}", "/favicon.ico"]
    }

@app.get("/favicon.ico", include_in_schema=False)
async def favicon():
    return Response(status_code=204)

@app.post("/process")
async def process_manuscript(file: UploadFile = File(...), template: str = Form("IEEE")):
    temp_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # 1. Parse
    parser = ManuscriptParser(temp_path)
    raw_text = parser.get_raw_text()
    structure = parser.parse()
    
    # 2. AI Semantic Extraction
    metadata = await ai_layer.classify_sections(raw_text)
    
    # Tag sections in structure for reliable translation/formatting
    sections = metadata.get("sections", [])
    for idx, sec in enumerate(sections):
        marker = sec.get("start_text_match", "").lower()[:30]
        if marker:
            for p in structure:
                if marker in p["text"].lower():
                    p["section_idx"] = idx
                    break

    # 3. Format
    output_filename = f"formatted_{file.filename}"
    output_path = os.path.join(UPLOAD_DIR, output_filename) # Use UPLOAD_DIR for intermediate? No, OUTPUT_DIR
    output_path = os.path.join(OUTPUT_DIR, output_filename)
    
    formatter = ManuscriptFormatter(metadata, structure, template)
    formatter.format()
    formatter.save(output_path)
    
    return {
        "message": "Processing complete",
        "download_url": f"/download/{output_filename}",
        "metadata": metadata,
        "content": structure
    }

@app.post("/plagiarism")
async def check_plagiarism(file: UploadFile = File(...)):
    temp_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    parser = ManuscriptParser(temp_path)
    raw_text = parser.get_raw_text()
    
    analysis = await ai_layer.analyze_plagiarism(raw_text)
    
    return analysis

@app.post("/translate")
async def translate_metadata(data: dict):
    metadata = data.get("metadata")
    content = data.get("content", [])
    target_lang = data.get("target_language", "English")
    template = data.get("template", "IEEE")
    filename = data.get("filename", "manuscript.docx")
    
    if not metadata:
        return {"error": "Metadata is required"}
        
    translated_metadata = await ai_layer.translate_metadata(metadata, target_lang)
    translated_content = await ai_layer.translate_paragraphs(content, target_lang)
    
    # Regenerate the DOCX with full translated content
    output_filename = f"translated_{target_lang}_{filename}"
    output_path = os.path.join(OUTPUT_DIR, output_filename)
    
    formatter = ManuscriptFormatter(translated_metadata, translated_content, template, language=target_lang)
    formatter.format()
    formatter.save(output_path)
    
    return {
        "metadata": translated_metadata,
        "content": translated_content,
        "is_simulated": translated_metadata.get("_simulated", False),
        "download_url": f"/download/{output_filename}"
    }

@app.get("/download/{filename}")
async def download_file(filename: str):
    file_path = os.path.join(OUTPUT_DIR, filename)
    return FileResponse(file_path, media_type='application/vnd.openxmlformats-officedocument.wordprocessingml.document', filename=filename)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
