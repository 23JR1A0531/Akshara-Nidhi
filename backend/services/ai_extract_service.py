import json
import re

from google import genai
from google.genai import types
from config import Config


GEMINI_MODEL = "gemini-3.5-flash-lite"


def _get_client():
    if not Config.GEMINI_API_KEY:
        raise RuntimeError(
            "GEMINI_API_KEY is not configured"
        )

    return genai.Client(
        api_key=Config.GEMINI_API_KEY
    )


def _clean_json_response(text):
    """
    Removes accidental markdown code fences
    and converts Gemini's response into JSON.
    """

    if not text:
        raise ValueError(
            "Gemini returned an empty response"
        )

    text = text.strip()

    if text.startswith("```"):
        text = re.sub(
            r"^```(?:json)?\s*",
            "",
            text,
            flags=re.IGNORECASE
        )

        text = re.sub(
            r"\s*```$",
            "",
            text
        )

    return json.loads(text)


def extract_requested_fields(text, requested_fields):
    """
    Manual-field mode.

    The user provides the fields they want.
    Gemini extracts only those fields from
    the certificate text.
    """

    if not text or not text.strip():
        raise ValueError(
            "No OCR text available for extraction"
        )

    if not requested_fields:
        raise ValueError(
            "At least one requested field is required"
        )

    cleaned_fields = []

    for field in requested_fields:
        field = str(field).strip()

        if field and field not in cleaned_fields:
            cleaned_fields.append(field)

    if not cleaned_fields:
        raise ValueError(
            "Requested fields cannot be empty"
        )

    fields_json = json.dumps(
        cleaned_fields,
        ensure_ascii=False
    )

    prompt = f"""
You are the structured-data extraction engine for Akshara Nidhi.

You are given OCR text extracted from a certificate.

The user has explicitly requested these fields:

{fields_json}

Your task:

1. Extract ONLY the requested fields.
2. Do not create additional fields.
3. Do not return explanations.
4. Do not return paragraphs.
5. Do not copy unrelated certificate text.
6. Preserve the actual value found in the certificate.
7. If a requested field is not available, return null.
8. Return valid JSON only.
9. Use the exact requested field names as JSON keys.

OCR TEXT:
----------------
{text}
----------------
"""

    client = _get_client()

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0
        )
    )

    result = _clean_json_response(
        response.text
    )

    if not isinstance(result, dict):
        raise ValueError(
            "Gemini returned invalid field data"
        )

    return result


def extract_all_meaningful_fields(text):
    """
    AI automatic mode.

    Gemini identifies meaningful structured
    information available in the certificate.
    """

    if not text or not text.strip():
        raise ValueError(
            "No OCR text available for extraction"
        )

    prompt = f"""
You are the intelligent certificate-data extraction engine
for the Akshara Nidhi certificate management system.

The following text was extracted from a certificate using OCR.

Your job is to identify ALL meaningful, specific,
structured certificate information present in the text.

IMPORTANT:

- The certificate can be ANY type:
  student certificate,
  faculty development programme certificate,
  participation certificate,
  achievement certificate,
  internship certificate,
  workshop certificate,
  training certificate,
  course certificate,
  competition certificate,
  award certificate,
  conference certificate,
  or any other certificate.

- Do NOT assume a fixed certificate format.
- Do NOT assume fixed field names.
- Understand the meaning and structure of the certificate.
- Identify useful specific fields such as:
  person name, roll number, certificate number,
  registration number, course name, programme name,
  event name, organisation, institution, date,
  duration, score, grade, percentage, award,
  achievement, participation type, designation,
  department, venue, issue date, validity,
  trainer, issuer, etc.
- Only include a field when the certificate actually
  contains a meaningful value for it.
- Do NOT invent information.
- Do NOT include generic paragraphs.
- Do NOT include motivational text.
- Do NOT include signatures as fields unless they
  clearly represent a named role/person.
- Do NOT include decorative text.
- Do NOT include the entire certificate text.
- Extract concise field values only.
- Use clear human-readable field names.
- Return JSON only.
- The JSON must be a flat object.
- If the same information appears multiple times,
  keep the clearest value.

Example style:

{{
  "student_name": "Sivani Karpurapu",
  "roll_number": "23JR1A0531",
  "programme_name": "Faculty Development Programme",
  "organizing_institution": "ABC Institute",
  "participation_type": "Participant",
  "issue_date": "15 August 2026"
}}

But DO NOT limit yourself to these example fields.
Choose fields according to the actual certificate.

OCR TEXT:
----------------
{text}
----------------
"""

    client = _get_client()

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0
        )
    )

    result = _clean_json_response(
        response.text
    )

    if not isinstance(result, dict):
        raise ValueError(
            "Gemini returned invalid automatic extraction data"
        )

    return result
