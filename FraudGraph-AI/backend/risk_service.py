
from database import run_query


def calculate_risk():
    query = """
    MATCH (a:Account)

    // 1. Count complaints linked to this account
    CALL (a) {
        OPTIONAL MATCH (a)<-[:INVOLVES]-(c:Complaint)
        RETURN count(DISTINCT c) AS complaint_count
    }

    // 2. Calculate total transaction amount
    CALL (a) {
        OPTIONAL MATCH
            (a)<-[:INVOLVES]-(c:Complaint)
            -[:HAS_TRANSACTION]->(t:Transaction)
        RETURN coalesce(sum(t.amount), 0) AS total_amount
    }

    // 3. Count shared identifiers and connected accounts
    CALL (a) {
        OPTIONAL MATCH
            (a)<-[:INVOLVES]-(c:Complaint)
            -[:USES_UPI|USES_DEVICE|USES_PHONE]->(entity)
            <-[:USES_UPI|USES_DEVICE|USES_PHONE]-
            (c2:Complaint)-[:INVOLVES]->(other:Account)
        WHERE other.id <> a.id

        RETURN
            count(DISTINCT entity) AS shared_identifiers,
            count(DISTINCT other.id) AS network_connections
    }

    // 4. Calculate individual factor scores
    WITH a, complaint_count, total_amount,
         shared_identifiers, network_connections,

         CASE
             WHEN total_amount >= 50000 THEN 20
             WHEN total_amount >= 20000 THEN 15
             WHEN total_amount >= 10000 THEN 10
             ELSE 5
         END AS amount_score,

         CASE
             WHEN shared_identifiers >= 3 THEN 25
             WHEN shared_identifiers >= 2 THEN 20
             WHEN shared_identifiers >= 1 THEN 10
             ELSE 0
         END AS identifier_score,

         CASE
             WHEN complaint_count >= 3 THEN 20
             WHEN complaint_count >= 2 THEN 15
             WHEN complaint_count >= 1 THEN 10
             ELSE 0
         END AS complaint_score,

         CASE
             WHEN network_connections >= 3 THEN 25
             WHEN network_connections >= 2 THEN 20
             WHEN network_connections >= 1 THEN 10
             ELSE 0
         END AS network_score

    // 5. Calculate total risk score
    WITH a, complaint_count, total_amount,
         shared_identifiers, network_connections,
         amount_score + identifier_score +
         complaint_score + network_score AS risk_score

    RETURN
        a.id AS account_id,
        complaint_count,
        total_amount,
        shared_identifiers,
        network_connections,
        risk_score,

        CASE
            WHEN risk_score >= 70 THEN 'High'
            WHEN risk_score >= 40 THEN 'Medium'
            ELSE 'Low'
        END AS risk_level

    ORDER BY risk_score DESC
    """

    return run_query(query)


def get_graph_data():
    query = """
    MATCH (c:Complaint)-[r]->(e)
    WHERE e:Account OR e:UPI OR e:Device

    RETURN DISTINCT
        c.id AS complaint_id,
        type(r) AS relationship,
        labels(e)[0] AS entity_type,
        e.id AS entity_id
    """

    records = run_query(query)

    nodes = {}
    edges = {}

    for record in records:
        complaint_id = str(record["complaint_id"])
        entity_id = str(record["entity_id"])
        entity_type = record["entity_type"]
        relationship = record["relationship"]

        complaint_node_id = f"Complaint_{complaint_id}"

        nodes[complaint_node_id] = {
            "data": {
                "id": complaint_node_id,
                "label": complaint_id,
                "type": "Complaint"
            }
        }

        entity_node_id = f"{entity_type}_{entity_id}"

        nodes[entity_node_id] = {
            "data": {
                "id": entity_node_id,
                "label": entity_id,
                "type": entity_type
            }
        }

        edge_id = f"{complaint_node_id}_{relationship}_{entity_node_id}"

        edges[edge_id] = {
            "data": {
                "id": edge_id,
                "source": complaint_node_id,
                "target": entity_node_id,
                "label": relationship
            }
        }

    return {
        "nodes": list(nodes.values()),
        "edges": list(edges.values()),
        "total_nodes": len(nodes),
        "total_edges": len(edges)
    }
