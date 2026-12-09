from fastapi import FastAPI, UploadFile, File
from backend.image_caption import generate_caption
from backend.ocr import extract_text
import shutil
import os
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="AI for Digital Accessibility",
    description="AI-powered accessibility application",
    version="1.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)


@app.get("/")
def home():
    return {"message": "AI for Digital Accessibility is running!"}


@app.post("/describe-image")
async def describe_image(file: UploadFile = File(...)):

    image_path = f"uploads/{file.filename}"

    with open(image_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    caption = generate_caption(image_path)

    return {
        "filename": file.filename,
        "description": caption
    }


@app.post("/extract-text")
async def extract_image_text(file: UploadFile = File(...)):

    image_path = f"uploads/{file.filename}"

    with open(image_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    text = extract_text(image_path)

    return {
        "filename": file.filename,
        "extracted_text": text
    }