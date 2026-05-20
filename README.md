# ScamShield

A browser extension that detects and prevents sensitive data from being sent to external AI tools like ChatGPT, Claude, Gemini, and Perplexity — entirely on-device, before any data leaves the browser.

## Features

- 🔒 **Privacy-First**: All detection happens locally in your browser
- 🎯 **Smart Detection**: Detects credit cards, SSNs, emails, API keys, passwords, and more
- 🛡️ **Real-Time Protection**: Intercepts prompts before they're sent to AI services
- 🔧 **Customizable**: Configure severity levels and custom patterns
- 🌐 **Multi-Platform**: Works on ChatGPT, Claude, Gemini, and Perplexity
- 📊 **Activity Tracking**: See what sensitive data you almost leaked

## Installation

### From Source

```bash
git clone https://github.com/Ladu244-ui/ScamShield.git
cd ScamShield
npx pnpm install
npx pnpm build
```

### Load in Browser

**Microsoft Edge or Chrome:**
1. Go to `edge://extensions/` or `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `apps/extension/dist` folder

## Development

Start the development server with watch mode:

```bash
# Terminal 1: Main extension + TypeScript packages
npx pnpm dev

# Terminal 2: Content script
cd apps/extension && npx vite build --watch --config vite.content.config.ts --mode development
```

Then load the extension in your browser and refresh ChatGPT/Claude pages after any code changes.

## Testing

Run the automated test suite:

```bash
npx pnpm test
```

## Project Structure

```
ScamShield/
├── apps/
│   └── extension/          # Browser extension
│       ├── src/
│       │   ├── adapters/   # Site-specific integrations
│       │   ├── overlay/    # Warning UI
│       │   └── popup/      # Extension popup
│       └── public/         # Static assets
├── packages/
│   ├── detection-engine/   # Pattern matching & detection
│   ├── policy-engine/      # Policy evaluation
│   └── shared-types/       # TypeScript types
└── docs/                   # Documentation
```

## License

MIT License - Copyright (c) 2026 Ladu244-ui

Based on [AI Compliance Copilot](https://github.com/lennardgeissler/ai-compliance-copilot) by Lennard Geißler

## Contributing

Contributions welcome! Please open an issue first to discuss what you'd like to change.
