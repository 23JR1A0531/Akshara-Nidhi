import re


def extract_certificate_data(text):
    data = {
        "name": None,
        "course": None,
        "score": None,
        "roll_number": None,
        "date": None
    }

    name_match = re.search(
        r"This certificate is awarded to\s+([A-Z][A-Z\s]+)",
        text
    )

    if name_match:
        data["name"] = name_match.group(1).strip()

    course_match = re.search(
        r"for successfully completing the course\s+(.+?)(?:\n|with a consolidated score)",
        text,
        re.IGNORECASE | re.DOTALL
    )

    if course_match:
        data["course"] = course_match.group(1).strip()

    score_match = re.search(
        r"consolidated score of\s+(\d+(?:\.\d+)?)\s*%",
        text,
        re.IGNORECASE
    )

    if score_match:
        data["score"] = score_match.group(1) + "%"

    roll_match = re.search(
        r"Roll No:\s*([A-Za-z0-9]+)",
        text,
        re.IGNORECASE
    )

    if roll_match:
        data["roll_number"] = roll_match.group(1).strip()

    date_match = re.search(
    r"\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s*[-–]\s*(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}\b",
    text,
    re.IGNORECASE
)

    if date_match:
        data["date"] = date_match.group(0).strip()

    return data