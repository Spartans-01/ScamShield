/**
 * ScamShield SDK + Python AI Backend Integration Example
 *
 * This example shows how to connect the SDK to your scamshield-ai-service
 * Python backend running at http://localhost:8000
 */

import { ScamShield } from "@scamshield/sdk-core";

// ────────────────────────────────────────────────────────────────────────
// Option 1: Static API (Recommended) with Backend Configuration
// ────────────────────────────────────────────────────────────────────────

// Initialize ScamShield with backend AI service
ScamShield.init({
  mode: "strict",
  enableReplay: true,
  aiBackend: {
    baseUrl: "http://localhost:8000", // Your Python service
    timeout: 5000,
    enabled: true,
  },
  policies: [
    {
      id: "block-secrets",
      organizationId: "org-1",
      name: "Block API Secrets",
      enabled: true,
      action: "block",
      categories: ["secret"],
    },
  ],
  onDetection: (result) => {
    console.log("🚨 Sensitive data detected:", result);
  },
});

// Protect all forms on the page
ScamShield.autoProtect({
  onBlocked: (result) => {
    console.warn("❌ Form submission blocked:", result);
    alert(`This looks risky: ${result.aiRisk.explanation.join(", ")}`);
  },
});

// ────────────────────────────────────────────────────────────────────────
// Option 2: Using scanAsync() for Individual Text
// ────────────────────────────────────────────────────────────────────────

async function scanUserInput(text: string) {
  const shield = ScamShield.getInstance();

  // Call async scan which uses the backend AI service
  const result = await shield.scanAsync(text, {
    context: "user-form",
    pageTitle: document.title,
    pageTextSnippet: document.body.innerText.slice(0, 500),
  });

  console.log("📊 Scan Result:");
  console.log(`   Detection: ${result.detection.categories.join(", ")}`);
  console.log(`   AI Risk: ${result.aiRisk.label} (score: ${result.aiRisk.score})`);
  console.log(`   AI Confidence: ${Math.round(result.aiRisk.confidence * 100)}%`);
  console.log(`   Explanation: ${result.aiRisk.explanation.join("; ")}`);
  console.log(`   Should Block: ${result.shouldBlock}`);

  return result;
}

// ────────────────────────────────────────────────────────────────────────
// Option 3: Instance API for Testing
// ────────────────────────────────────────────────────────────────────────

async function testWithCustomConfig() {
  const shield = new ScamShield({
    mode: "warn-only",
    aiBackend: {
      baseUrl: "http://localhost:8000",
      timeout: 3000,
      enabled: true,
    },
  });

  // Sync scan (uses local fallback classifier)
  const syncResult = shield.scan("My credit card is 4532123456789012", {
    context: "test",
  });
  console.log("Sync result (local classifier):", syncResult.aiRisk.label);

  // Async scan (calls backend AI service)
  const asyncResult = await shield.scanAsync(
    "My credit card is 4532123456789012",
    {
      context: "test",
      pageTitle: "Checkout Page",
    }
  );
  console.log("Async result (backend AI):", asyncResult.aiRisk.label);
}

// ────────────────────────────────────────────────────────────────────────
// Option 4: Form Protection with Backend AI
// ────────────────────────────────────────────────────────────────────────

function protectCheckoutForm() {
  ScamShield.protectForm("#checkout-form", {
    context: "payment-form",
    onBlocked: (result) => {
      // The aiRisk comes from the backend AI service
      console.log("💳 Payment form blocked by AI:", result.aiRisk);
      showPaymentError(result);
    },
    onWarning: (result) => {
      console.log("⚠️ Payment warning (allowed after warning):", result.aiRisk);
      showPaymentWarning(result);
    },
  });
}

// ────────────────────────────────────────────────────────────────────────
// Option 5: Fetch Request Protection with Backend AI
// ────────────────────────────────────────────────────────────────────────

async function submitPaymentWithProtection(payload: Record<string, unknown>) {
  const shield = ScamShield.getInstance();

  const response = await shield.protectFetch("/api/payment/submit", {
    method: "POST",
    body: JSON.stringify(payload),
    headers: { "Content-Type": "application/json" },
  }, {
    context: "payment-api",
    onBlocked: (result) => {
      console.log("🚫 API request blocked:", result.aiRisk.explanation);
    },
  });

  if (!response) {
    console.log("Request was blocked by protection layer");
    return null;
  }

  return response.json();
}

// ────────────────────────────────────────────────────────────────────────
// Backend Response Mapping
// ────────────────────────────────────────────────────────────────────────

/**
 * Your Python backend returns:
 * {
 *   "is_phishing": false,
 *   "risk_score": 0.318,           // 0-1
 *   "confidence": 0.682,           // 0-1
 *   "risk_level": "suspicious",    // safe | suspicious | high_risk
 *   "explanation": "URL has some concerning characteristics..."
 * }
 *
 * The SDK maps this to AiActionRisk:
 * {
 *   "score": 32,                   // 0-100 (risk_score × 100)
 *   "label": "suspicious_link",    // Based on is_phishing and detected categories
 *   "confidence": 0.682,           // Direct pass-through
 *   "explanation": ["URL has..."]  // Wrapped in array
 * }
 */

// ────────────────────────────────────────────────────────────────────────
// Fallback Behavior
// ────────────────────────────────────────────────────────────────────────

/**
 * If the backend is unavailable:
 * 1. Network error (timeout, connection refused)
 * 2. Backend returns non-200 status
 * 3. Backend response is malformed
 *
 * The SDK automatically falls back to the local classifier without throwing.
 * Check browser console for warning: "[ScamShield AI] Backend error (...)..."
 */

// ────────────────────────────────────────────────────────────────────────
// Production Deployment Checklist
// ────────────────────────────────────────────────────────────────────────

/**
 * When deploying to production:
 *
 * ✅ Backend Service (scamshield-ai-service):
 *    - Running on a reliable server (not localhost)
 *    - HTTPS enabled
 *    - Proper CORS headers set
 *    - Model and features loaded successfully
 *    - Response time < 5 seconds typical
 *
 * ✅ SDK Configuration:
 *    - Set baseUrl to production backend URL
 *    - Increase timeout if backend is slower (default: 5000ms)
 *    - Enable detailed logging for troubleshooting
 *    - Test fallback by temporarily disabling backend
 *
 * ✅ Monitoring:
 *    - Track backend availability/latency
 *    - Log scanner decisions (AI risk, action taken)
 *    - Monitor false positives/negatives
 *    - Set alerts for backend downtime
 */

export { scanUserInput, testWithCustomConfig, protectCheckoutForm, submitPaymentWithProtection };
