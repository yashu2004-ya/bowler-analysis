import os
from typing import Dict, Any
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from app.core.config import settings

def generate_pdf_report(analysis_data: Dict[str, Any]) -> str:
    """
    Generates a commercial-grade, light-themed cricket bowling biomechanics PDF report.
    Palette: Pure White (#FFFFFF), Forest Green (#064E3B), Emerald (#047857), Soft Mint (#E8F5EE).
    """
    analysis_id = analysis_data.get("analysis_id", "report")
    pdf_path = os.path.join(settings.REPORTS_DIR, f"{analysis_id}.pdf")

    doc = SimpleDocTemplate(
        pdf_path,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    styles = getSampleStyleSheet()

    # Custom styles
    header_style = ParagraphStyle(
        'HeaderStyle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.HexColor('#064E3B')
    )
    
    subhead_style = ParagraphStyle(
        'SubheadStyle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#64748B')
    )

    h2_style = ParagraphStyle(
        'H2Style',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor('#064E3B'),
        spaceBefore=8,
        spaceAfter=4
    )

    body_style = ParagraphStyle(
        'BodyStyle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor('#1E293B')
    )

    story = []

    # Title Banner Table
    banner_data = [
        [
            Paragraph("<b>PACEGUARD</b><br/><font size=8 color='#047857'>BOWLING BIOMECHANICS & INJURY RISK SCREENING REPORT</font>", header_style),
            Paragraph(f"<b>Bowler:</b> {analysis_data.get('bowler_name', 'Bowler')}<br/><b>Arm:</b> {analysis_data.get('bowling_arm', 'Right')}-Arm Pace<br/><b>Date:</b> {analysis_data.get('created_at', 'Recent')}", subhead_style)
        ]
    ]
    banner_table = Table(banner_data, colWidths=[3.8*inch, 3.4*inch])
    banner_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#F8FAFC')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#E2E8F0')),
        ('PADDING', (0, 0), (-1, -1), 10),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    story.append(banner_table)
    story.append(Spacer(1, 12))

    # Executive Summary Card
    score = analysis_data.get("overall_screening_score", 85)
    concern_level = analysis_data.get("overall_concern_level", "Low Concern")
    coverage = analysis_data.get("pose_detection_coverage_pct", 92)
    confidence = analysis_data.get("confidence_score_pct", 90)

    score_color = '#166534' if score >= 80 else ('#92400E' if score >= 65 else '#B91C1C')
    summary_data = [
        [
            Paragraph(f"<b>Screening Score:</b> <font color='{score_color}' size=12><b>{score}/100</b></font> ({concern_level})", body_style),
            Paragraph(f"<b>Pose Tracking Coverage:</b> {coverage}%", body_style),
            Paragraph(f"<b>Algorithm Confidence:</b> {confidence}%", body_style)
        ]
    ]
    summary_table = Table(summary_data, colWidths=[2.6*inch, 2.3*inch, 2.3*inch])
    summary_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#E8F5EE')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#D1FAE5')),
        ('PADDING', (0, 0), (-1, -1), 8),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    story.append(summary_table)
    story.append(Spacer(1, 14))

    # Key Biomechanical Measurements
    story.append(Paragraph("1. Biomechanical Measurements & Phase Breakdown", h2_style))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#E2E8F0'), spaceAfter=8))

    measurements = analysis_data.get("key_measurements", [])
    m_rows = [["Joint Angle / Motion", "Observed", "Target Range", "Bowling Phase", "Screening Status"]]
    for m in measurements:
        status_label = m.get("concern_level", "low").capitalize()
        m_rows.append([
            m.get("display_name", ""),
            f"{m.get('value', 0):.1f}°",
            m.get("normal_range", ""),
            m.get("phase", ""),
            status_label
        ])

    m_table = Table(m_rows, colWidths=[2.0*inch, 1.0*inch, 1.4*inch, 1.6*inch, 1.2*inch])
    m_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#F1F5F9')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor('#064E3B')),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 8),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E2E8F0')),
        ('PADDING', (0, 0), (-1, -1), 5),
    ]))
    story.append(m_table)
    story.append(Spacer(1, 14))

    # Risk Indicators & Body Region Flags
    story.append(Paragraph("2. Movement Screening & Safety Flags", h2_style))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#E2E8F0'), spaceAfter=8))

    indicators = analysis_data.get("risk_indicators", [])
    risk_rows = [["Body Region", "Concern Level", "Biomechanics Observed", "Coaching Direction"]]
    for ind in indicators:
        risk_rows.append([
            Paragraph(f"<b>{ind.get('region_title')}</b>", body_style),
            Paragraph(ind.get("concern_level", "low").upper(), body_style),
            Paragraph(ind.get("explanation", ""), body_style),
            Paragraph(ind.get("coaching_tip", ""), body_style)
        ])

    risk_table = Table(risk_rows, colWidths=[1.5*inch, 1.1*inch, 2.5*inch, 2.1*inch])
    risk_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#F1F5F9')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor('#064E3B')),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 8),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E2E8F0')),
        ('PADDING', (0, 0), (-1, -1), 5),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ]))
    story.append(risk_table)
    story.append(Spacer(1, 14))

    # Coaching Recommendations
    ai_recs = analysis_data.get("ai_recommendations", {})
    if ai_recs:
        story.append(Paragraph(f"3. Personalized Coaching Recommendations ({'Gemini AI' if ai_recs.get('source') == 'gemini' else 'Biomechanics Engine'})", h2_style))
        story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#E2E8F0'), spaceAfter=8))
        story.append(Paragraph(f"<b>Summary:</b> {ai_recs.get('summary', '')}", body_style))
        story.append(Spacer(1, 6))

        for prio in ai_recs.get("coaching_priorities", []):
            item_p = Paragraph(f"• <b>[{prio.get('priority')} Priority] {prio.get('title')}:</b> {prio.get('description')}<br/><font color='#047857'>Suggested Drill:</font> {prio.get('drill_suggestion')}", body_style)
            story.append(item_p)
            story.append(Spacer(1, 4))

    story.append(Spacer(1, 10))
    # Disclaimer
    disclaimer = ("<b>Important Disclaimer:</b> PaceGuard is an educational sports technology tool designed for technique analysis and injury risk screening. "
                  "It does not provide medical diagnoses or guarantee injury prevention. If experiencing pain or discomfort, consult a qualified sports physician or physiotherapist.")
    story.append(Paragraph(disclaimer, subhead_style))

    doc.build(story)
    return pdf_path
