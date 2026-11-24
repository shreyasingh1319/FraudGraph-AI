
import os
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    PageBreak
)

from investigation_service import get_complaints
from transaction_service import get_transactions
from beneficiary_service import get_beneficiaries
from moneytrail_service import get_money_trail
from bank_service import get_bank_communications
from evidence_service import get_evidence
from freeze_service import get_freeze_records
from status_service import get_investigation_status


REPORT_DIR = os.path.join(os.path.dirname(__file__), "generated_reports")
os.makedirs(REPORT_DIR, exist_ok=True)


def safe_text(value):
    if value is None or value == "":
        return "Not recorded"
    return str(value)


def make_table(data):
    table = Table(data, repeatRows=1)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#17365D")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1),
         [colors.white, colors.HexColor("#EAF0F7")]),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    return table


def generate_investigation_report(complaint_id):
    complaints = [
        c for c in get_complaints()
        if c.get("complaint_id") == complaint_id
    ]

    if not complaints:
        raise ValueError("Complaint ID not found.")

    complaint = complaints[0]

    transactions = get_transactions(complaint_id)
    beneficiaries = get_beneficiaries(complaint_id)
    money_trail = get_money_trail(complaint_id)
    communications = get_bank_communications(complaint_id)
    evidence_records = get_evidence(complaint_id)
    freeze_records = get_freeze_records(complaint_id)
    status_records = get_investigation_status(complaint_id)

    status = status_records[0] if status_records else {}

    file_path = os.path.join(
        REPORT_DIR,
        f"Investigation_Report_{complaint_id}.pdf"
    )

    document = SimpleDocTemplate(
        file_path,
        pagesize=A4,
        rightMargin=18 * mm,
        leftMargin=18 * mm,
        topMargin=18 * mm,
        bottomMargin=18 * mm
    )

    styles = getSampleStyleSheet()
    story = []

    story.append(Paragraph(
        "CYBER CRIME INVESTIGATION REPORT",
        styles["Title"]
    ))
    story.append(Spacer(1, 8))

    story.append(Paragraph(
        f"Complaint ID: {safe_text(complaint_id)}",
        styles["Heading2"]
    ))
    story.append(Paragraph(
        "Demonstration report generated from records entered "
        "in the FraudGraph AI platform.",
        styles["Normal"]
    ))
    story.append(Spacer(1, 15))

    def add_section(title, rows):
        story.append(Paragraph(title, styles["Heading2"]))
        story.append(Spacer(1, 5))
        story.append(make_table(rows))
        story.append(Spacer(1, 12))

    add_section("1. Complaint and FIR Details", [
        ["Field", "Recorded Details"],
        ["Complainant", safe_text(complaint.get("complainant_name"))],
        ["Mobile", safe_text(complaint.get("mobile"))],
        ["NCRP Acknowledgement", safe_text(
            complaint.get("ncrp_acknowledgement"))],
        ["FIR Number", safe_text(complaint.get("fir_number"))],
        ["FIR Date", safe_text(complaint.get("fir_date"))],
        ["Police Station", safe_text(complaint.get("police_station"))],
        ["Fraud Type", safe_text(complaint.get("fraud_type"))],
        ["Fraud Amount", safe_text(complaint.get("fraud_amount"))],
    ])

    story.append(Paragraph(
        "2. Transaction / UTR Details", styles["Heading2"]
    ))
    if transactions:
        rows = [[
            "Transaction ID", "UTR", "Date",
            "Beneficiary Account", "Amount"
        ]]
        for item in transactions:
            rows.append([
                safe_text(item.get("transaction_id")),
                safe_text(item.get("utr_number")),
                safe_text(item.get("transaction_date")),
                safe_text(item.get("beneficiary_account")),
                safe_text(item.get("amount"))
            ])
        story.append(make_table(rows))
    else:
        story.append(Paragraph("No transaction records.", styles["Normal"]))
    story.append(Spacer(1, 12))

    story.append(Paragraph(
        "3. Layer-1 Beneficiary Details", styles["Heading2"]
    ))
    if beneficiaries:
        rows = [[
            "Account Holder", "Account", "Bank", "Amount", "Layer"
        ]]
        for item in beneficiaries:
            rows.append([
                safe_text(item.get("account_holder")),
                safe_text(item.get("account_number")),
                safe_text(item.get("bank_name")),
                safe_text(item.get("amount")),
                safe_text(item.get("layer"))
            ])
        story.append(make_table(rows))
    else:
        story.append(Paragraph("No beneficiary records.", styles["Normal"]))
    story.append(Spacer(1, 12))

    story.append(Paragraph(
        "4. Further Money Trail", styles["Heading2"]
    ))
    if money_trail:
        rows = [[
            "Source Account", "Destination Account",
            "Destination Holder", "UTR", "Amount", "Layer"
        ]]
        for item in money_trail:
            rows.append([
                safe_text(item.get("source_account")),
                safe_text(item.get("destination_account")),
                safe_text(item.get("destination_holder")),
                safe_text(item.get("utr_number")),
                safe_text(item.get("amount")),
                safe_text(item.get("layer"))
            ])
        story.append(make_table(rows))
    else:
        story.append(Paragraph("No further transfers recorded.", styles["Normal"]))
    story.append(Spacer(1, 12))

    story.append(Paragraph(
        "5. Bank Communication Records", styles["Heading2"]
    ))
    if communications:
        rows = [["Bank", "Notice Number", "Response", "Status"]]
        for item in communications:
            rows.append([
                safe_text(item.get("bank_name")),
                safe_text(item.get("notice_number")),
                safe_text(item.get("bank_response")),
                safe_text(item.get("communication_status"))
            ])
        story.append(make_table(rows))
    else:
        story.append(Paragraph("No bank communications recorded.", styles["Normal"]))
    story.append(Spacer(1, 12))

    story.append(Paragraph(
        "6. Evidence Records", styles["Heading2"]
    ))
    if evidence_records:
        rows = [["Evidence ID", "Type", "Description", "File Reference"]]
        for item in evidence_records:
            rows.append([
                safe_text(item.get("evidence_id")),
                safe_text(item.get("evidence_type")),
                safe_text(item.get("description")),
                safe_text(item.get("file_reference"))
            ])
        story.append(make_table(rows))
    else:
        story.append(Paragraph("No evidence records.", styles["Normal"]))
    story.append(Spacer(1, 12))

    story.append(Paragraph(
        "7. Account Freeze / Lien Details", styles["Heading2"]
    ))
    if freeze_records:
        rows = [[
            "Account", "Bank", "Frozen Amount",
            "Lien Amount", "Pending Amount", "Status"
        ]]
        for item in freeze_records:
            rows.append([
                safe_text(item.get("account_number")),
                safe_text(item.get("bank_name")),
                safe_text(item.get("frozen_amount")),
                safe_text(item.get("lien_amount")),
                safe_text(item.get("pending_amount")),
                safe_text(item.get("action_status"))
            ])
        story.append(make_table(rows))
    else:
        story.append(Paragraph("No freeze / lien records.", styles["Normal"]))
    story.append(Spacer(1, 12))

    add_section("8. Investigation Status and Next Action", [
        ["Field", "Recorded Details"],
        ["Status", safe_text(status.get("investigation_status"))],
        ["Last Action", safe_text(status.get("last_action_taken"))],
        ["Next Action", safe_text(status.get("next_action"))],
        ["Investigating Officer", safe_text(
            status.get("investigating_officer"))],
        ["Follow-up Date", safe_text(status.get("follow_up_date"))],
        ["Remarks", safe_text(status.get("investigation_remarks"))],
    ])

    story.append(Spacer(1, 10))
    story.append(Paragraph(
        "<b>Important Note:</b> This report is generated from information "
        "entered into the demonstration platform. It is not an independently "
        "verified police record, bank confirmation, or proof of guilt. "
        "All evidence and account actions require verification by "
        "authorized investigators.",
        styles["Italic"]
    ))

    document.build(story)

    return file_path
