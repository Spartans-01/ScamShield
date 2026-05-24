/**
 * AI Backend Client
 *
 * Communicates with the scamshield-ai-service Python backend to classify action risk.
 * Falls back to local classifier if backend is unavailable.
 */

import type { AiActionRisk, DetectionResult } from "@scamshield/shared-types";
import type { ScanOptions } from "./types";
import { fallbackClassifyRisk } from "./ai-fallback";

// ── Backend response types ─────────────────────────────────────────────────

interface BackendPredictionResponse {
  is_phishing: boolean;
  risk_score: number; // 0-1
  confidence: number; // 0-1
  risk_level: "safe" | "suspicious" | "high_risk";
  explanation: string;
}

// ── Configuration ─────────────────────────────────────────────────────────

export interface AiBackendConfig {
  /** Backend service URL (e.g. "http://localhost:8000") */
  baseUrl: string;
  /** Timeout in milliseconds for backend requests */
  timeout?: number;
  /** If true, use backend; if false, always use fallback */
  enabled?: boolean;
}

// ── Singleton client ──────────────────────────────────────────────────────

let _backendConfig: AiBackendConfig | null = null;

/**
 * Configure the AI backend client.
 * Call this once during app initialization.
 *
 * ```ts
 * configureAiBackend({
 *   baseUrl: "http://localhost:8000",
 *   timeout: 5000,
 *   enabled: true
 * });
 * ```
 */
export function configureAiBackend(config: AiBackendConfig): void {
  _backendConfig = config;
}

/**
 * Get the current backend configuration.
 */
export function getAiBackendConfig(): AiBackendConfig | null {
  return _backendConfig;
}

// ── Mapping functions ─────────────────────────────────────────────────────

/**
 * Map backend response to SDK AiActionRisk interface.
 */
function mapBackendResponseToAiRisk(
  response: BackendPredictionResponse,
  detection: DetectionResult,
): AiActionRisk {
  // Convert risk_score (0-1) to score (0-100)
  const score = Math.round(response.risk_score * 100);

  // Map backend risk_level to SDK label
  let label: AiActionRisk["label"] = "safe";
  if (response.is_phishing) {
    label = "scam_form";
  } else if (response.risk_level === "high_risk") {
    label = "credential_theft";
  } else if (response.risk_level === "suspicious") {
    // Determine label based on detected categories
    const hasCreds = detection.categories.some((c) =>
      ["secret", "email", "phone"].includes(c),
    );
    const hasFinancial = detection.categories.some((c) =>
      ["credit_card", "iban", "swift_bic"].includes(c),
    );
    label = hasCreds ? "credential_theft" : hasFinancial ? "data_leakage" : "suspicious_link";
  }

  return {
    score,
    label,
    confidence: response.confidence,
    explanation: [response.explanation],
  };
}

/**
 * Build request payload for the backend service.
 */
interface BackendPredictionRequest {
  destination_url: string;
  page_title?: string;
  page_text_snippet?: string;
  form_labels?: string[];
  detected_categories: string[];
  match_count: number;
  user_action: string;
}

function buildBackendRequest(
  detection: DetectionResult,
  options: ScanOptions = {},
): BackendPredictionRequest {
  return {
    destination_url: options.context ?? "unknown",
    page_title: options.pageTitle,
    page_text_snippet: options.pageTextSnippet,
    form_labels: options.formLabels,
    detected_categories: detection.categories,
    match_count: detection.matches.length,
    user_action: options.userAction ?? "form_submit",
  };
}

// ── Core API ──────────────────────────────────────────────────────────────

/**
 * Classify action risk using the backend AI service, with fallback to local classifier.
 *
 * @param detection Detection result from the detection engine
 * @param options Scan options (context, page info, etc.)
 * @returns AI action risk classification
 */
export async function classifyActionRiskWithBackend(
  detection: DetectionResult,
  options: ScanOptions = {},
): Promise<AiActionRisk> {
  const config = getAiBackendConfig();

  // If backend not configured or disabled, use fallback
  if (!config || !config.enabled) {
    return fallbackClassifyRisk(detection, options);
  }

  try {
    const payload = buildBackendRequest(detection, options);

    const controller = new AbortController();
    const timeoutMs = config.timeout ?? 5000;
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const response = await fetch(`${config.baseUrl}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      console.warn(
        `[ScamShield AI] Backend returned ${response.status}, using fallback classifier`,
      );
      return fallbackClassifyRisk(detection, options);
    }

    const data = (await response.json()) as BackendPredictionResponse;
    const aiRisk = mapBackendResponseToAiRisk(data, detection);

    return aiRisk;
  } catch (error) {
    // Network error, timeout, or parse error — fall back to local classifier
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.warn(`[ScamShield AI] Backend error (${errorMsg}), using fallback classifier`);
    return fallbackClassifyRisk(detection, options);
  }
}

/**
 * Synchronous version that uses the local fallback (for non-async contexts).
 * Does NOT call the backend.
 *
 * Use classifyActionRiskWithBackend() for actual backend integration.
 */
export function classifyActionRiskSync(
  detection: DetectionResult,
  options: ScanOptions = {},
): AiActionRisk {
  return fallbackClassifyRisk(detection, options);
}
