import type {
  DetectionResult,
  DetectionCategory,
  RiskLevel,
  RiskResult,
  RiskSignal,
  PolicyAction,
} from "@scamshield/shared-types";

// ── Category base risk weights (0–100) ──────────────────────────────────────

/**
 * Base risk score per detection category.
 * Reflects regulatory severity and real-world exploit potential.
 */
const CATEGORY_RISK: Record<string, number> = {
  secret: 95,       // API keys, passwords, tokens — immediate system compromise
  credit_card: 90,  // PCI-DSS regulated, fraud risk
  iban: 85,         // Banking data, civil/criminal liability
  swift_bic: 80,    // International transfer routing exposure
  hr_data: 75,      // GDPR Art. 9 sensitive (salary, SSN, tax ID)
  address: 55,      // Physical location data, GDPR Art. 4
  email: 50,        // PII, GDPR Art. 4 identity
  phone: 45,        // Direct identification vector
  employee_id: 40,  // Internal identifier, limited standalone risk
  customer_id: 35,  // Linkage risk, low standalone impact
  custom_keyword: 60, // Organisation-defined, treated as confidential
};

// ── Tool-specific risk multipliers ──────────────────────────────────────────

/**
 * Multipliers applied per destination AI tool.
 * Reflects how clear the tool's data-retention and training-use policies are.
 * 1.0 = neutral; >1.0 = elevated governance concern.
 */
const TOOL_RISK_MULTIPLIER: Record<string, number> = {
  chatgpt: 1.0,    // OpenAI enterprise tier has data protection options
  claude: 1.0,     // Anthropic's commercial API has clear data policies
  gemini: 1.05,    // Google's broad data collection policies
  perplexity: 1.1, // Startup-tier, less enterprise-grade DPA available
};

// ── Dangerous category combinations ─────────────────────────────────────────

/**
 * Pairs of categories whose simultaneous presence significantly raises
 * exfiltration / fraud / data-breach risk.
 * Tuple: [catA, catB, bonusPoints]
 */
const HIGH_RISK_CORRELATIONS: [DetectionCategory, DetectionCategory, number][] = [
  ["credit_card", "email",       20], // Payment + identity → fraud
  ["iban",        "email",       15], // Banking + identity → financial exfiltration
  ["secret",      "email",       10], // Credentials + identity → account takeover
  ["hr_data",     "employee_id", 10], // Complete HR record exposure
  ["iban",        "swift_bic",    5], // Full international banking details
  ["credit_card", "address",     10], // Cardholder billing data completeness
];

// ── Core function ────────────────────────────────────────────────────────────

/**
 * Calculates a composite risk score for a detection result being sent to a
 * specific AI tool.
 *
 * Score components:
 *  1. Category criticality — worst-case single-category score
 *  2. Volume — more distinct sensitive items = higher exposure
 *  3. Category correlation — dangerous combinations add bonus points
 *  4. Tool risk — per-tool multiplier for governance uncertainty
 *
 * Returns a structured RiskResult with score (0–100), level, explanation
 * signals, and a policy-aligned recommendation.
 */
export function calculateRisk(detection: DetectionResult, toolId: string): RiskResult {
  const signals: RiskSignal[] = [];
  let score = 0;

  // 1. Category criticality
  const catScores = detection.categories.map((c) => CATEGORY_RISK[c] ?? 30);
  const maxCatScore = catScores.length > 0 ? Math.max(...catScores) : 0;

  if (maxCatScore > 0) {
    const topCat = detection.categories.find((c) => (CATEGORY_RISK[c] ?? 30) === maxCatScore);
    signals.push({
      signal: "category_criticality",
      weight: maxCatScore,
      description: `Highest-risk data type: ${topCat ?? "unknown"} (${maxCatScore} pts)`,
      categories: topCat ? [topCat] : [],
    });
    score += maxCatScore;
  }

  // 2. Volume of matches
  const matchCount = detection.matches.length;
  if (matchCount > 1) {
    const volBonus = Math.min((matchCount - 1) * 5, 25);
    signals.push({
      signal: "volume",
      weight: volBonus,
      description: `${matchCount} sensitive items detected (+${volBonus} pts)`,
      count: matchCount,
    });
    score += volBonus;
  }

  // 3. Multi-category correlation
  const detectedCats = new Set(detection.categories);
  for (const [catA, catB, bonus] of HIGH_RISK_CORRELATIONS) {
    if (detectedCats.has(catA) && detectedCats.has(catB)) {
      signals.push({
        signal: "category_correlation",
        weight: bonus,
        description: `Combination of ${catA} + ${catB} increases exfiltration risk (+${bonus} pts)`,
        categories: [catA, catB],
      });
      score += bonus;
    }
  }

  // 4. Tool risk multiplier
  const multiplier = TOOL_RISK_MULTIPLIER[toolId] ?? 1.0;
  if (multiplier !== 1.0) {
    const extra = Math.round(score * (multiplier - 1.0));
    if (extra > 0) {
      signals.push({
        signal: "destination_risk",
        weight: extra,
        description: `Destination "${toolId}" has an elevated organisational risk weight (+${extra} pts)`,
      });
      score = Math.round(score * multiplier);
    }
  }

  const finalScore = Math.min(Math.round(score), 100);
  const level = scoreToLevel(finalScore);

  return {
    score: finalScore,
    level,
    signals,
    recommendation: levelToAction(level),
  };
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function scoreToLevel(score: number): RiskLevel {
  if (score >= 80) return "critical";
  if (score >= 60) return "high";
  if (score >= 35) return "medium";
  return "low";
}

function levelToAction(level: RiskLevel): PolicyAction {
  if (level === "critical" || level === "high") return "block";
  if (level === "medium") return "warn";
  return "allow";
}
