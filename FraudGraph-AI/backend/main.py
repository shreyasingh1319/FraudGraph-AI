
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from evidence_service import add_evidence, get_evidence

from report_service import generate_investigation_report

from status_service import update_investigation_status, get_investigation_status

from evidence_service import add_evidence, get_evidence
from freeze_service import add_freeze_record, get_freeze_records

from bank_service import add_bank_communication, get_bank_communications
from moneytrail_service import add_money_transfer, get_money_trail
from beneficiary_service import add_beneficiary, get_beneficiaries

from bank_service import add_bank_communication, get_bank_communications
from fraud_service import process_fraud_csv

from risk_service import calculate_risk, get_graph_data
from similarity_service import find_similar_cases

from ai_service import explain_similar_cases
from investigation_service import register_complaint, get_complaints
from transaction_service import add_transaction, get_transactions

import shutil
import os


app = FastAPI(
    title="FraudGraph AI",
    description="AI-Powered Financial Fraud Network Detection Platform",
    version="1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to FraudGraph AI Backend!",
        "status": "Running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "project": "FraudGraph AI"
    }


@app.post("/upload-csv")
async def upload_csv(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV file"
        )

    os.makedirs("uploads", exist_ok=True)
    file_path = os.path.join("uploads", "fraud_complaints.csv")

    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        count = process_fraud_csv(file_path)

        return {
            "message": "CSV processed successfully",
            "complaints_processed": count
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))

    finally:
        await file.close()


@app.get("/risk-analysis")
def risk_analysis():
    try:
        results = calculate_risk()
        return {
            "total_accounts": len(results),
            "accounts": results
        }
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@app.get("/graph-data")
def graph_data():
    try:
        return get_graph_data()
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@app.get("/similar-cases/{complaint_id}")
def similar_cases(complaint_id: str):
    try:
        results = find_similar_cases(complaint_id)
        return {
            "complaint_id": complaint_id,
            "total_similar_cases": len(results),
            "similar_cases": results
        }
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@app.get("/ai-investigation/{complaint_id}")
def ai_investigation(complaint_id: str):
    try:
        results = find_similar_cases(complaint_id)
        explanation = explain_similar_cases(complaint_id, results)

        return {
            "complaint_id": complaint_id,
            "total_similar_cases": len(results),
            "ai_explanation": explanation
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


# Complaint registration
@app.post("/investigation/complaints")
def create_investigation_complaint(data: dict):
    required_fields = [
        "complaint_id",
        "complainant_name",
        "mobile",
        "ncrp_acknowledgement",
        "fir_number",
        "fir_date",
        "police_station",
        "fraud_type",
        "fraud_amount"
    ]

    missing = [
        field for field in required_fields
        if field not in data or data[field] is None
        or str(data[field]).strip() == ""
    ]

    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required fields: {missing}"
        )

    try:
        data["fraud_amount"] = float(data["fraud_amount"])

        if data["fraud_amount"] <= 0:
            raise ValueError("Fraud amount must be greater than zero")

        result = register_complaint(data)

        return {
            "message": "Investigation complaint registered successfully",
            "complaint": result
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@app.get("/investigation/complaints")
def list_investigation_complaints():
    try:
        results = get_complaints()
        return {
            "total_complaints": len(results),
            "complaints": results
        }
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


# Transaction registration
@app.post("/investigation/transactions")
def create_investigation_transaction(data: dict):
    required_fields = [
        "complaint_id",
        "transaction_id",
        "utr_number",
        "transaction_date",
        "sender_account",
        "beneficiary_account",
        "bank_name",
        "amount"
    ]

    missing = [
        field for field in required_fields
        if field not in data or data[field] is None
        or str(data[field]).strip() == ""
    ]

    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required fields: {missing}"
        )

    try:
        data["amount"] = float(data["amount"])

        if data["amount"] <= 0:
            raise ValueError("Transaction amount must be greater than zero")

        result = add_transaction(data)

        return {
            "message": "Transaction registered successfully",
            "transaction": result
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@app.get("/investigation/transactions/{complaint_id}")
def list_investigation_transactions(complaint_id: str):
    try:
        results = get_transactions(complaint_id)
        return {
            "complaint_id": complaint_id,
            "total_transactions": len(results),
            "transactions": results
        }
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


# Layer-1 beneficiary registration
@app.post("/investigation/beneficiaries")
def create_investigation_beneficiary(data: dict):
    required_fields = [
        "complaint_id",
        "transaction_id",
        "account_holder",
        "account_number",
        "bank_name",
        "amount",
        "utr_number",
        "credit_date"
    ]

    missing = [
        field for field in required_fields
        if field not in data or data[field] is None
        or str(data[field]).strip() == ""
    ]

    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required fields: {missing}"
        )

    try:
        data["amount"] = float(data["amount"])

        if data["amount"] <= 0:
            raise ValueError("Amount must be greater than zero")

        result = add_beneficiary(data)

        return {
            "message": "Layer-1 beneficiary registered successfully",
            "beneficiary": result
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@app.get("/investigation/beneficiaries/{complaint_id}")
def list_investigation_beneficiaries(complaint_id: str):
    try:
        results = get_beneficiaries(complaint_id)
        return {
            "complaint_id": complaint_id,
            "total_beneficiaries": len(results),
            "beneficiaries": results
        }
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


# Layer-2 and Layer-3 money trail
@app.post("/investigation/money-trail")
def create_money_transfer(data: dict):
    required_fields = [
        "complaint_id",
        "transaction_id",
        "source_account",
        "destination_account",
        "destination_holder",
        "destination_bank",
        "utr_number",
        "amount",
        "transfer_date",
        "layer"
    ]

    missing = [
        field for field in required_fields
        if field not in data or data[field] is None
        or str(data[field]).strip() == ""
    ]

    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required fields: {missing}"
        )

    try:
        data["amount"] = float(data["amount"])
        data["layer"] = int(data["layer"])

        if data["amount"] <= 0:
            raise ValueError("Amount must be greater than zero")

        if data["layer"] not in [2, 3]:
            raise ValueError("Layer must be 2 or 3")

        result = add_money_transfer(data)

        return {
            "message": "Money trail transfer registered successfully",
            "transfer": result
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@app.get("/investigation/money-trail/{complaint_id}")
def list_money_trail(complaint_id: str):
    try:
        results = get_money_trail(complaint_id)
        return {
            "complaint_id": complaint_id,
            "total_transfers": len(results),
            "money_trail": results
        }
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


# Bank communication registration
@app.post("/investigation/bank-communications")
def create_bank_communication(data: dict):
    required_fields = [
        "complaint_id",
        "communication_id",
        "bank_name",
        "nodal_officer",
        "email",
        "notice_number",
        "notice_date",
        "response_date",
        "bank_response",
        "communication_status"
    ]

    missing = [
        field for field in required_fields
        if field not in data or data[field] is None
        or str(data[field]).strip() == ""
    ]

    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required fields: {missing}"
        )

    try:
        result = add_bank_communication(data)
        return {
            "message": "Bank communication saved successfully",
            "communication": result
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@app.get("/investigation/bank-communications/{complaint_id}")
def list_bank_communications(complaint_id: str):
    try:
        results = get_bank_communications(complaint_id)
        return {
            "complaint_id": complaint_id,
            "total_communications": len(results),
            "communications": results
        }
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))

# Add evidence record
@app.post("/investigation/evidence")
def create_evidence(data: dict):
    required_fields = [
        "complaint_id",
        "evidence_id",
        "evidence_type",
        "description",
        "file_reference",
        "collected_date",
        "collected_by"
    ]

    missing = [
        field for field in required_fields
        if field not in data or data[field] is None
        or str(data[field]).strip() == ""
    ]

    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required fields: {missing}"
        )

    try:
        result = add_evidence(data)
        return {
            "message": "Evidence record saved successfully",
            "evidence": result
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


# Get evidence records for a complaint
@app.get("/investigation/evidence/{complaint_id}")
def list_evidence(complaint_id: str):
    try:
        results = get_evidence(complaint_id)
        return {
            "complaint_id": complaint_id,
            "total_evidence": len(results),
            "evidence": results
        }
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))

# Add account freeze / lien record
@app.post("/investigation/freeze-records")
def create_freeze_record(data: dict):
    required_fields = [
        "complaint_id",
        "freeze_id",
        "account_number",
        "bank_name",
        "frozen_amount",
        "lien_amount",
        "pending_amount",
        "freeze_date",
        "order_number",
        "action_status",
        "remarks"
    ]

    missing = [
        field for field in required_fields
        if field not in data or data[field] is None
        or str(data[field]).strip() == ""
    ]

    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required fields: {missing}"
        )

    try:
        for field in ["frozen_amount", "lien_amount", "pending_amount"]:
            data[field] = float(data[field])
            if data[field] < 0:
                raise ValueError(f"{field} cannot be negative")

        result = add_freeze_record(data)

        return {
            "message": "Freeze / lien record saved successfully",
            "freeze_record": result
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


# Get freeze / lien records for a complaint
@app.get("/investigation/freeze-records/{complaint_id}")
def list_freeze_records(complaint_id: str):
    try:
        results = get_freeze_records(complaint_id)
        return {
            "complaint_id": complaint_id,
            "total_records": len(results),
            "freeze_records": results
        }
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))

# Update investigation status and next action
@app.post("/investigation/status")
def update_status(data: dict):
    required_fields = [
        "complaint_id",
        "investigation_status",
        "last_action_taken",
        "next_action",
        "investigating_officer",
        "follow_up_date",
        "investigation_remarks"
    ]

    missing = [
        field for field in required_fields
        if field not in data or data[field] is None
        or str(data[field]).strip() == ""
    ]

    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required fields: {missing}"
        )

    try:
        result = update_investigation_status(data)

        return {
            "message": "Investigation status updated successfully",
            "status": result
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


# Get investigation status
@app.get("/investigation/status/{complaint_id}")
def get_status(complaint_id: str):
    try:
        results = get_investigation_status(complaint_id)

        if not results:
            raise HTTPException(
                status_code=404,
                detail="Complaint ID not found"
            )

        return results[0]

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))

from fastapi.responses import FileResponse


# Generate and download investigation report PDF
@app.get("/investigation/report/{complaint_id}")
def download_investigation_report(complaint_id: str):
    try:
        file_path = generate_investigation_report(complaint_id)

        return FileResponse(
            path=file_path,
            media_type="application/pdf",
            filename=f"Investigation_Report_{complaint_id}.pdf"
        )

    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))




