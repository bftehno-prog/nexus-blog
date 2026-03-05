#!/usr/bin/env python3
"""
CV/Resume PDF Generator using ReportLab
"""

import json
import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm, mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT, TA_CENTER

def create_cv(input_file, output_file):
    # Read JSON data
    with open(input_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    personal_info = data.get('personalInfo', {})
    experiences = data.get('experiences', [])
    education = data.get('education', [])
    skills = data.get('skills', [])
    
    # Create PDF
    doc = SimpleDocTemplate(
        output_file,
        pagesize=A4,
        rightMargin=2*cm,
        leftMargin=2*cm,
        topMargin=2*cm,
        bottomMargin=2*cm
    )
    
    # Styles
    styles = getSampleStyleSheet()
    
    # Custom styles
    name_style = ParagraphStyle(
        'NameStyle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#1a1a2e'),
        spaceAfter=10,
        alignment=TA_CENTER
    )
    
    contact_style = ParagraphStyle(
        'ContactStyle',
        parent=styles['Normal'],
        fontSize=10,
        textColor=colors.HexColor('#666666'),
        alignment=TA_CENTER,
        spaceAfter=20
    )
    
    section_style = ParagraphStyle(
        'SectionStyle',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#00d4ff'),
        spaceBefore=15,
        spaceAfter=10,
        borderColor=colors.HexColor('#00d4ff'),
        borderWidth=1,
        borderPadding=5
    )
    
    content_style = ParagraphStyle(
        'ContentStyle',
        parent=styles['Normal'],
        fontSize=11,
        leading=14,
        spaceAfter=5
    )
    
    # Build content
    story = []
    
    # Name
    story.append(Paragraph(personal_info.get('fullName', ''), name_style))
    
    # Contact info
    contact_parts = []
    if personal_info.get('email'):
        contact_parts.append(personal_info['email'])
    if personal_info.get('phone'):
        contact_parts.append(personal_info['phone'])
    if personal_info.get('location'):
        contact_parts.append(personal_info['location'])
    if personal_info.get('website'):
        contact_parts.append(personal_info['website'])
    
    story.append(Paragraph(' | '.join(contact_parts), contact_style))
    
    # Summary
    if personal_info.get('summary'):
        story.append(Paragraph('О СЕБЕ', section_style))
        story.append(Paragraph(personal_info['summary'], content_style))
        story.append(Spacer(1, 10))
    
    # Experience
    if experiences:
        story.append(Paragraph('ОПЫТ РАБОТЫ', section_style))
        for exp in experiences:
            if exp.get('position') or exp.get('company'):
                exp_header = f"<b>{exp.get('position', '')}</b>"
                if exp.get('company'):
                    exp_header += f" — {exp['company']}"
                story.append(Paragraph(exp_header, content_style))
                
                if exp.get('startDate') or exp.get('endDate'):
                    date_str = f"{exp.get('startDate', '')} — {exp.get('endDate', 'по настоящее время')}"
                    story.append(Paragraph(f"<i>{date_str}</i>", content_style))
                
                if exp.get('description'):
                    story.append(Paragraph(exp['description'], content_style))
                
                story.append(Spacer(1, 10))
    
    # Education
    if education:
        story.append(Paragraph('ОБРАЗОВАНИЕ', section_style))
        for edu in education:
            if edu.get('institution'):
                edu_header = f"<b>{edu.get('degree', '')} {edu.get('field', '')}</b>".strip()
                if edu_header:
                    edu_header += f" — {edu['institution']}"
                else:
                    edu_header = edu['institution']
                story.append(Paragraph(edu_header, content_style))
                
                if edu.get('startDate') or edu.get('endDate'):
                    story.append(Paragraph(f"<i>{edu.get('startDate', '')} — {edu.get('endDate', '')}</i>", content_style))
                
                story.append(Spacer(1, 10))
    
    # Skills
    if skills:
        story.append(Paragraph('НАВЫКИ', section_style))
        skill_names = [skill.get('name', '') for skill in skills if skill.get('name')]
        story.append(Paragraph(', '.join(skill_names), content_style))
    
    # Build PDF
    doc.build(story)
    print(f"CV generated: {output_file}")

if __name__ == '__main__':
    if len(sys.argv) != 3:
        print("Usage: python generate_cv.py <input.json> <output.pdf>")
        sys.exit(1)
    
    create_cv(sys.argv[1], sys.argv[2])
