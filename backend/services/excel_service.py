from openpyxl import Workbook
import json


# ==========================================
# Fixed System Fields
# ==========================================

FIXED_HEADERS = [
    "ID",
    "Project ID",
    "Student Name",
    "Course Name",
    "Score",
    "Certificate Date",
    "Roll Number",
    "Certificate Type",
    "File Name",
    "Processing Status",
    "Uploaded By",
    "Uploaded At"
]


# ==========================================
# Dynamic Field Aliases
# ==========================================

FIELD_ALIASES = {

    "Student Name": {
        "name",
        "Name",
        "student_name",
        "student name",
        "recipient_name",
        "recipient name",
        "participant_name",
        "participant name"
    },

    "Course Name": {
        "course",
        "Course",
        "course_name",
        "course name",
        "programme_name",
        "programme name",
        "program_name",
        "program name"
    },

    "Score": {
        "score",
        "Score",
        "percentage",
        "Percentage",
        "marks",
        "Marks",
        "consolidated_score",
        "consolidated score"
    },

    "Certificate Date": {
        "date",
        "Date",
        "certificate_date",
        "certificate date",
        "issue_date",
        "issue date"
    },

    "Roll Number": {
        "roll_number",
        "roll number",
        "Roll Number",
        "roll_no",
        "Roll No",
        "registration_number",
        "registration number"
    },

    "Certificate Type": {
        "certificate_type",
        "certificate type",
        "Certificate Type"
    }
}


# ==========================================
# Parse JSON
# ==========================================

def parse_extracted_data(extracted_data):
    """
    Convert extracted_data from MySQL JSON/string
    into a Python dictionary.
    """

    if extracted_data is None:
        return {}

    if isinstance(extracted_data, dict):
        return extracted_data

    if isinstance(extracted_data, str):

        try:

            data = json.loads(
                extracted_data
            )

            if isinstance(data, dict):
                return data

        except (
            json.JSONDecodeError,
            TypeError
        ):
            pass

    return {}


# ==========================================
# Find Fixed Header For Dynamic Field
# ==========================================

def get_fixed_header_for_field(field_name):
    """
    Determine whether a dynamic field is already
    represented by one of the fixed Excel columns.
    """

    normalized = str(
        field_name
    ).strip().lower()

    for fixed_header, aliases in FIELD_ALIASES.items():

        normalized_aliases = {
            str(alias).strip().lower()
            for alias in aliases
        }

        if normalized in normalized_aliases:
            return fixed_header

    return None


# ==========================================
# Find Value For Fixed Field
# ==========================================

def get_dynamic_value(
    extracted_data,
    fixed_header
):
    """
    Find the value of a fixed field from
    Gemini/manual dynamic extraction data.
    """

    aliases = FIELD_ALIASES.get(
        fixed_header,
        set()
    )

    for key, value in extracted_data.items():

        normalized_key = str(
            key
        ).strip().lower()

        normalized_aliases = {
            str(alias).strip().lower()
            for alias in aliases
        }

        if normalized_key in normalized_aliases:

            if value is not None:
                return value

    return None


# ==========================================
# Create Excel
# ==========================================

def create_certificates_excel(
    certificates,
    output_path
):
    """
    Create Excel with:

    1. Existing fixed system fields
    2. Dynamic certificate-specific fields

    Equivalent dynamic fields are merged into
    existing fixed columns to avoid duplicates.
    """

    workbook = Workbook()

    sheet = workbook.active

    sheet.title = "Certificates"

    # ======================================
    # Discover Dynamic Fields
    # ======================================

    dynamic_fields = []

    for certificate in certificates:

        extracted_data = parse_extracted_data(
            certificate.get(
                "extracted_data"
            )
        )

        for field_name in extracted_data.keys():

            fixed_header = get_fixed_header_for_field(
                field_name
            )

            # Already represented by a fixed
            # column → don't create another one.
            if fixed_header:
                continue

            if field_name not in dynamic_fields:

                dynamic_fields.append(
                    field_name
                )

    # ======================================
    # Final Headers
    # ======================================

    headers = (
        FIXED_HEADERS
        + dynamic_fields
    )

    sheet.append(headers)

    # ======================================
    # Rows
    # ======================================

    for certificate in certificates:

        extracted_data = parse_extracted_data(
            certificate.get(
                "extracted_data"
            )
        )

        # ----------------------------------
        # Fixed Columns
        # ----------------------------------

        student_name = (
            certificate.get(
                "student_name"
            )
            or get_dynamic_value(
                extracted_data,
                "Student Name"
            )
        )

        course_name = (
            certificate.get(
                "course_name"
            )
            or get_dynamic_value(
                extracted_data,
                "Course Name"
            )
        )

        score = (
            certificate.get(
                "score"
            )
            or get_dynamic_value(
                extracted_data,
                "Score"
            )
        )

        certificate_date = (
            certificate.get(
                "certificate_date"
            )
            or get_dynamic_value(
                extracted_data,
                "Certificate Date"
            )
        )

        roll_number = (
            certificate.get(
                "roll_number"
            )
            or get_dynamic_value(
                extracted_data,
                "Roll Number"
            )
        )

        certificate_type = (
            certificate.get(
                "certificate_type"
            )
            or get_dynamic_value(
                extracted_data,
                "Certificate Type"
            )
        )

        row = [
            certificate.get("id"),
            certificate.get("project_id"),
            student_name,
            course_name,
            score,
            certificate_date,
            roll_number,
            certificate_type,
            certificate.get("file_name"),
            certificate.get("processing_status"),
            certificate.get("uploaded_by"),
            certificate.get("uploaded_at")
        ]

        # ----------------------------------
        # Dynamic Fields
        # ----------------------------------

        for field_name in dynamic_fields:

            value = extracted_data.get(
                field_name
            )

            if isinstance(
                value,
                (dict, list)
            ):

                value = json.dumps(
                    value,
                    ensure_ascii=False
                )

            row.append(value)

        sheet.append(row)

    # ======================================
    # Column Width
    # ======================================

    for column_cells in sheet.columns:

        max_length = 0

        column_letter = (
            column_cells[0].column_letter
        )

        for cell in column_cells:

            try:

                cell_length = len(
                    str(cell.value)
                )

                if cell_length > max_length:
                    max_length = cell_length

            except Exception:
                pass

        sheet.column_dimensions[
            column_letter
        ].width = min(
            max(
                max_length + 2,
                12
            ),
            40
        )

    # ======================================
    # Save
    # ======================================

    workbook.save(
        output_path
    )