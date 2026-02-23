from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
import os

class ManuscriptFormatter:
    LOCALIZED_LABELS = {
        "ENGLISH": {
            "abstract": "Abstract—",
            "keywords": "Keywords—",
            "references": "REFERENCES"
        },
        "HINDI": {
            "abstract": "सारांश—",
            "keywords": "कीवर्ड—",
            "references": "संदर्भ"
        },
        "TAMIL": {
            "abstract": "சுருக்கம்—",
            "keywords": "முக்கிய வார்த்தைகள்—",
            "references": "குறிப்புகள்"
        }
    }

    def __init__(self, metadata, content, template_name="IEEE", language="English"):
        self.metadata = metadata
        self.content = content  # This is the list of dicts from ManuscriptParser
        self.template_name = template_name.upper()
        self.language = language.upper()
        self.labels = self.LOCALIZED_LABELS.get(self.language, self.LOCALIZED_LABELS["ENGLISH"])
        self.doc = Document()
        self._setup_styles()

    def _setup_styles(self):
        """Sets up default styles for the document."""
        section = self.doc.sections[0]
        # Standard IEEE Margins
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(0.625)
        section.right_margin = Inches(0.625)

        style = self.doc.styles['Normal']
        font = style.font
        font.name = 'Times New Roman'
        font.size = Pt(10) if self.template_name == "IEEE" else Pt(12)
        style.paragraph_format.line_spacing = 1.0
        style.paragraph_format.space_after = Pt(0)
        style.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

    def format(self):
        """Builds the document focusing on professional IEEE Journal/Conference style."""
        
        # 1. Title
        title_text = self.metadata.get("title", "UNTITLED").upper()
        p_title = self.doc.add_paragraph()
        p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_title.paragraph_format.space_before = Pt(24)
        p_title.paragraph_format.space_after = Pt(12)
        run = p_title.add_run(title_text)
        run.bold = True
        run.font.size = Pt(24)
        
        # 2. Authors
        authors = self.metadata.get("authors", [])
        if authors:
            # Group authors by affiliation to keep it neat
            affiliations = {}
            for auth in authors:
                aff = auth.get("affiliation", "Independent")
                if aff not in affiliations:
                    affiliations[aff] = []
                affiliations[aff].append(auth.get("name", "Author"))
            
            for aff, names in affiliations.items():
                p_auth = self.doc.add_paragraph()
                p_auth.alignment = WD_ALIGN_PARAGRAPH.CENTER
                names_text = ", ".join(names)
                run = p_auth.add_run(names_text)
                run.font.size = Pt(12)
                
                p_aff = self.doc.add_paragraph()
                p_aff.alignment = WD_ALIGN_PARAGRAPH.CENTER
                p_aff.paragraph_format.space_after = Pt(12)
                aff_run = p_aff.add_run(aff)
                aff_run.font.size = Pt(10)
                aff_run.italic = True

        # 3. Abstract & Keywords
        self.doc.add_paragraph() # Spacer
        abs_p = self.doc.add_paragraph()
        abs_p.paragraph_format.left_indent = Inches(0.2)
        abs_p.paragraph_format.right_indent = Inches(0.2)
        
        label_run = abs_p.add_run(self.labels["abstract"])
        label_run.bold = True
        label_run.italic = True
        abs_p.add_run(self.metadata.get("abstract", "").strip()).italic = True

        keywords = self.metadata.get("keywords", [])
        if keywords:
            kw_p = self.doc.add_paragraph()
            kw_p.paragraph_format.left_indent = Inches(0.2)
            kw_p.paragraph_format.right_indent = Inches(0.2)
            kw_label = kw_p.add_run(self.labels["keywords"])
            kw_label.bold = True
            kw_label.italic = True
            kw_p.add_run(", ".join(keywords)).italic = True

        # 4. Two-Column Body Transition
        if self.template_name == "IEEE":
            new_section = self.doc.add_section(WD_SECTION.CONTINUOUS)
            sect_pr = new_section._sectPr
            cols = sect_pr.xpath('./w:cols')[0]
            cols.set('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}num', '2')
            cols.set('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}space', '0.25in')

        # 5. Semantic Body Extraction
        sections = self.metadata.get("sections", [])
        roman_numerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"]
        
        if not self.content and sections:
            # Case for translated metadata where we only have the section bodies
            l1_count = 0
            l2_count = 0
            for idx, sec in enumerate(sections):
                level = sec.get("level", 1)
                h_text = sec["heading"]
                body_text = sec.get("body", "")
                
                h_para = self.doc.add_paragraph()
                h_para.paragraph_format.space_before = Pt(12)
                h_para.paragraph_format.space_after = Pt(6)
                
                if level == 1:
                    l1_count += 1
                    l2_count = 0
                    prefix = f"{roman_numerals[l1_count-1]}. " if l1_count <= len(roman_numerals) else f"{l1_count}. "
                    run = h_para.add_run((prefix + h_text).upper())
                    run.bold = True
                    h_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
                else:
                    l2_count += 1
                    prefix = f"{chr(64 + l2_count)}. " 
                    run = h_para.add_run(prefix + h_text)
                    run.italic = True
                    h_para.alignment = WD_ALIGN_PARAGRAPH.LEFT

                if body_text:
                    p = self.doc.add_paragraph(body_text)
                    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
                    p.paragraph_format.first_line_indent = Inches(0.15)
        else:
            # Standard One-Pass Logic for original content
            markers = {}
            for idx, sec in enumerate(sections):
                markers[sec.get("start_text_match", "").lower()[:30]] = idx

            current_sec_idx = -1
            l1_count = 0
            l2_count = 0
            
            raw_paragraphs = [c for c in self.content] # Now a list of dicts
            
            for p_item in raw_paragraphs:
                p_text = p_item["text"]
                found_idx = p_item.get("section_idx", -1)
                
                # Fallback to text matching if section_idx isn't tagged
                if found_idx == -1:
                    p_text_lower = p_text.lower()
                    for m_key, m_idx in markers.items():
                        if m_key and m_key in p_text_lower:
                            found_idx = m_idx
                            break
                
                if found_idx != -1:
                    current_sec_idx = found_idx
                    sec = sections[current_sec_idx]
                    level = sec.get("level", 1)
                    h_text = sec["heading"]
                    
                    h_para = self.doc.add_paragraph()
                    h_para.paragraph_format.space_before = Pt(12)
                    h_para.paragraph_format.space_after = Pt(6)
                    
                    if level == 1:
                        l1_count += 1
                        l2_count = 0 
                        prefix = f"{roman_numerals[l1_count-1]}. " if l1_count <= len(roman_numerals) else f"{l1_count}. "
                        run = h_para.add_run((prefix + h_text).upper())
                        run.bold = True
                        h_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
                    else:
                        l2_count += 1
                        prefix = f"{chr(64 + l2_count)}. " 
                        run = h_para.add_run(prefix + h_text)
                        run.italic = True
                        h_para.alignment = WD_ALIGN_PARAGRAPH.LEFT

                p = self.doc.add_paragraph(p_text)
                p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
                if current_sec_idx != -1:
                    p.paragraph_format.first_line_indent = Inches(0.15)

        # 6. References
        self.doc.add_paragraph() # Spacer
        ref_h = self.doc.add_paragraph(self.labels["references"])
        ref_h.alignment = WD_ALIGN_PARAGRAPH.CENTER
        ref_h.paragraph_format.space_before = Pt(18)
        ref_h.paragraph_format.space_after = Pt(12)
        ref_h_run = ref_h.add_run()
        ref_h_run.bold = True
        
        for i, ref in enumerate(self.metadata.get("references", [])):
            # Ensure numbering [1], [2], etc.
            ref_text = ref.strip()
            if not (ref_text.startswith("[") and "]" in ref_text[:5]):
                ref_text = f"[{i+1}] {ref_text}"
                
            p_ref = self.doc.add_paragraph(ref_text)
            p_ref.alignment = WD_ALIGN_PARAGRAPH.LEFT
            p_ref.style.font.size = Pt(8)
            p_ref.paragraph_format.left_indent = Inches(0.25)
            p_ref.paragraph_format.first_line_indent = Inches(-0.25)

    def save(self, output_path):
        self.doc.save(output_path)
        return output_path
