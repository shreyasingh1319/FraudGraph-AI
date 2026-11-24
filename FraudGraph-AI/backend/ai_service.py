
import os
from dotenv import load_dotenv
from google import genai

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key) if api_key else None


def fallback_explanation(complaint_id, similar_cases):
    if not similar_cases:
        return "No similar complaints were found."

    lines = [
        f"Investigation summary for complaint {complaint_id}:",
        "",
        f"Found {len(similar_cases)} similar complaint(s)."
    ]

    for case in similar_cases:
        lines.append(
            f"- Complaint {case['similar_complaint_id']} "
            f"({case['complaint_type']}) shares "
            f"{case['shared_count']} identifier(s)."
        )

        for entity in case["shared_entities"]:
            lines.append(
                f"  Shared {entity['entity_type']}: {entity['entity_id']}"
            )

    lines.extend([
        "",
        "Why this needs review:",
        "Shared identifiers across complaints may indicate a connection "
        "that deserves further investigation.",
        "",
        "Important: Shared identifiers alone do not prove fraud or guilt. "
        "Further verification is required."
    ])

    return "\n".join(lines)


def explain_similar_cases(complaint_id, similar_cases):
    if not similar_cases:
        return "No similar complaints were found."

    if not client:
        return fallback_explanation(complaint_id, similar_cases)

    prompt = f"""
    You are an AI assistant for a financial fraud investigation platform.

    Explain these complaint connections in simple English.

    Complaint ID: {complaint_id}
    Similar complaints: {similar_cases}

    Include:
    1. Which complaints are connected.
    2. Which identifiers are shared.
    3. Why these connections may need investigation.
    4. A reminder that shared identifiers alone do not prove fraud.

    Do not claim that anyone is guilty.
    Keep the explanation short and clear.
    """

    try:
        response = client.models.generate_content(
            model="gemini-3.8-flash",
            contents=prompt
        )

        if response.text:
            return response.text

        return fallback_explanation(complaint_id, similar_cases)

    except Exception:
        return fallback_explanation(complaint_id, similar_cases)
