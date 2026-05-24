# ScamShield Guard Proxy

Secure server-side proxy that handles all external API requests for the ScamShield Guard extension.

## Why a Proxy?

All sensitive API keys (WHOISXML, Google Safe Browsing, URLScan) live on the server side only. The extension never has direct access to these keys, reducing the attack surface and ensuring credentials can't be compromised if the extension is compromised.

## Setup

### Environment Variables

Create a `.env` file in this directory with:

```env
# API Keys (get from respective providers)
WHOISXML_API_KEY=your_whoisxml_api_key_here
GOOGLE_SAFE_BROWSING_KEY=your_google_safe_browsing_key_here
URLSCAN_API_KEY=your_urlscan_api_key_here

# Your extension ID (or * to allow any origin during development)
ALLOWED_ORIGIN=chrome-extension://your-extension-id-here

# Port (default: 3001)
PORT=3001
```

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

This will start the server with hot-reload enabled.

### Production Build

```bash
npm run build
npm start
```

## API Endpoints

### GET /domain-intel
Fetches WHOIS data and computes structural risk signals.

**Query Parameters:**
- `domain` (required): The domain to analyze (e.g., `example.com`)

**Response:**
```json
{
  "creationDate": "2023-01-15T00:00:00Z",
  "registrar": "GoDaddy",
  "country": "US"
}
```

### POST /safe-browsing
Checks if a URL is known malicious according to Google Safe Browsing.

**Body:**
```json
{
  "url": "https://example.com/page"
}
```

**Response:**
```json
{
  "threats": ["MALWARE", "SOCIAL_ENGINEERING"]
}
```

### POST /url-scan
Submits a URL for scanning with URLScan.io and polls for results.

**Body:**
```json
{
  "url": "https://example.com/page"
}
```

**Response:**
```json
{
  "score": 75,
  "verdict": "malicious",
  "screenshotUrl": "https://..."
}
```

## Deployment

### Railway (Recommended)

1. Connect your GitHub repo to Railway
2. Set environment variables in Railway dashboard
3. Railway auto-detects Node.js and runs `npm start`

### Fly.io

```bash
fly launch
fly secrets set WHOISXML_API_KEY=... GOOGLE_SAFE_BROWSING_KEY=... URLSCAN_API_KEY=...
fly deploy
```

### Render

1. Create a new Web Service on Render
2. Connect your GitHub repo
3. Set environment variables
4. Deploy

## Rate Limiting

The proxy enforces simple in-memory rate limiting: 60 requests per minute per IP.

## Security Notes

- All API keys are server-side only
- CORS is restricted to the extension origin
- All inputs are validated before passing to external APIs
- Timeouts are set on all external requests (3-8 seconds depending on service)
