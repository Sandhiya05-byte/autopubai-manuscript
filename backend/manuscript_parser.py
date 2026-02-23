from docx import Document
import json

class ManuscriptParser:
    def __init__(self, file_path):
        self.file_path = file_path
        self.document = Document(file_path)
    
    def parse(self):
        """Extracts paragraphs and basic formatting metadata."""
        content = []
        for i, para in enumerate(self.document.paragraphs):
            if not para.text.strip():
                continue
                
            item = {
                "id": i,
                "text": para.text.strip(),
                "style": para.style.name,
                "is_bold": any(run.bold for run in para.runs),
                "is_italic": any(run.italic for run in para.runs),
                "font_size": self._get_font_size(para)
            }
            content.append(item)
        return content

    def _get_font_size(self, para):
        for run in para.runs:
            if run.font.size:
                return run.font.size.pt
        return None

    def get_raw_text(self):
        return "\n".join([p.text for p in self.document.paragraphs if p.text.strip()])

if __name__ == "__main__":
    # Test stub
    pass
