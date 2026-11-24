


from database import run_query


def add_transaction(data):
    query = """
    MATCH (c:Investigation {complaint_id: $complaint_id})

    CREATE (t:InvestigationTransaction {
        transaction_id: $transaction_id,
        utr_number: $utr_number,
        transaction_date: $transaction_date,
        sender_account: $sender_account,
        beneficiary_account: $beneficiary_account,
        bank_name: $bank_name,
        amount: $amount
    })

    MERGE (c)-[:HAS_INVESTIGATION_TRANSACTION]->(t)

    RETURN
        c.complaint_id AS complaint_id,
        t.transaction_id AS transaction_id,
        t.utr_number AS utr_number,
        t.amount AS amount
    """

    result = run_query(query, data)

    if not result:
        raise ValueError("Complaint ID not found. Register the complaint first.")

    return result[0]


def get_transactions(complaint_id):
    query = """
    MATCH (c:Investigation {complaint_id: $complaint_id})
          -[:HAS_INVESTIGATION_TRANSACTION]->(t:InvestigationTransaction)

    RETURN
        t.transaction_id AS transaction_id,
        t.utr_number AS utr_number,
        t.transaction_date AS transaction_date,
        t.sender_account AS sender_account,
        t.beneficiary_account AS beneficiary_account,
        t.bank_name AS bank_name,
        t.amount AS amount

    ORDER BY t.transaction_date
    """

    return run_query(query, {"complaint_id": complaint_id})
