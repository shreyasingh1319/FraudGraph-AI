
from risk_service import calculate_risk

results = calculate_risk()

print("\n===== FraudGraph AI Risk Analysis =====\n")

for account in results:
    print(
        "Account:", account["account_id"],
        "| Shared UPI Accounts:", account["upi_links"],
        "| Shared Device Accounts:", account["device_links"],
        "| Risk Score:", account["risk_score"], "/100"
    )
