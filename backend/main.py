from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from backend.image_caption import generate_caption
from backend.ocr import extract_text

import shutil
import os
import uuid


app = FastAPI(
    title="AI for Digital Accessibility",
    description="AI-powered accessibility application",
    version="1.0"
)


# CORS Configuration
frontend_url = os.getenv("FRONTEND_URL", "")

allowed_origins = [
    "http://localhost:5173",
]

if frontend_url:
    allowed_origins.extend(
        origin.strip()
        for origin in frontend_url.split(",")
        if origin.strip()
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://accessai-platform.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# Create uploads directory
os.makedirs("uploads", exist_ok=True)


@app.get("/")
def home():
    return {
        "message": "AI for Digital Accessibility is running!"
    }


@app.post("/describe-image")
async def describe_image(file: UploadFile = File(...)):

    image_path = f"uploads/{uuid.uuid4()}_{os.path.basename(file.filename)}"

    try:
        with open(image_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        caption = generate_caption(image_path)

        return {
            "filename": file.filename,
            "description": caption
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        if os.path.exists(image_path):
            os.remove(image_path)


@app.post("/extract-text")
async def extract_image_text(file: UploadFile = File(...)):

    image_path = f"uploads/{uuid.uuid4()}_{os.path.basename(file.filename)}"

    try:
        with open(image_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        text = extract_text(image_path)

        return {
            "filename": file.filename,
            "extracted_text": text
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        if os.path.exists(image_path):
            os.remove(image_path)