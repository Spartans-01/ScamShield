"use strict";
/**
 * proxy/src/index.ts
 * Lightweight Express proxy. Deployed server-side — never shipped in the extension.
 * All external API keys live here via environment variables.
 *
 * Deploy to: Railway, Fly.io, Render, or Cloudflare Workers (see worker.ts)
 *
 * Required env vars:
 *   WHOISXML_API_KEY     — https://whoisxmlapi.com
 *   GOOGLE_SAFE_BROWSING_KEY — https://developers.google.com/safe-browsing
 *   URLSCAN_API_KEY      — https://urlscan.io (optional, has free tier)
 *   ALLOWED_ORIGIN       — Your extension's chrome-extension://ID or *
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
// Only allow requests from the extension
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        const allowed = process.env.ALLOWED_ORIGIN || "*";
        if (allowed === "*" || !origin || origin.startsWith("chrome-extension://")) {
            callback(null, true);
        }
        else {
            callback(new Error("Not allowed by CORS"));
        }
    }
}));
app.use(express_1.default.json());
// ─── Rate limiting (simple in-memory) ────────────────────────────────────────
const rateMap = new Map();
function rateLimit(ip, limit = 60, windowMs = 60000) {
    const now = Date.now();
    const entry = rateMap.get(ip);
    if (!entry || now > entry.resetAt) {
        rateMap.set(ip, { count: 1, resetAt: now + windowMs });
        return true;
    }
    entry.count++;
    return entry.count <= limit;
}
app.use((req, res, next) => {
    const ip = req.ip || "unknown";
    if (!rateLimit(ip)) {
        res.status(429).json({ error: "Rate limit exceeded" });
        return;
    }
    next();
});
// ─── Domain intelligence endpoint ─────────────────────────────────────────────
app.get("/domain-intel", async (req, res) => {
    const domain = req.query.domain;
    if (!domain)
        return res.status(400).json({ error: "domain required" });
    // Validate — never proxy arbitrary user-supplied strings
    if (!/^[a-zA-Z0-9.-]+$/.test(domain)) {
        return res.status(400).json({ error: "invalid domain" });
    }
    try {
        const apiKey = process.env.WHOISXML_API_KEY;
        if (!apiKey) {
            // No key configured — return empty (extension has structural fallback)
            return res.json({ creationDate: null, registrar: null, country: null });
        }
        const response = await fetch(`https://www.whoisxmlapi.com/whoisserver/WhoisService?apiKey=${apiKey}&domainName=${domain}&outputFormat=JSON`, { signal: AbortSignal.timeout(5000) });
        const data = await response.json();
        const record = data?.WhoisRecord;
        res.json({
            creationDate: record?.createdDate || record?.registryData?.createdDate || null,
            registrar: record?.registrarName || null,
            country: record?.registrant?.country || null,
        });
    }
    catch (err) {
        console.error("[proxy] domain-intel error:", err);
        res.status(502).json({ error: "upstream error", creationDate: null });
    }
});
// ─── Safe Browsing endpoint ────────────────────────────────────────────────────
app.post("/safe-browsing", async (req, res) => {
    const { url } = req.body;
    if (!url || typeof url !== "string")
        return res.status(400).json({ error: "url required" });
    try {
        const apiKey = process.env.GOOGLE_SAFE_BROWSING_KEY;
        if (!apiKey) {
            return res.json({ threats: [] }); // Graceful degradation
        }
        const response = await fetch(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${apiKey}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                client: { clientId: "scamshield-guard", clientVersion: "1.0.0" },
                threatInfo: {
                    threatTypes: [
                        "MALWARE",
                        "SOCIAL_ENGINEERING",
                        "UNWANTED_SOFTWARE",
                        "POTENTIALLY_HARMFUL_APPLICATION",
                    ],
                    platformTypes: ["ANY_PLATFORM"],
                    threatEntryTypes: ["URL"],
                    threatEntries: [{ url }],
                },
            }),
            signal: AbortSignal.timeout(4000),
        });
        const data = await response.json();
        // { matches: [ { threatType, ... } ] } or {} if clean
        const threats = (data.matches || []).map((m) => m.threatType);
        res.json({ threats });
    }
    catch (err) {
        console.error("[proxy] safe-browsing error:", err);
        res.status(502).json({ error: "upstream error", threats: [] });
    }
});
// ─── URLScan endpoint ──────────────────────────────────────────────────────────
app.post("/url-scan", async (req, res) => {
    const { url } = req.body;
    if (!url || typeof url !== "string")
        return res.status(400).json({ error: "url required" });
    const apiKey = process.env.URLSCAN_API_KEY;
    if (!apiKey) {
        return res.json({ notFound: true });
    }
    try {
        // 1. Submit scan
        const submitRes = await fetch("https://urlscan.io/api/v1/scan/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "API-Key": apiKey,
            },
            body: JSON.stringify({ url, visibility: "private" }),
            signal: AbortSignal.timeout(5000),
        });
        if (!submitRes.ok) {
            // Check existing results instead
            return await searchExistingURLScan(url, apiKey, res);
        }
        const submitData = await submitRes.json();
        const resultUUID = submitData.uuid;
        // 2. Poll for result (up to 20s — URLScan can be slow)
        let result = null;
        for (let i = 0; i < 5; i++) {
            await new Promise((r) => setTimeout(r, 4000));
            const resultRes = await fetch(`https://urlscan.io/api/v1/result/${resultUUID}/`, {
                signal: AbortSignal.timeout(5000),
            });
            if (resultRes.ok) {
                result = await resultRes.json();
                break;
            }
        }
        if (!result)
            return res.json({ notFound: true });
        res.json({
            score: result.verdicts?.overall?.score ?? null,
            verdict: result.verdicts?.overall?.malicious ? "malicious" :
                result.verdicts?.overall?.suspicious ? "suspicious" : "clean",
            screenshotUrl: result.task?.screenshotURL ?? null,
        });
    }
    catch (err) {
        console.error("[proxy] urlscan error:", err);
        res.status(502).json({ error: "upstream error", notFound: true });
    }
});
async function searchExistingURLScan(url, apiKey, res) {
    try {
        const domain = new URL(url).hostname;
        const searchRes = await fetch(`https://urlscan.io/api/v1/search/?q=domain:${domain}&size=1`, {
            headers: { "API-Key": apiKey },
            signal: AbortSignal.timeout(4000),
        });
        const data = await searchRes.json();
        const result = data?.results?.[0];
        if (!result)
            return res.json({ notFound: true });
        res.json({
            score: result.verdicts?.overall?.score ?? null,
            verdict: result.verdicts?.overall?.malicious ? "malicious" : "clean",
            screenshotUrl: result.screenshot ?? null,
        });
    }
    catch {
        res.json({ notFound: true });
    }
}
app.listen(PORT, () => {
    console.log(`[ScamShield proxy] running on port ${PORT}`);
});
exports.default = app;
