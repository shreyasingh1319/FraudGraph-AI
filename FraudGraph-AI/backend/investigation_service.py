
from database import run_query


def register_complaint(data):
    query = """
    CREATE (c:Investigation {
        complaint_id: $complaint_id,
        complainant_name: $complainant_name,
        mobile: $mobile,
        ncrp_acknowledgement: $ncrp_acknowledgement,
        fir_number: $fir_number,
        fir_date: $fir_date,
        police_station: $police_station,
        fraud_type: $fraud_type,
        fraud_amount: $fraud_amount,
        investigation_status: "Pending"
    })
    RETURN c.complaint_id AS complaint_id
    """

    result = run_query(query, data)

    return result[0]


def get_complaints():
    query = """
    MATCH (c:Investigation)
    RETURN
        c.complaint_id AS complaint_id,
        c.complainant_name AS complainant_name,
        c.fir_number AS fir_number,
        c.fraud_type AS fraud_type,
        c.fraud_amount AS fraud_amount,
        c.investigation_status AS investigation_status
    ORDER BY c.complaint_id
    """

    return run_query(query)
