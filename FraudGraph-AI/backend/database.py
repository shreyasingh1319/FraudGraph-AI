
import os
from neo4j import GraphDatabase
from dotenv import load_dotenv

load_dotenv()

URI = os.getenv("NEO4J_URI")
USERNAME = os.getenv("NEO4J_USERNAME")
PASSWORD = os.getenv("NEO4J_PASSWORD")
DATABASE = os.getenv("NEO4J_DATABASE", "neo4j")

if not URI or not USERNAME or not PASSWORD:
    raise ValueError("Neo4j credentials are missing from .env")

driver = GraphDatabase.driver(
    URI,
    auth=(USERNAME, PASSWORD)
)

def verify_connection():
    driver.verify_connectivity()
    return True

def run_query(query, parameters=None):
    with driver.session(database=DATABASE) as session:
        result = session.run(query, parameters or {})
        return [record.data() for record in result]

def close_connection():
    driver.close()
