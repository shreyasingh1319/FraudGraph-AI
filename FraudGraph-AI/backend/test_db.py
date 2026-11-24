
from database import run_query

try:
    result = run_query(
        "CREATE (n:Test {name: 'FraudGraph AI'}) "
        "RETURN n.name AS name"
    )

    print("Database test successful!")
    print(result)

except Exception as error:
    print("Database test failed!")
    print(error)
