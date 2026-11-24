
from database import run_query


def update_investigation_status(data):
    query = """
    MATCH (c:Investigation {complaint_id: $complaint_id})

    SET
        c.investigation_status = $investigation_status,
        c.last_action_taken = $last_action_taken,
        c.next_action = $next_action,
        c.investigating_officer = $investigating_officer,
        c.follow_up_date = $follow_up_date,
        c.investigation_remarks = $investigation_remarks

    RETURN
        c.complaint_id AS complaint_id,
        c.investigation_status AS investigation_status,
        c.last_action_taken AS last_action_taken,
        c.next_action AS next_action,
        c.investigating_officer AS investigating_officer,
        c.follow_up_date AS follow_up_date,
        c.investigation_remarks AS investigation_remarks
    """

    result = run_query(query, data)

    if not result:
        raise ValueError(
            "Complaint ID not found. Register the complaint first."
        )

    return result[0]


def get_investigation_status(complaint_id):
    query = """
    MATCH (c:Investigation {complaint_id: $complaint_id})

    RETURN
        c.complaint_id AS complaint_id,
        c.investigation_status AS investigation_status,
        c.last_action_taken AS last_action_taken,
        c.next_action AS next_action,
        c.investigating_officer AS investigating_officer,
        c.follow_up_date AS follow_up_date,
        c.investigation_remarks AS investigation_remarks
    """

    return run_query(query, {"complaint_id": complaint_id})
