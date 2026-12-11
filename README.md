# MailTrust API — Email Validation, Disposable Detection & Signup Fraud API

[![Version](https://img.shields.io/badge/API-v2.0.0-blue.svg)](https://mailtrust-api.duckdns.org/openapi.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![OpenAPI 3.1](https://img.shields.io/badge/OpenAPI-3.1.0-orange.svg)](https://mailtrust-api.duckdns.org/openapi.json)

High-speed **email validation**, **disposable email detection**, **typo auto-correction**, **domain & company intelligence**, and **signup fraud risk scoring** via a single JSON REST API.

- **Production Gateway:** `https://mailtrust-api.duckdns.org`
- **Interactive Spec (OpenAPI 3.1):** `https://mailtrust-api.duckdns.org/openapi.json`
- **Available On:**
  - **Zyla API Hub:** `[Zyla API Hub URL]`
  - **API.market:** `[API.market URL]`
  - **RapidAPI:** `[RapidAPI URL]`

---

## Key Capabilities

- **109,993+ Disposable Email Domains:** Instant SQLite-backed detection of throwaway inbox providers (`mailinator.com`, `guerrillamail.com`, typosquatting domains, and more).
- **Sub-20ms Cached DNS & Hygiene Lookups:** Live MX, SPF, DMARC (`p=none|quarantine|reject`), BIMI, and MTA-STS verification with in-memory/SQLite caching (`"cached": true`).
- **Canonical Alias Stripping:** Normalizes Gmail, Outlook, and Proton `+tag` and dot-variations (`j.ohn+promo@gmail.com` -> `canonical_email: "john@gmail.com"`, `is_alias: true`) to prevent multi-account promo abuse.
- **Typo Auto-Fix (`did_you_mean`):** Catches common domain misspellings (e.g., `test@gmial.com` -> `"did_you_mean": "test@gmail.com"`) before bad signups enter your CRM.
- **Tranco Top 1M Company Intelligence:** Identifies established B2B domains with `domain_rank`, `is_established_company`, inferred `company_name`, and `mail_provider` (Google Workspace, Microsoft 365, etc.).
- **Tor, VPN & Datacenter Signup IP Risk:** Matches client IPv4 addresses against 59,377+ risk CIDRs plus User-Agent bot/headless detection, outputting an actionable `signup_risk_score` (0-100) and `recommended_action` (`allow`, `require_verification`, or `block`).
- **50-Email Concurrent Batch Validation:** Validate up to 50 email addresses in a single `POST /v1/validate/batch` call with aggregate verdict summaries.

---

## Endpoints Overview

| Method | Path | Description | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Service status and loaded dataset counts (`109,993` disposable, `1,000,000` ranked domains, `59,377` risk CIDRs) | Public |
| `GET` / `POST` | `/v1/validate/email` | Normalize email, strip aliases, detect typos, check Gravatar, and run MX/SPF/DMARC/BIMI/MTA-STS checks | `X-Gateway-Secret` |
| `GET` / `POST` | `/v1/validate/domain` | Evaluate domain email readiness, Tranco rank, company inference, typo suggestion, and DNS security posture | `X-Gateway-Secret` |
| `POST` | `/v1/validate/batch` | Concurrently validate 1 to 50 email addresses and return aggregate counts + per-email details | `X-Gateway-Secret` |
| `GET` / `POST` | `/v1/enrich/signup` | Combine email intelligence, Tor/datacenter IP risk, and User-Agent bot signals into `recommended_action` | `X-Gateway-Secret` |

### Authentication

Direct gateway requests authenticate via the `X-Gateway-Secret` header (the gateway also accepts `X-RapidAPI-Proxy-Secret`):

```http
X-Gateway-Secret: YOUR_API_KEY
```

When calling through **Zyla API Hub**, **API.market**, or **RapidAPI**, use the marketplace proxy URL and key header provided in your marketplace dashboard.

---

## Real Sample JSON Responses

All examples below are live `200 OK` responses returned by `https://mailtrust-api.duckdns.org`.

### 1. Email Validation & Typo Auto-Fix (`GET /v1/validate/email?email=test@gmial.com`)

```json
{
  "email": "test@gmial.com",
  "normalized_email": "test@gmial.com",
  "canonical_email": "test@gmial.com",
  "is_alias": false,
  "did_you_mean": "test@gmail.com",
  "valid_syntax": true,
  "local_part": "test",
  "domain": "gmial.com",
  "domain_rank": 135993,
  "is_established_company": false,
  "company_name": null,
  "is_disposable": true,
  "is_free_provider": false,
  "is_role_account": false,
  "has_gravatar": false,
  "has_mx": false,
  "mx_records": [],
  "mail_provider": "None",
  "spf": {
    "present": false,
    "record": null
  },
  "dmarc": {
    "present": false,
    "policy": null,
    "record": null
  },
  "bimi": {
    "present": false,
    "record": null
  },
  "mta_sts": {
    "present": false,
    "record": null
  },
  "trust_score": 10,
  "verdict": "undeliverable",
  "reasons": [
    "Valid email syntax",
    "No MX records found for domain",
    "Disposable email provider detected",
    "Possible domain typo; did you mean test@gmail.com?"
  ],
  "cached": true
}
```

### 2. Domain & Company Intelligence (`GET /v1/validate/domain?domain=google.com`)

```json
{
  "domain": "google.com",
  "domain_rank": 1,
  "is_established_company": true,
  "company_name": "Google",
  "did_you_mean": null,
  "is_disposable": false,
  "is_free_provider": false,
  "has_mx": true,
  "mx_records": [
    {
      "priority": 10,
      "exchange": "smtp.google.com"
    }
  ],
  "mail_provider": "Google Workspace",
  "spf": {
    "present": true,
    "record": "v=spf1 include:_spf.google.com ~all"
  },
  "dmarc": {
    "present": true,
    "policy": "reject",
    "record": "v=DMARC1; p=reject; rua=mailto:mailauth-reports@google.com"
  },
  "bimi": {
    "present": true,
    "record": "v=BIMI1; l=; a=; lps=googlewallet-noreply-bimi"
  },
  "mta_sts": {
    "present": true,
    "record": "v=STSv1; id=20210803T010101;"
  },
  "trust_score": 100,
  "verdict": "deliverable_likely",
  "reasons": [
    "Domain has active MX records",
    "SPF record configured",
    "Enforced DMARC policy configured (p=reject)"
  ],
  "cached": true
}
```

### 3. Signup Fraud & Lead Enrichment (`GET /v1/enrich/signup?email=test@mailinator.com&ip=1.1.1.1`)

```json
{
  "signup_risk_score": 75,
  "recommended_action": "block",
  "signals": [
    "Disposable email provider"
  ],
  "email_intelligence": {
    "email": "test@mailinator.com",
    "normalized_email": "test@mailinator.com",
    "canonical_email": "test@mailinator.com",
    "is_alias": false,
    "did_you_mean": null,
    "valid_syntax": true,
    "local_part": "test",
    "domain": "mailinator.com",
    "domain_rank": 43704,
    "is_established_company": false,
    "company_name": null,
    "is_disposable": true,
    "is_free_provider": false,
    "is_role_account": false,
    "has_gravatar": false,
    "has_mx": true,
    "mx_records": [
      {
        "priority": 1,
        "exchange": "mail.mailinator.com"
      },
      {
        "priority": 1,
        "exchange": "mail2.mailinator.com"
      }
    ],
    "mail_provider": "Custom / Other",
    "spf": {
      "present": true,
      "record": "v=spf1 -all"
    },
    "dmarc": {
      "present": true,
      "policy": "reject",
      "record": "v=DMARC1;p=reject;sp=reject;aspf=s;pct=100"
    },
    "bimi": {
      "present": false,
      "record": null
    },
    "mta_sts": {
      "present": false,
      "record": null
    },
    "trust_score": 20,
    "verdict": "risky",
    "reasons": [
      "Valid email syntax",
      "Disposable email provider detected",
      "Domain has active MX records",
      "SPF record configured",
      "Enforced DMARC policy configured (p=reject)"
    ],
    "cached": true
  },
  "ip_risk": {
    "ip": "1.1.1.1",
    "is_tor": false,
    "is_datacenter_or_vpn": false,
    "risk_type": null
  },
  "user_agent_risk": {
    "user_agent": null,
    "is_automated": false,
    "reason": null
  }
}
```

---

## Quickstart Snippets

### cURL

```bash
curl -s "https://mailtrust-api.duckdns.org/v1/validate/email?email=test@gmial.com" \
  -H "X-Gateway-Secret: YOUR_API_KEY"
```

### Python (`requests`)

```python
import requests

resp = requests.post(
    "https://mailtrust-api.duckdns.org/v1/enrich/signup",
    headers={"X-Gateway-Secret": "YOUR_API_KEY"},
    json={"email": "j.ohn+promo@gmail.com", "ip": "3.23.103.111"},
    timeout=10,
)
resp.raise_for_status()
data = resp.json()
print(data["recommended_action"], data["signup_risk_score"])
```

### Node.js (Native `fetch`)

```javascript
const res = await fetch(
  "https://mailtrust-api.duckdns.org/v1/validate/domain?domain=google.com",
  {
    headers: { "X-Gateway-Secret": process.env.MAILTRUST_API_KEY ?? "YOUR_API_KEY" },
  }
);
const data = await res.json();
console.log(data.company_name, data.trust_score, data.verdict);
```

More runnable examples are included in [`examples/`](examples/):
- [`examples/python_example.py`](examples/python_example.py)
- [`examples/node_example.js`](examples/node_example.js)
- [`examples/curl_examples.sh`](examples/curl_examples.sh)

---

## Integrations & Collections

- **n8n Signup Fraud Guard Workflow:** Import [`n8n/signup-fraud-guard-workflow.json`](n8n/signup-fraud-guard-workflow.json) to receive `POST /signup-check` webhooks, call `/v1/enrich/signup`, and automatically branch on `allow`, `require_verification`, or `block`.
- **Postman Collection (v2.1):** Import [`postman/MailTrust_API.postman_collection.json`](postman/MailTrust_API.postman_collection.json) and set the collection variable `{{API_KEY}}` to test all four core endpoints immediately.

---

## Pricing Overview

MailTrust API is offered across flexible developer and production tiers on our API marketplaces—no long-term contracts, and all endpoints (email, domain, batch up to 50 emails, and signup enrichment) are included on every tier.

| Plan | Best For | Key Features | Link |
| :--- | :--- | :--- | :--- |
| **Free / Sandbox** | Testing & side projects | Monthly free quota, all 4 endpoints, no credit card required | `[Zyla API Hub URL]` |
| **Starter / Pro** | Growing SaaS & B2B signups | High monthly request quota, batch validation (50 emails/req), sub-20ms cached lookups | `[API.market URL]` |
| **Scale / Mega** | High-volume fraud pipelines | High rate limits, priority throughput, full DNS & IP risk scoring | `[RapidAPI URL]` |

> Check the active plan quotas and per-marketplace pricing directly on **Zyla API Hub** (`[Zyla API Hub URL]`), **API.market** (`[API.market URL]`), or **RapidAPI** (`[RapidAPI URL]`).

---

## License

MIT License — see [LICENSE](LICENSE).
