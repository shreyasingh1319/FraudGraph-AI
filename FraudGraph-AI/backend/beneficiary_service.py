
from database import run_query


def add_beneficiary(data):
    query = """
    MATCH (c:Investigation {complaint_id: $complaint_id})

    MATCH (c)-[:HAS_INVESTIGATION_TRANSACTION]->(t:InvestigationTransaction {
        transaction_id: $transaction_id
    })

    MERGE (b:BeneficiaryAccount {
        account_number: $account_number
    })

    SET
        b.account_holder = $account_holder,
        b.bank_name = $bank_name

    MERGE (t)-[r:CREDITED_TO]->(b)

    SET
        r.amount = $amount,
        r.utr_number = $utr_number,
        r.credit_date = $credit_date,
        r.layer = 1

    RETURN
        c.complaint_id AS complaint_id,
        t.transaction_id AS transaction_id,
        b.account_holder AS account_holder,
        b.account_number AS account_number,
        b.bank_name AS bank_name,
        r.amount AS amount,
        r.layer AS layer
    """

    result = run_query(query, data)

    if not result:
        raise ValueError(
            "Complaint or transaction not found. "
            "Register them before adding a beneficiary."
        )

    return result[0]


def get_beneficiaries(complaint_id):
    query = """
    MATCH (c:Investigation {complaint_id: $complaint_id})
          -[:HAS_INVESTIGATION_TRANSACTION]->(t:InvestigationTransaction)
          -[r:CREDITED_TO]->(b:BeneficiaryAccount)

    RETURN
        t.transaction_id AS transaction_id,
        b.account_holder AS account_holder,
        b.account_number AS account_number,
        b.bank_name AS bank_name,
        r.amount AS amount,
        r.utr_number AS utr_number,
        r.credit_date AS credit_date,
        r.layer AS layer

    ORDER BY r.credit_date
    """

    return run_query(query, {"complaint_id": complaint_id})
