/**
 * ScamShield AI Engine — Core classifier.
 *
 * Weighted feature scorer — no model download, no network, fully synchronous.
 * Each feature contributes score delta(s) to one or more risk buckets.
 * The bucket with the highest accumulated score determines the risk label.
 * Final score is clamped to 0–100.
 */
import { extractFeatures } from "./features";
// ── Main classifier ───────────────────────────────────────────────────────────
/**
 * Classifies the risk of a user action based on the full context.
 * Returns a structured verdict with a score (0–100), label, confidence,
 * and human-readable explanation strings.
 *
 * This is the primary export used by both the extension content script
 * and the SDK core.
 */
export function classifyActionRisk(ctx) {
    const buckets = {
        safe: 0,
        data_leakage: 0,
        credential_theft: 0,
        scam_form: 0,
        suspicious_link: 0,
    };
    const explanation = [];
    const f = extractFeatures(ctx);
    // ── Safe destination bonus ───────────────────────────────────────────────
    if (f.isKnownSafeDestination) {
        buckets.safe += 30;
        // Still check for data leakage even on safe destinations
    }
    // ── Unknown destination ──────────────────────────────────────────────────
    if (f.isUnknownDestination) {
        buckets.data_leakage += 20;
        if (!f.isKnownSafeDestination) {
            explanation.push("Destination is not a recognised safe service");
        }
    }
    // ── HTTP-only (no TLS) ───────────────────────────────────────────────────
    if (f.isHttpOnly) {
        buckets.scam_form += 25;
        buckets.suspicious_link += 25;
        explanation.push("Connection uses HTTP without encryption — a serious warning sign");
    }
    // ── Typo-squatting ───────────────────────────────────────────────────────
    if (f.typoSquatTarget !== null && f.typoSquatScore <= 2) {
        buckets.credential_theft += 30;
        buckets.scam_form += 30;
        explanation.push(`Domain closely resembles '${f.typoSquatTarget}' (possible typo-squatting, edit distance: ${f.typoSquatScore})`);
    }
    // ── Urgency words ────────────────────────────────────────────────────────
    if (f.hasUrgencyWords) {
        buckets.scam_form += 20;
        explanation.push(`Urgency language detected: "${f.urgencyPhrases[0]}"`);
        if (f.urgencyPhrases.length > 1) {
            explanation.push(`${f.urgencyPhrases.length - 1} additional urgency phrase(s) found`);
        }
    }
    // ── Brand impersonation ──────────────────────────────────────────────────
    if (f.hasBrandImpersonation !== null) {
        buckets.credential_theft += 35;
        explanation.push(`Page mentions '${f.hasBrandImpersonation}' but the domain is not the official site`);
    }
    // ── Sensitive form labels ────────────────────────────────────────────────
    if (f.formLabelsAreSensitive) {
        buckets.credential_theft += 25;
        explanation.push("Form collects sensitive credentials (password, card number, ID, or similar)");
    }
    // ── Behaviour: pasted data ───────────────────────────────────────────────
    if (f.pastedSensitiveData) {
        buckets.data_leakage += 15;
        explanation.push("Sensitive data was pasted rather than typed — possible clipboard exfiltration");
    }
    // ── Behaviour: fast submit ───────────────────────────────────────────────
    if (f.fastSubmit) {
        buckets.scam_form += 20;
        explanation.push("Form submitted unusually quickly after page load — possible automated scam");
    }
    // ── High-criticality detection categories ───────────────────────────────
    if (f.hasHighCriticalityCategories) {
        buckets.data_leakage += 20;
        explanation.push("High-criticality data detected (API key, credit card, or IBAN)");
    }
    // ── Many categories detected ─────────────────────────────────────────────
    if (f.categoryCount >= 3) {
        buckets.data_leakage += 15;
        explanation.push(`${f.categoryCount} sensitive data categories detected simultaneously`);
    }
    // ── High match volume ─────────────────────────────────────────────────────
    if (f.matchVolume >= 5) {
        buckets.data_leakage += 10;
        explanation.push(`High volume of sensitive items found (${f.matchVolume} matches)`);
    }
    // ── Link-click + typo-squat combination ──────────────────────────────────
    if (f.userActionIsLinkClick && f.typoSquatTarget !== null && f.typoSquatScore <= 2) {
        buckets.suspicious_link += 35;
        explanation.push(`Suspicious link clicked — destination may impersonate '${f.typoSquatTarget}'`);
    }
    // ── Suspicious URL path ───────────────────────────────────────────────────
    if (f.hasSuspiciousPath) {
        buckets.suspicious_link += 20;
        buckets.credential_theft += 15;
        explanation.push("URL path matches phishing patterns (e.g. /login, /verify, /confirm)");
    }
    // ── IP address destination ────────────────────────────────────────────────
    if (f.isIPAddress) {
        buckets.suspicious_link += 30;
        buckets.scam_form += 20;
        explanation.push("Destination is a bare IP address — not typical of legitimate services");
    }
    // ── Subdomain brand abuse ─────────────────────────────────────────────────
    if (f.hasSubdomainOfBrand) {
        buckets.suspicious_link += 25;
        buckets.credential_theft += 20;
        explanation.push("URL abuses a known brand name in its subdomain (e.g. paypal.evil.com)");
    }
    // ── Redirect parameter ────────────────────────────────────────────────────
    if (f.hasRedirectParam) {
        buckets.suspicious_link += 15;
        explanation.push("URL contains a redirect parameter — common in phishing links");
    }
    // ── @ symbol in URL ───────────────────────────────────────────────────────
    if (f.hasAtSymbol) {
        buckets.suspicious_link += 40;
        explanation.push("URL contains '@' — a known technique to disguise the real destination");
    }
    // ── Determine winning label ───────────────────────────────────────────────
    const entries = Object.entries(buckets).sort((a, b) => b[1] - a[1]);
    const [winLabel, winScore] = entries[0];
    const secondScore = entries[1][1];
    // If no risk signals fired at all, declare safe
    const label = winScore === 0 ? "safe" : winLabel;
    const score = Math.min(100, Math.max(0, winScore));
    // Confidence: how dominant the winning bucket is over the second-place bucket
    const confidence = winScore === 0
        ? 1.0
        : secondScore === 0
            ? 1.0
            : Math.min(1.0, winScore / (winScore + secondScore));
    if (explanation.length === 0) {
        explanation.push("No significant risk signals detected");
    }
    return {
        score,
        label,
        confidence: Math.round(confidence * 100) / 100,
        explanation,
    };
}
//# sourceMappingURL=classifier.js.map