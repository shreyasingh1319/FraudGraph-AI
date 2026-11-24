from database import run_query


def add_bank_communication(data):
    query = """
    MATCH (c:Investigation {complaint_id: $complaint_id})

    CREATE (b:BankCommunication {
        communication_id: $communication_id,
        bank_name: $bank_name,
        nodal_officer: $nodal_officer,
        email: $email,
        notice_number: $notice_number,
        notice_date: $notice_date,
        response_date: $response_date,
        bank_response: $bank_response,
        communication_status: $communication_status
    })

    MERGE (c)-[:HAS_BANK_COMMUNICATION]->(b)

    RETURN
        c.complaint_id AS complaint_id,
        b.communication_id AS communication_id,
        b.bank_name AS bank_name,
        b.notice_number AS notice_number,
        b.communication_status AS communication_status
    """

    result = run_query(query, data)

    if not result:
        raise ValueError("Complaint ID not found. Register the complaint first.")

    return result[0]


def get_bank_communications(complaint_id):
    query = """
    MATCH (c:Investigation {complaint_id: $complaint_id})
          -[:HAS_BANK_COMMUNICATION]->(b:BankCommunication)

    RETURN
        b.communication_id AS communication_id,
        b.bank_name AS bank_name,
        b.nodal_officer AS nodal_officer,
        b.email AS email,
        b.notice_number AS notice_number,
        b.notice_date AS notice_date,
        b.response_date AS response_date,
        b.bank_response AS bank_response,
        b.communication_status AS communication_status

    ORDER BY b.notice_date
    """

    return run_query(query, {"complaint_id": complaint_id})