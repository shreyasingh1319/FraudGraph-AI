
from database import run_query


def add_evidence(data):
    query = """
    MATCH (c:Investigation {complaint_id: $complaint_id})

    CREATE (e:InvestigationEvidence {
        evidence_id: $evidence_id,
        evidence_type: $evidence_type,
        description: $description,
        file_reference: $file_reference,
        collected_date: $collected_date,
        collected_by: $collected_by
    })

    MERGE (c)-[:HAS_EVIDENCE]->(e)

    RETURN
        c.complaint_id AS complaint_id,
        e.evidence_id AS evidence_id,
        e.evidence_type AS evidence_type,
        e.description AS description,
        e.file_reference AS file_reference
    """

    result = run_query(query, data)

    if not result:
        raise ValueError("Complaint ID not found. Register the complaint first.")

    return result[0]


def get_evidence(complaint_id):
    query = """
    MATCH (c:Investigation {complaint_id: $complaint_id})
          -[:HAS_EVIDENCE]->(e:InvestigationEvidence)

    RETURN
        e.evidence_id AS evidence_id,
        e.evidence_type AS evidence_type,
        e.description AS description,
        e.file_reference AS file_reference,
        e.collected_date AS collected_date,
        e.collected_by AS collected_by

    ORDER BY e.collected_date
    """

    return run_query(query, {"complaint_id": complaint_id})
