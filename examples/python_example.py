"""MailTrust API Python Quickstart Example.

Requires:
    pip install requests

Usage:
    export MAILTRUST_API_KEY="YOUR_API_KEY"
    python3 examples/python_example.py
"""

import json
import os
import requests

BASE_URL = os.getenv("MAILTRUST_BASE_URL", "https://mailtrust-api.duckdns.org")
API_KEY = os.getenv("MAILTRUST_API_KEY", "YOUR_API_KEY")

HEADERS = {
    "X-Gateway-Secret": API_KEY,
    "Content-Type": "application/json",
}


def validate_email(email: str, check_avatar: bool = True) -> dict:
    """Validate and enrich a single email address."""
    response = requests.get(
        f"{BASE_URL}/v1/validate/email",
        headers=HEADERS,
        params={"email": email, "check_avatar": str(check_avatar).lower()},
        timeout=15,
    )
    response.raise_for_status()
    return response.json()


def enrich_signup(
    email: str,
    ip: str | None = None,
    user_agent: str | None = None,
) -> dict:
    """Score signup fraud risk combining email, IP, and User-Agent signals."""
    payload = {
        "email": email,
        "ip": ip,
        "user_agent": user_agent,
        "check_avatar": True,
    }
    response = requests.post(
        f"{BASE_URL}/v1/enrich/signup",
        headers=HEADERS,
        json=payload,
        timeout=15,
    )
    response.raise_for_status()
    return response.json()


if __name__ == "__main__":
    print("=== 1. Email Validation (/v1/validate/email) ===")
    email_result = validate_email("test@gmial.com")
    print(json.dumps(email_result, indent=2))

    print("\n=== 2. Signup Fraud Enrichment (/v1/enrich/signup) ===")
    signup_result = enrich_signup(
        email="test@mailinator.com",
        ip="1.1.1.1",
        user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
    )
    print(json.dumps(signup_result, indent=2))
