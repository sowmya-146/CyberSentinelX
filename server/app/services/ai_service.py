import os
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

api_key = os.getenv("OPENAI_API_KEY")

if not api_key:
    raise RuntimeError("OPENAI_API_KEY is not configured")

client = OpenAI(api_key=api_key)


def test_ai_connection():
    response = client.responses.create(
        model="gpt-5.6-luna",
        input="Reply with exactly: Cyber Sentinel X AI connection successful.",
        store=False
    )

    return response.output_text