/** The reference: one page for each call, and one for the answer of a check. */
import type { Group, Page } from "./page";
import {
  cards,
  code,
  h2,
  list,
  madeUp,
  note,
  options,
  p,
  table,
} from "./write";

interface Call {
  name: string;
  path: string;
  title: string;
  short: string;
  lead: string;
  signature: string;
  takes?: [name: string, type: string, text: string][];
  returns: string;
  /** Examples and everything else worth knowing. */
  more: string;
  see: Parameters<typeof cards>;
}

const PROTECTION: [string, string, string][] = [
  [
    "context",
    "string",
    "A name for the form. It helps you to tell your forms apart.",
  ],
  [
    "onBlocked",
    "(result) => void",
    "The form was not sent. Show your notice here.",
  ],
  [
    "onWarning",
    "(result) => void",
    "The form is sent, and it holds private details. Not called in the mode `monitor`.",
  ],
  [
    "pageContext",
    "{ pageTitle, pageTextSnippet, formLabels }",
    "Title and text of the page, to [spot scam pages](/docs/guides/scam-pages). The names of the fields are collected for you.",
  ],
];

const CALLS: Call[] = [
  {
    name: "init",
    path: "/docs/api/init",
    title: "ScamShield.init()",
    short: "Starts the guard, once.",
    lead: "Starts the guard. Call it once, when the page opens, before every other call.",
    signature: "ScamShield.init(options?): ScamShield",
    takes: [
      [
        "mode",
        '"strict" | "warn-only" | "monitor"',
        "What happens to a message with private details. `strict` when you leave it out. See [Choose a mode](/docs/guides/modes).",
      ],
      [
        "onDetection",
        "(result) => void",
        "Called each time something is found, in every mode.",
      ],
      [
        "customPatterns",
        "CustomPattern[]",
        "Your own words and number formats. See [Add your own rules](/docs/guides/own-rules).",
      ],
      [
        "policies",
        "Policy[]",
        "What to do with each category, when it should be stricter than usual.",
      ],
      [
        "enableReplay",
        "boolean",
        "Allows masked previews to be kept. `false` when you leave it out.",
      ],
    ],
    returns:
      "The guard. Keep it when you also need [scan](/docs/api/scan) or [protectFetch](/docs/api/protect-fetch), or get it later with `ScamShield.getInstance()`.",
    more: [
      h2("Example"),
      code(
        `const shield = ScamShield.init({
  mode: "strict",
  onDetection: ({ risk }) => count(risk.level),
});`,
        { file: "guard.js" },
      ),
      h2("Good to know"),
      list(
        "Calling `init` again replaces the guard. Forms that are already protected keep the old one, so end their protection first.",
        "For a second set of rules on the same page, make another guard with `new ScamShield(options)`.",
      ),
    ].join(""),
    see: [
      [
        "lock",
        "protectForm",
        "The next call on most sites.",
        "/docs/api/protect-form",
      ],
      [
        "flag",
        "Choose a mode",
        "From watching to stopping.",
        "/docs/guides/modes",
      ],
    ],
  },
  {
    name: "protectForm",
    path: "/docs/api/protect-form",
    title: "ScamShield.protectForm()",
    short: "Reads a form before it is sent.",
    lead: "Reads a form at the moment it is sent, before any other code on the page hears about it.",
    signature:
      "ScamShield.protectForm(form: string | HTMLFormElement, options?): () => void",
    takes: [
      [
        "form",
        "string | HTMLFormElement",
        "The form, or a CSS selector such as `#refund`.",
      ],
      ...PROTECTION,
    ],
    returns:
      "A function that ends the protection. Call it when the form leaves the page.",
    more: [
      h2("Example"),
      code(
        `const stop = ScamShield.protectForm("#refund", {
  context: "refund form",
  onBlocked: (result) => showNotice(result),
  onWarning: (result) => showHint(result.detection.categories),
});

// Later, when the form is removed
stop();`,
        { file: "guard.js" },
      ),
      h2("Which fields are read"),
      table(
        ["Read", "Not read"],
        [
          ["Text, email, phone, number, search and web address", "Passwords"],
          ["Text areas", "Files, choices and hidden fields"],
        ],
      ),
      h2("Good to know"),
      list(
        "You do not need `preventDefault()`. A stopped form is already held back, and your own submit code does not run.",
        "An empty form is not checked.",
        "When the selector finds nothing, you get a line in the console and a function that does nothing.",
        "`form.submit()` in your code goes around every check. Use `form.requestSubmit()`.",
      ),
    ].join(""),
    see: [
      [
        "chat",
        "Write a good notice",
        "Tell people what to take out.",
        "/docs/guides/notices",
      ],
      [
        "grid",
        "autoProtect",
        "Every form with one call.",
        "/docs/api/auto-protect",
      ],
    ],
  },
  {
    name: "autoProtect",
    path: "/docs/api/auto-protect",
    title: "ScamShield.autoProtect()",
    short: "Protects every form on the page.",
    lead: "Protects every form that is on the page, with the same options for all of them.",
    signature: "ScamShield.autoProtect(options?): () => void",
    takes: PROTECTION,
    returns: "One function that ends the protection of all these forms.",
    more: [
      h2("Example"),
      code(
        `ScamShield.init({ mode: "warn-only" });

const stop = ScamShield.autoProtect({
  onWarning: () => showHint("You do not need to share private details here."),
});`,
        { file: "guard.js" },
      ),
      h2("Good to know"),
      list(
        "It looks for forms once. Forms that appear later need [protectForm](/docs/api/protect-form).",
        "A payment form on the page is protected too, and in `strict` mode every payment would be stopped. Name your forms one by one in that case.",
      ),
    ].join(""),
    see: [
      [
        "lock",
        "protectForm",
        "One form, with its own options.",
        "/docs/api/protect-form",
      ],
      [
        "flag",
        "Choose a mode",
        "Watch a whole site first.",
        "/docs/guides/modes",
      ],
    ],
  },
  {
    name: "scan",
    path: "/docs/api/scan",
    title: "shield.scan()",
    short: "Checks any text at once.",
    lead: "Checks any text and answers at once. It uses no network and changes nothing on the page.",
    signature:
      "shield.scan(text: string, options?: string | ScanOptions): ScanResult",
    takes: [
      ["text", "string", "The text to check."],
      [
        "context",
        "string",
        'Where the text is going. You can also give it directly: `scan(text, "chat")`.',
      ],
      [
        "pageTitle, pageTextSnippet",
        "string",
        "Title and first words of the page, to [spot scam pages](/docs/guides/scam-pages).",
      ],
      ["formLabels", "string[]", "The names of the fields, in small letters."],
      [
        "userAction",
        '"prompt_send" | "form_submit" | "link_click"',
        "What the person is doing. `form_submit` when you leave it out.",
      ],
    ],
    returns: "A [ScanResult](/docs/api/result).",
    more: [
      h2("Try it here"),
      `<div class="try" id="tryScan"><label for="scanText">Text to check</label><div class="ink"><textarea id="scanText" rows="2" spellcheck="false" autocomplete="off">Refund my card 4539 1488 0343 6467, or call +27 82 555 0142.</textarea></div><pre id="scanAnswer" aria-live="polite" tabindex="0"></pre></div>`,
      madeUp("card number and phone number"),
      h2("Example"),
      code(
        `const shield = ScamShield.getInstance();
const result = shield.scan(message);

if (result.shouldBlock) {
  showNotice(result);
} else {
  send(message);
}`,
        { file: "chat.js" },
      ),
      h2("Good to know"),
      list(
        "`scan` only answers. It is your code that holds the message back.",
        "`onDetection` is called when something is found. To check while someone types, use a guard without it.",
        "In the modes `warn-only` and `monitor`, `shouldBlock` is always `false`.",
      ),
    ].join(""),
    see: [
      ["tag", "ScanResult", "Every part of the answer.", "/docs/api/result"],
      [
        "chat",
        "Check chats and requests",
        "A chat box, step by step.",
        "/docs/guides/requests",
      ],
    ],
  },
  {
    name: "scanAsync",
    path: "/docs/api/scan-async",
    title: "shield.scanAsync()",
    short: "Also asks a model about links.",
    lead: "The same check as scan, and it also asks a model whether an address belongs to a scam.",
    signature:
      "shield.scanAsync(text: string, options?: string | ScanOptions): Promise<ScanResult>",
    takes: [
      ["text", "string", "The text to check."],
      [
        "context",
        "string",
        "The address to ask about. It must start with `http`.",
      ],
    ],
    returns: "A promise of a [ScanResult](/docs/api/result).",
    more: [
      h2("Example"),
      code(
        `const shield = new ScamShield({
  mlServiceUrl: "https://models.your-company.com",
});

const result = await shield.scanAsync(message, { context: link.href });

if (result.shouldBlock) showNotice(result);`,
        { file: "links.js" },
      ),
      h2("Options of the guard"),
      options(
        [
          "mlServiceUrl",
          "string",
          "Where the model runs. ScamShield sends `{ url }` to `/predict` at this address.",
        ],
        [
          "mlTimeoutMs",
          "number",
          "How long to wait for it. 2000 when you leave it out.",
        ],
        [
          "mlTransport",
          "(url) => Promise",
          "Your own way to reach the model, for example through the background of a browser extension.",
        ],
        [
          "apiBaseUrl, authToken",
          "string",
          "When both are set, each find is reported to your server. See [Load company rules](/docs/guides/company-rules).",
        ],
      ),
      h2("Good to know"),
      list(
        "Only the address is sent to the model, never the text.",
        "Without a model, or when it does not answer in time, you get the result of the local check.",
      ),
    ].join(""),
    see: [
      [
        "mask",
        "Spot scam pages",
        "When to ask a model.",
        "/docs/guides/scam-pages",
      ],
      ["lock", "Privacy", "What leaves the browser.", "/docs/privacy"],
    ],
  },
  {
    name: "protectFetch",
    path: "/docs/api/protect-fetch",
    title: "shield.protectFetch()",
    short: "Checks a request before it goes.",
    lead: "Checks the body of a request, and only sends it when it is allowed.",
    signature:
      "shield.protectFetch(url: string, init?: RequestInit, options?): Promise<Response | null>",
    takes: [
      ["url", "string", "The address of the request."],
      ["init", "RequestInit", "The same values that `fetch` takes."],
      [
        "context",
        "string",
        "A name for the request. Its address when you leave it out.",
      ],
      ["onBlocked", "(result) => void", "The request was not sent."],
    ],
    returns: "The `Response`, or `null` when the request was stopped.",
    more: [
      h2("Example"),
      code(
        `const response = await shield.protectFetch(
  "/api/notes",
  { method: "POST", body: JSON.stringify(note) },
  { onBlocked: (result) => showNotice(result) },
);

if (!response) return;`,
        { file: "notes.js" },
      ),
      h2("Good to know"),
      list(
        "It belongs to a guard: use the one that `init` gives you, or `ScamShield.getInstance()`.",
        "It reads text, JSON, `FormData` and `URLSearchParams`. Files and other data are sent without a check.",
        "A request without a body is sent at once.",
        "A failed connection throws an error, as `fetch` does.",
      ),
    ].join(""),
    see: [
      [
        "chat",
        "Check chats and requests",
        "When there is no form.",
        "/docs/guides/requests",
      ],
      ["clock", "scan", "Check the text yourself.", "/docs/api/scan"],
    ],
  },
  {
    name: "fetchConfig",
    path: "/docs/api/fetch-config",
    title: "ScamShield.fetchConfig()",
    short: "Loads the rules of your company.",
    lead: "Loads the rules of your company from your server, then starts the guard with them.",
    signature: "ScamShield.fetchConfig(options): Promise<ScamShield>",
    takes: [
      [
        "apiBaseUrl",
        "string",
        "Your server. The rules come from `/api/extension/config` at this address.",
      ],
      ["authToken", "string", "Sent as `Authorization: Bearer`."],
      [
        "organizationId",
        "string",
        "Sent as `X-Organization-Id`, when you give one.",
      ],
      [
        "mode, onDetection …",
        "",
        "Everything that [init](/docs/api/init) and [scanAsync](/docs/api/scan-async) take.",
      ],
    ],
    returns: "A promise of the guard, once the rules are there.",
    more: [
      h2("Example"),
      code(
        `await ScamShield.fetchConfig({
  apiBaseUrl: "https://shield.your-company.com",
  authToken: visitorToken,
  mode: "strict",
});

ScamShield.protectForm("#contact", { onBlocked: showNotice });`,
        { file: "guard.js" },
      ),
      h2("Good to know"),
      list(
        "Use it instead of `init`, not after it.",
        "When your server does not answer, the guard starts with the rules in the call and the built-in ones.",
        "The rules are loaded once. People get new rules when they open the page again.",
      ),
    ].join(""),
    see: [
      [
        "people",
        "Load company rules",
        "What your server answers.",
        "/docs/guides/company-rules",
      ],
      [
        "pencil",
        "Add your own rules",
        "Patterns and policies.",
        "/docs/guides/own-rules",
      ],
    ],
  },
];

const pageOf = (call: Call): Page => ({
  path: call.path,
  name: call.name,
  title: call.title,
  lead: call.lead,
  short: call.short,
  body: [
    code(call.signature, { file: "Call" }),
    call.takes ? h2("Options") + options(...call.takes) : "",
    h2("Returns"),
    p(call.returns),
    call.more,
    h2("Related"),
    cards(...call.see),
  ].join(""),
});

const overview: Page = {
  path: "/docs/api",
  name: "Overview",
  title: "The whole SDK",
  lead: "Seven calls. Two of them, init and protectForm, are enough for most sites.",
  body: [
    h2("Calls"),
    `<div class="calls">${CALLS.map(({ name, path, lead }) => `<a href="${path}"><code>${name}<i>()</i></code><span>${lead}</span></a>`).join("")}</div>`,
    h2("Two ways to use it"),
    p(
      "Most sites have one guard for the whole page. `ScamShield.init()` starts it, and the calls on `ScamShield` use it.",
    ),
    code(`ScamShield.init({ mode: "strict" });
ScamShield.protectForm("#contact");`),
    p(
      "When two parts of a page need different rules, or in a test, make a guard yourself. It has the same calls.",
    ),
    code(`const shield = new ScamShield({ mode: "warn-only" });
shield.protectForm("#review");`),
    h2("Types"),
    p(
      "The SDK is written in TypeScript. With the source code, your editor knows every option and every part of the answer.",
    ),
    code(
      `import type {
  InitOptions,
  ScamShieldOptions,
  FormProtectionOptions,
  ScanOptions,
  ScanResult,
} from "@scamshield/sdk-core";`,
    ),
    h2("The answer of a check"),
    cards([
      "tag",
      "ScanResult",
      "What was found, how risky it is, and what to do.",
      "/docs/api/result",
    ]),
  ].join(""),
};

const result: Page = {
  path: "/docs/api/result",
  name: "ScanResult",
  title: "ScanResult",
  lead: "The answer of every check. The same object goes to onBlocked, onWarning and onDetection.",
  body: [
    h2("The two that decide"),
    options(
      [
        "shouldBlock",
        "boolean",
        "The message should not be sent. Always `false` in the modes `warn-only` and `monitor`.",
      ],
      ["isSafe", "boolean", "Nothing private was found."],
    ),
    h2("The parts"),
    options(
      [
        "leakPreview",
        "{ category, maskedValue, exposureType, possibleImpact }[]",
        "Each detail that was found, already masked. Safe to show and to store.",
      ],
      [
        "risk",
        "{ score, level, signals, recommendation }",
        "How risky the message is, from 0 to 100, and every reason for it. See [Weights and score](/docs/score).",
      ],
      [
        "detection",
        "{ categories, matches, severityScore, reasons }",
        "What was found and where. `matches` holds the real text, so never store it.",
      ],
      [
        "policy",
        "{ finalAction, matchedPolicyIds, reasons }",
        "Which of your policies matched, and what they ask for.",
      ],
      [
        "aiRisk",
        "{ label, score, confidence, explanation }",
        "What kind of risk this looks like: `safe`, `data_leakage`, `credential_theft`, `scam_form` or `suspicious_link`.",
      ],
    ),
    h2("Example"),
    p(
      "The answer for the text “Refund my card 4539 1488 0343 6467”, shortened:",
    ),
    code(
      `{
  shouldBlock: true,
  isSafe: false,
  risk: {
    score: 90,
    level: "critical",
    recommendation: "block",
    signals: [{ signal: "category_criticality", weight: 90, categories: ["credit_card"] }],
  },
  leakPreview: [
    {
      category: "credit_card",
      maskedValue: "453**************67",
      exposureType: "Payment Data Exposure",
      possibleImpact: "Could enable financial fraud or unauthorized transactions",
    },
  ],
  detection: { categories: ["credit_card"], matches: [/* the real text */] },
  policy: { finalAction: "block", matchedPolicyIds: [] },
  aiRisk: { label: "data_leakage", score: 76, confidence: 0.78 },
}`,
      { file: "ScanResult" },
    ),
    madeUp("card number"),
    h2("Categories"),
    p(
      "`secret`, `credit_card`, `iban`, `swift_bic`, `hr_data`, `address`, `email`, `phone`, `employee_id`, `customer_id` and `custom_keyword`.",
    ),
    note(
      "tip",
      "To show a category to your visitors, give it an everyday name. [Write a good notice](/docs/guides/notices) has a list to copy.",
    ),
  ].join(""),
};

export const API: Group = {
  name: "API",
  pages: [overview, ...CALLS.map(pageOf), result],
};
