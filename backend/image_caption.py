import os
from huggingface_hub import InferenceClient

# Connect to Hugging Face
HF_TOKEN = os.getenv("HF_TOKEN")

client = InferenceClient(
    provider="hf-inference",
    api_key=HF_TOKEN
)

MODEL_NAME = "Salesforce/blip-image-captioning-base"


def generate_caption(image_path):

    if not HF_TOKEN:
        raise RuntimeError("Hugging Face API token is not configured.")

    try:
        caption = client.image_to_text(
            image=image_path,
            model=MODEL_NAME
        )

        return caption.generated_text

    except Exception as e:
        raise RuntimeError(f"Image captioning failed: {str(e)}")