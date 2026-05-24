/**
 * config.ts
 * Configuration for the ScamShield extension security features.
 */

// The base URL of the proxy server that handles external API requests.
// For development: http://localhost:3001
// For production: configure via manifest environment variables or Chrome storage
export const PROXY_BASE_URL = 
  typeof chrome !== 'undefined' && chrome.runtime?.getManifest?.()?.action
    ? (process.env.REACT_APP_PROXY_URL || 'http://localhost:3001')
    : (globalThis.SCAMSHIELD_PROXY_URL || 'http://localhost:3001');

/**
 * Alternative: read from manifest v3 config
 * This allows different URLs for dev/staging/prod environments.
 */
export async function getProxyUrl(): Promise<string> {
  try {
    const stored = await chrome.storage.local.get('proxyUrl');
    return stored.proxyUrl || PROXY_BASE_URL;
  } catch {
    return PROXY_BASE_URL;
  }
}

export async function setProxyUrl(url: string): Promise<void> {
  try {
    await chrome.storage.local.set({ proxyUrl: url });
  } catch (err) {
    console.error('[ScamShield] Failed to save proxy URL:', err);
  }
}
