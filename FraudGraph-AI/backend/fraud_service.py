
import pandas as pd
from database import run_query

def process_fraud_csv(file_path):
    df = pd.read_csv(file_path)

    required_columns = [
        "complaint_id",
        "account_id",
        "upi_id",
        "phone",
        "device_id",
        "transaction_id",
        "amount",
        "complaint_type"
    ]

    missing = [col for col in required_columns if col not in df.columns]

    if missing:
        raise ValueError(f"Missing CSV columns: {missing}")

    count = 0

    for _, row in df.iterrows():
        complaint = {
            "complaint_id": str(row["complaint_id"]),
            "account_id": str(row["account_id"]),
            "upi_id": str(row["upi_id"]),
            "phone": str(row["phone"]),
            "device_id": str(row["device_id"]),
            "transaction_id": str(row["transaction_id"]),
            "amount": float(row["amount"]),
            "complaint_type": str(row["complaint_type"])
        }

        run_query("""
            MERGE (c:Complaint {id: $complaint_id})
            SET c.type = $complaint_type

            MERGE (a:Account {id: $account_id})
            MERGE (u:UPI {id: $upi_id})
            MERGE (p:Phone {id: $phone})
            MERGE (d:Device {id: $device_id})
            MERGE (t:Transaction {id: $transaction_id})
            SET t.amount = $amount

            MERGE (c)-[:INVOLVES]->(a)
            MERGE (c)-[:USES_UPI]->(u)
            MERGE (c)-[:USES_PHONE]->(p)
            MERGE (c)-[:USES_DEVICE]->(d)
            MERGE (c)-[:HAS_TRANSACTION]->(t)
        """, complaint)

        count += 1

    return count
