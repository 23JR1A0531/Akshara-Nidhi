from openpyxl import Workbook


def create_certificates_excel(certificates, output_path):
    workbook = Workbook()
    sheet = workbook.active

    sheet.title = "Certificates"

    headers = [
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

    sheet.append(headers)

    for certificate in certificates:
        sheet.append([
            certificate.get("id"),
            certificate.get("project_id"),
            certificate.get("student_name"),
            certificate.get("course_name"),
            certificate.get("score"),
            certificate.get("certificate_date"),
            certificate.get("roll_number"),
            certificate.get("certificate_type"),
            certificate.get("file_name"),
            certificate.get("processing_status"),
            certificate.get("uploaded_by"),
            certificate.get("uploaded_at")
        ])

    workbook.save(output_path)