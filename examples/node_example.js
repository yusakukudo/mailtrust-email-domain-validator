/**
 * MailTrust API Node.js Quickstart Example (Node 18+ native fetch).
 *
 * Usage:
 *   export MAILTRUST_API_KEY="YOUR_API_KEY"
 *   node examples/node_example.js
 */

const BASE_URL = process.env.MAILTRUST_BASE_URL || "https://mailtrust-api.duckdns.org";
const API_KEY = process.env.MAILTRUST_API_KEY || "YOUR_API_KEY";

const HEADERS = {
  "X-Gateway-Secret": API_KEY,
  "Content-Type": "application/json",
};

async function requestJson(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...HEADERS,
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`HTTP ${response.status}: ${errorBody}`);
  }

  return response.json();
}

async function main() {
  console.log("=== 1. Validate Email (GET /v1/validate/email) ===");
  const emailResult = await requestJson(
    `/v1/validate/email?email=${encodeURIComponent("test@gmial.com")}`
  );
  console.log(JSON.stringify(emailResult, null, 2));

  console.log("\n=== 2. Validate Domain (GET /v1/validate/domain) ===");
  const domainResult = await requestJson(
    `/v1/validate/domain?domain=${encodeURIComponent("google.com")}`
  );
  console.log(JSON.stringify(domainResult, null, 2));

  console.log("\n=== 3. Batch Validation (POST /v1/validate/batch) ===");
  const batchResult = await requestJson("/v1/validate/batch", {
    method: "POST",
    body: JSON.stringify({
      emails: ["alice@stripe.com", "temp@mailinator.com", "user@gmial.com"],
      check_avatar: false,
    }),
  });
  console.log(JSON.stringify(batchResult, null, 2));

  console.log("\n=== 4. Enrich Signup (POST /v1/enrich/signup) ===");
  const signupResult = await requestJson("/v1/enrich/signup", {
    method: "POST",
    body: JSON.stringify({
      email: "test@mailinator.com",
      ip: "1.1.1.1",
      user_agent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      check_avatar: true,
    }),
  });
  console.log(JSON.stringify(signupResult, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
