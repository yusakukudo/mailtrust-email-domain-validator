#!/usr/bin/env bash
# MailTrust API cURL Examples (all 4 authenticated endpoints)
#
# Usage:
#   export MAILTRUST_API_KEY="YOUR_API_KEY"
#   ./examples/curl_examples.sh

set -euo pipefail

BASE_URL="${MAILTRUST_BASE_URL:-https://mailtrust-api.duckdns.org}"
API_KEY="${MAILTRUST_API_KEY:-YOUR_API_KEY}"

echo "=== 1. Validate Email (/v1/validate/email) ==="
curl -sS -f "${BASE_URL}/v1/validate/email?email=test%40gmial.com" \
  -H "X-Gateway-Secret: ${API_KEY}" | python3 -m json.tool

echo ""
echo "=== 2. Validate Domain (/v1/validate/domain) ==="
curl -sS -f "${BASE_URL}/v1/validate/domain?domain=google.com" \
  -H "X-Gateway-Secret: ${API_KEY}" | python3 -m json.tool

echo ""
echo "=== 3. Batch Email Validation (/v1/validate/batch) ==="
curl -sS -f -X POST "${BASE_URL}/v1/validate/batch" \
  -H "X-Gateway-Secret: ${API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "emails": [
      "alice@stripe.com",
      "temp@mailinator.com",
      "user@gmial.com"
    ],
    "check_avatar": false
  }' | python3 -m json.tool

echo ""
echo "=== 4. Signup Fraud Enrichment (/v1/enrich/signup) ==="
curl -sS -f "${BASE_URL}/v1/enrich/signup?email=test%40mailinator.com&ip=1.1.1.1" \
  -H "X-Gateway-Secret: ${API_KEY}" | python3 -m json.tool
