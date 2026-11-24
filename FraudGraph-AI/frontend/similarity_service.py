
from database import run_query


def find_similar_cases(complaint_id):
    query = """
    MATCH (c1:Complaint {id: $complaint_id})
          -[r1:USES_UPI|USES_DEVICE|USES_PHONE]->(entity)
          <-[r2:USES_UPI|USES_DEVICE|USES_PHONE]-
          (c2:Complaint)

    WHERE c1.id <> c2.id

    WITH c2,
         collect(DISTINCT {
             entity_type: labels(entity)[0],
             entity_id: entity.id
         }) AS shared_entities

    RETURN
        c2.id AS similar_complaint_id,
        c2.type AS complaint_type,
        shared_entities,
        size(shared_entities) AS shared_count

    ORDER BY shared_count DESC
    """

    return run_query(query, {"complaint_id": complaint_id})
