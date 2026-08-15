import pytesseract
from PIL import Image
from pdf2image import convert_from_path
POPPLER_PATH = r"C:\Users\sivan\Downloads\Release-26.02.0-0\poppler-26.02.0\Library\bin"

pytesseract.pytesseract.tesseract_cmd = (
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)

def extract_text_from_image(image_path):
    image = Image.open(image_path)
    text = pytesseract.image_to_string(image)
    return text

def convert_pdf_to_images(pdf_path):
    images = convert_from_path(
        pdf_path,
        poppler_path=POPPLER_PATH
    )

    return images

def extract_text_from_pdf(pdf_path):
    images = convert_pdf_to_images(pdf_path)

    extracted_text = []

    for image in images:
        text = pytesseract.image_to_string(image)
        extracted_text.append(text)

    return "\n".join(extracted_text)