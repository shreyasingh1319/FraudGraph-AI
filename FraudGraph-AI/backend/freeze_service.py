
from database import run_query


def add_freeze_record(data):
    query = """
    MATCH (c:Investigation {complaint_id: $complaint_id})

    CREATE (f:AccountFreeze {
        freeze_id: $freeze_id,
        account_number: $account_number,
        bank_name: $bank_name,
        frozen_amount: $frozen_amount,
        lien_amount: $lien_amount,
        pending_amount: $pending_amount,
        freeze_date: $freeze_date,
        order_number: $order_number,
        action_status: $action_status,
        remarks: $remarks
    })

    MERGE (c)-[:HAS_FREEZE_RECORD]->(f)

    RETURN
        c.complaint_id AS complaint_id,
        f.freeze_id AS freeze_id,
        f.account_number AS account_number,
        f.bank_name AS bank_name,
        f.frozen_amount AS frozen_amount,
        f.lien_amount AS lien_amount,
        f.action_status AS action_status
    """

    result = run_query(query, data)

    if not result:
        raise ValueError("Complaint ID not found. Register the complaint first.")

    return result[0]


def get_freeze_records(complaint_id):
    query = """
    MATCH (c:Investigation {complaint_id: $complaint_id})
          -[:HAS_FREEZE_RECORD]->(f:AccountFreeze)

    RETURN
        f.freeze_id AS freeze_id,
        f.account_number AS account_number,
        f.bank_name AS bank_name,
        f.frozen_amount AS frozen_amount,
        f.lien_amount AS lien_amount,
        f.pending_amount AS pending_amount,
        f.freeze_date AS freeze_date,
        f.order_number AS order_number,
        f.action_status AS action_status,
        f.remarks AS remarks

    ORDER BY f.freeze_date
    """

    return run_query(query, {"complaint_id": complaint_id})
