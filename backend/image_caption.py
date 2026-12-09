import os
import mimetypes
from google import genai
from google.genai import types


def generate_caption(image_path):

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise RuntimeError("Gemini API key is missing.")

    try:
        client = genai.Client(api_key=api_key)

        mime_type, _ = mimetypes.guess_type(image_path)

        if not mime_type:
            mime_type = "image/jpeg"

        with open(image_path, "rb") as image_file:
            image_bytes = image_file.read()

        response = client.models.generate_content(
            model="gemini-3.8-flash",
            contents=[
                types.Part.from_bytes(
                    data=image_bytes,
                    mime_type=mime_type
                ),
                "Describe this image clearly and accurately for a visually impaired person."
            ]
        )

        if not response.text:
            raise RuntimeError("Gemini returned an empty response.")

        return response.text.strip()

    except Exception as e:
        raise RuntimeError(f"Gemini image captioning failed: {str(e)}")