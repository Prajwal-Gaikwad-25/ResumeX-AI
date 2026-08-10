import pdfplumber
import docx
import io

class ResumeParser:
    @staticmethod
    def extract_text_from_pdf(file_bytes: bytes) -> str:
        text = ""
        try:
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
        except Exception as e:
            print(f"PDF Parse Error: {e}")
        return text

    @staticmethod
    def extract_text_from_docx(file_bytes: bytes) -> str:
        text = ""
        try:
            doc = docx.Document(io.BytesIO(file_bytes))
            for para in doc.paragraphs:
                text += para.text + "\n"
        except Exception as e:
            print(f"DOCX Parse Error: {e}")
        return text

    @staticmethod
    def extract_text(file_bytes: bytes, filename: str) -> str:
        ext = filename.lower().split('.')[-1]
        if ext == 'pdf':
            return ResumeParser.extract_text_from_pdf(file_bytes)
        elif ext in ['doc', 'docx']:
            return ResumeParser.extract_text_from_docx(file_bytes)
        else:
            # Assuming text file fallback
            try:
                return file_bytes.decode('utf-8')
            except:
                return ""
