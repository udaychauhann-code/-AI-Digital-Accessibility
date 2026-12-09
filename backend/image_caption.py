import os
import base64
import mimetypes
from huggingface_hub import InferenceClient

HF_TOKEN = os.getenv("HF_TOKEN")

client = InferenceClient(
    provider="auto",
    api_key=HF_TOKEN
)

MODEL_NAME = "Qwen/Qwen3.5-9B"


def generate_caption(image_path):

    if not HF_TOKEN:
        raise RuntimeError("Hugging Face API token is not configured.")

    try:
        mime_type = mimetypes.guess_type(image_path)[0] or "image/jpeg"

        with open(image_path, "rb") as image_file:
            image_data = base64.b64encode(
                image_file.read()
            ).decode("utf-8")

        image_url = f"data:{mime_type};base64,{image_data}"

        response = client.chat_completion(
            model=MODEL_NAME,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": "Describe this image clearly in simple language for a visually impaired person."
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": image_url
                            }
                        }
                    ]
                }
            ],
            max_tokens=120
        )

        return response.choices[0].message.content

    except Exception as e:
        raise RuntimeError(f"Image captioning failed: {str(e)}")