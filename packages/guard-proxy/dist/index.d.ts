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
import { Application } from "express";
declare const app: Application;
export default app;
