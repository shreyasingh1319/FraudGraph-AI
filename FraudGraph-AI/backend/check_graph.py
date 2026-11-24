
from database import run_query

result = run_query("""
MATCH (n)
RETURN labels(n) AS node_type, count(n) AS total
ORDER BY node_type
""")

print("FraudGraph AI - Graph Summary")
for item in result:
    print(item)

relationships = run_query("""
MATCH ()-[r]->()
RETURN type(r) AS relationship, count(r) AS total
ORDER BY relationship
""")

print("\nRelationships:")
for item in relationships:
    print(item)
