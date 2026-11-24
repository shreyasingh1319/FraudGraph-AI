
from database import run_query


def add_money_transfer(data):
    query = """
    MATCH (c:Investigation {complaint_id: $complaint_id})
          -[:HAS_INVESTIGATION_TRANSACTION]->
          (t:InvestigationTransaction {
              transaction_id: $transaction_id
          })
          -[:CREDITED_TO]->
          (first:BeneficiaryAccount)

    OPTIONAL MATCH
        (first)-[:SENT_TRANSFER]->(:MoneyTransfer)
        -[:RECEIVED_BY]->(layer2:BeneficiaryAccount)

    WITH c, first, layer2,
         CASE
             WHEN $layer = 2 THEN first
             WHEN $layer = 3 THEN layer2
         END AS source

    WHERE source.account_number = $source_account

    MERGE (destination:BeneficiaryAccount {
        account_number: $destination_account
    })

    SET
        destination.account_holder = $destination_holder,
        destination.bank_name = $destination_bank

    CREATE (transfer:MoneyTransfer {
        utr_number: $utr_number,
        amount: $amount,
        transfer_date: $transfer_date,
        layer: $layer
    })

    MERGE (source)-[:SENT_TRANSFER]->(transfer)
    MERGE (transfer)-[:RECEIVED_BY]->(destination)

    RETURN
        c.complaint_id AS complaint_id,
        source.account_number AS source_account,
        destination.account_number AS destination_account,
        transfer.utr_number AS utr_number,
        transfer.amount AS amount,
        transfer.layer AS layer
    """

    result = run_query(query, data)

    if not result:
        raise ValueError(
            "Source account not found in the expected money-trail layer."
        )

    return result[0]


def get_money_trail(complaint_id):
    query = """
    MATCH (c:Investigation {complaint_id: $complaint_id})
          -[:HAS_INVESTIGATION_TRANSACTION]->
          (t:InvestigationTransaction)
          -[:CREDITED_TO]->
          (first:BeneficiaryAccount)
          -[:SENT_TRANSFER]->(tr1:MoneyTransfer)
          -[:RECEIVED_BY]->(b1:BeneficiaryAccount)

    RETURN
        first.account_number AS source_account,
        b1.account_number AS destination_account,
        b1.account_holder AS destination_holder,
        b1.bank_name AS destination_bank,
        tr1.utr_number AS utr_number,
        tr1.amount AS amount,
        tr1.transfer_date AS transfer_date,
        tr1.layer AS layer

    UNION ALL

    MATCH (c:Investigation {complaint_id: $complaint_id})
          -[:HAS_INVESTIGATION_TRANSACTION]->
          (t:InvestigationTransaction)
          -[:CREDITED_TO]->
          (first:BeneficiaryAccount)
          -[:SENT_TRANSFER]->(tr1:MoneyTransfer)
          -[:RECEIVED_BY]->(b1:BeneficiaryAccount)
          -[:SENT_TRANSFER]->(tr2:MoneyTransfer)
          -[:RECEIVED_BY]->(b2:BeneficiaryAccount)

    RETURN
        b1.account_number AS source_account,
        b2.account_number AS destination_account,
        b2.account_holder AS destination_holder,
        b2.bank_name AS destination_bank,
        tr2.utr_number AS utr_number,
        tr2.amount AS amount,
        tr2.transfer_date AS transfer_date,
        tr2.layer AS layer

    ORDER BY layer
    """

    return run_query(query, {"complaint_id": complaint_id})
