import pytesseract
from PIL import Image

def extract_text(image_path):

    image = Image.open(image_path).convert("RGB")

    extracted_text = pytesseract.image_to_string(
        image,
        lang="eng"
    )

    return extracted_text.strip()