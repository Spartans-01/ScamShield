/** Guides: one job on each page, in the order in which most sites need them. */
import type { Group } from "./page";
import {
  cards,
  code,
  h2,
  list,
  madeUp,
  note,
  options,
  p,
  steps,
  table,
} from "./write";

export const GUIDES: Group = {
  name: "Guides",
  pages: [
    {
      path: "/docs/guides/modes",
      name: "Choose a mode",
      title: "Choose how strict it is",
      lead: "Three modes decide what happens to a message that holds private details. Start by watching, and stop messages once you trust the result.",
      body: [
        h2("The three modes"),
        table(
          ["Mode", "The message", "What is called"],
          [
            [
              "`strict`",
              "Stopped from a score of 60, sent below that",
              "`onDetection`, then `onBlocked` or `onWarning`",
            ],
            ["`warn-only`", "Always sent", "`onDetection`, then `onWarning`"],
            ["`monitor`", "Always sent", "only `onDetection`"],
          ],
        ),
        p("`strict` is used when you name no mode."),
        note(
          "tip",
          "You can switch between the modes on the [live form](/try) and watch what the same message does.",
        ),
        h2("From watching to stopping"),
        steps(
          [
            "Watch without changing anything",
            [
              p(
                "Use `monitor` on the site you have today. Visitors notice nothing, and you learn what they send. Count the kinds only, never the text.",
              ),
              code(
                `ScamShield.init({
  mode: "monitor",
  onDetection: ({ detection, risk }) => {
    navigator.sendBeacon(
      "/stats",
      JSON.stringify({ kinds: detection.categories, level: risk.level }),
    );
  },
});

ScamShield.autoProtect();`,
                { file: "guard.js" },
              ),
            ].join(""),
          ],
          [
            "Say it, but let it through",
            [
              p(
                "Move to `warn-only` and show a friendly line. People start to leave private details out, and no message is lost.",
              ),
              code(
                `ScamShield.init({ mode: "warn-only" });

ScamShield.protectForm("#contact", {
  onWarning: () => showHint("You do not need to share private details here."),
});`,
                { file: "guard.js" },
              ),
            ].join(""),
          ],
          [
            "Stop what should never arrive",
            [
              p(
                "Once the counts look right, use `strict`. Passwords, keys, card numbers and bank accounts now stay in the browser. A phone number on its own is still sent.",
              ),
              code(
                `ScamShield.init({ mode: "strict" });

ScamShield.protectForm("#contact", {
  onBlocked: (result) => showNotice(result),
  onWarning: () => showHint("You do not need to share private details here."),
});`,
                { file: "guard.js" },
              ),
            ].join(""),
          ],
        ),
        h2("Different forms, different modes"),
        p(
          "`init` sets the mode for the whole page. When one form needs another mode, give it a guard of its own.",
        ),
        code(
          `const support = new ScamShield({ mode: "strict" });
const reviews = new ScamShield({ mode: "warn-only" });

support.protectForm("#support", { onBlocked: showNotice });
reviews.protectForm("#review", { onWarning: showHint });`,
        ),
      ].join(""),
    },
    {
      path: "/docs/guides/notices",
      name: "Write a good notice",
      title: "Tell people what happened",
      lead: "A stopped message without a reason feels like a broken form. A good notice says what was found, shows where, and offers the next step.",
      body: [
        steps(
          [
            "Make a place for it",
            [
              p(
                "Put the notice close to the button, where people are looking. It stays hidden until it is needed.",
              ),
              code(
                `<div id="notice" role="alert" hidden>
  <b></b>
  <code></code>
  <button type="button">Remove it for me</button>
</div>`,
                { file: "index.html", lang: "html" },
              ),
            ].join(""),
          ],
          [
            "Use everyday words",
            [
              p(
                "ScamShield names the kinds for developers, such as `credit_card`. Translate them for your visitors, in the language of your site.",
              ),
              code(
                `const NAMES = {
  secret: "password or key",
  credit_card: "card number",
  iban: "bank account",
  swift_bic: "bank code",
  hr_data: "salary or tax number",
  address: "home address",
  email: "email address",
  phone: "phone number",
  employee_id: "employee number",
  customer_id: "customer number",
};`,
                { file: "notice.js" },
              ),
            ].join(""),
          ],
          [
            "Show what was found",
            [
              p(
                "Say that nothing was sent, name the detail and show its masked form, so people can find it in their text.",
              ),
              code(
                `const notice = document.querySelector("#notice");

export function showNotice({ leakPreview }) {
  const [first] = leakPreview;
  const name = NAMES[first?.category] ?? "private detail";

  notice.querySelector("b").textContent = \`Not sent: your message holds a \${name}.\`;
  notice.querySelector("code").textContent = first?.maskedValue ?? "";
  notice.hidden = false;
}`,
                { file: "notice.js" },
              ),
            ].join(""),
          ],
          [
            "Offer a way out",
            [
              p(
                "One click that removes the detail is quicker than an explanation. `start` and `end` say where each detail stands in the text.",
              ),
              code(
                `export function removeDetails(field) {
  const { matches } = ScamShield.getInstance().scan(field.value).detection;

  // From the last to the first, so the earlier places stay right
  for (const { start, end } of matches.sort((a, b) => b.start - a.start)) {
    field.value = field.value.slice(0, start) + "[removed]" + field.value.slice(end);
  }
}

notice.querySelector("button").addEventListener("click", () => {
  removeDetails(document.querySelector("#refund textarea"));
  notice.hidden = true;
});`,
                { file: "notice.js" },
              ),
            ].join(""),
          ],
          [
            "Connect it",
            [
              p("Hand your function to the form, and the notice is ready."),
              code(
                `ScamShield.protectForm("#refund", { onBlocked: showNotice });`,
                { file: "guard.js" },
              ),
            ].join(""),
          ],
        ),
        note(
          "care",
          "`detection.matches` holds the real text that was found. Use it in the page only, and never write it to a log. `leakPreview` is the masked version for everything else.",
        ),
        h2("Words that work"),
        table(
          ["Instead of", "Write"],
          [
            [
              "Error: submission blocked",
              "Not sent: your message holds a card number.",
            ],
            ["Sensitive data detected", "We found a password in your text."],
            [
              "Please try again",
              "Remove it, or press the button and we do it for you.",
            ],
          ],
        ),
      ].join(""),
    },
    {
      path: "/docs/guides/requests",
      name: "Check chats and requests",
      title: "Check text that is not in a form",
      lead: "Chat boxes, comments and apps often send text without a form. Two calls cover them: scan for the text, protectFetch for the request.",
      body: [
        h2("Which call to use"),
        table(
          ["You have", "Use"],
          [
            ["A form with a button", "[protectForm](/docs/api/protect-form)"],
            [
              "A chat box or an editor",
              "[scan](/docs/api/scan), just before you send",
            ],
            [
              "A request made with `fetch`",
              "[protectFetch](/docs/api/protect-fetch)",
            ],
          ],
        ),
        steps(
          [
            "Check a chat message",
            [
              p(
                "`scan` answers at once and uses no network, so the person who types does not wait.",
              ),
              code(
                `const shield = ScamShield.init({ mode: "strict" });

function sendMessage(text) {
  const result = shield.scan(text, { userAction: "prompt_send" });

  if (result.shouldBlock) {
    showNotice(result);
    return;
  }
  socket.send(text);
}`,
                { file: "chat.js" },
              ),
            ].join(""),
          ],
          [
            "Check while someone types",
            [
              p(
                "Most checks take far less than a millisecond, so you can show a hint early. Wait until the typing pauses, to keep the page calm.",
              ),
              code(
                `// No onDetection here, so typing is not counted as an event
const watcher = new ScamShield();
let pause;

field.addEventListener("input", () => {
  clearTimeout(pause);
  pause = setTimeout(() => {
    hint.hidden = watcher.scan(field.value).isSafe;
  }, 250);
});`,
                { file: "chat.js" },
              ),
            ].join(""),
          ],
          [
            "Check a request",
            [
              p(
                "`protectFetch` takes the same values as `fetch`. It reads the body, and returns `null` when the request was stopped.",
              ),
              code(
                `const response = await shield.protectFetch("/api/notes", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ text: note.value }),
});

if (!response) {
  showHint("This note was not sent, because it holds private details.");
  return;
}
const saved = await response.json();`,
                { file: "notes.js" },
              ),
              p(
                "It reads text, JSON, `FormData` and `URLSearchParams`. A file is passed on without being read.",
              ),
            ].join(""),
          ],
        ),
        note(
          "tip",
          "ScamShield protects your visitors from sending too much. It does not replace the checks on your server, because anyone can send a request without your page.",
        ),
      ].join(""),
    },
    {
      path: "/docs/guides/own-rules",
      name: "Add your own rules",
      title: "Teach it your own words",
      lead: "Every company has things that should stay inside: a project name, a type of order number, a price list. Add them as patterns, and use policies to be stricter where it matters.",
      body: [
        steps(
          [
            "Add a pattern",
            [
              p(
                "A pattern is a regular expression, written as text. Capital and small letters count as the same.",
              ),
              code(
                `ScamShield.init({
  mode: "strict",
  customPatterns: [
    {
      id: "falcon",
      name: "Secret project",
      category: "custom_keyword",
      pattern: "project falcon",
      severity: 70,
    },
    {
      id: "order",
      name: "Order number",
      category: "customer_id",
      pattern: "\\\\bORD-\\\\d{6}\\\\b",
      severity: 30,
    },
  ],
});`,
                { file: "guard.js" },
              ),
              note(
                "tip",
                "Inside quotes, a backslash is written twice: `\\\\d` in the code becomes `\\d` in the pattern.",
              ),
            ].join(""),
          ],
          [
            "Pick the right category",
            [
              p(
                "The category decides how much a find weighs. `custom_keyword` weighs 60, so in `strict` mode the word is stopped. `customer_id` weighs 35, so the order number only brings a warning.",
                "[Weights and score](/docs/score) lists the weight of every category.",
              ),
            ].join(""),
          ],
          [
            "Check that it is found",
            [
              code(
                `const result = ScamShield.getInstance().scan(
  "The launch of Project Falcon is in May.",
);

console.log(result.shouldBlock); // true
console.log(result.leakPreview[0].maskedValue); // "Pro*********on"`,
              ),
              p(
                "A pattern with a mistake in it is skipped without a message, so test each one once.",
              ),
            ].join(""),
          ],
          [
            "Be stricter with a policy",
            [
              p(
                "A policy says what to do with a category. This one also stops phone numbers, which normally only bring a warning.",
              ),
              code(
                `ScamShield.init({
  mode: "strict",
  policies: [
    {
      id: "no-phone-numbers",
      organizationId: "baobab-outdoor",
      name: "No phone numbers in reviews",
      enabled: true,
      action: "block",
      categories: ["phone"],
    },
  ],
});`,
                { file: "guard.js" },
              ),
            ].join(""),
          ],
        ),
        h2("Which rule wins"),
        list(
          "When several policies match, `block` wins over `warn`, and `warn` wins over `allow`.",
          "A policy can make ScamShield stricter. It cannot open the way for a message with a score of 60 or more.",
          "In the modes `warn-only` and `monitor`, nothing is stopped, whatever a policy says.",
        ),
        h2("Parts of a policy"),
        options(
          [
            "id, name",
            "string",
            "Your own names for it. The `id` comes back in `policy.matchedPolicyIds`.",
          ],
          ["organizationId", "string", "The company the policy belongs to."],
          ["enabled", "boolean", "Switches the policy on or off."],
          ["action", '"allow" | "warn" | "block"', "What should happen."],
          [
            "categories",
            "string[]",
            "The kinds it is about. Leave it out to mean all of them.",
          ],
          [
            "minSeverityScore",
            "number",
            "Only from this severity on, from 0 to 100.",
          ],
        ),
        note(
          "tip",
          "Do the rules change often, or are they the same on several sites? [Load them from your server](/docs/guides/company-rules).",
        ),
      ].join(""),
    },
    {
      path: "/docs/guides/scam-pages",
      name: "Spot scam pages",
      title: "Notice a page that wants too much",
      lead: "A scam page looks real and is in a hurry. ScamShield also reads the page around the form, and notices pressure together with a request for secrets.",
      body: [
        h2("What gives a scam away"),
        list(
          "**It rushes people:** words such as “urgent”, “account suspended” or “your account will be blocked”.",
          "**It asks for secrets:** fields called card number, PIN, password, security code or similar.",
        ),
        p(
          "One of them alone is normal. Both together make the label `scam_form`, and in `strict` mode the form is stopped, even when the fields hold nothing that looks private.",
        ),
        h2("Use it where pages are not yours"),
        p(
          "On your own site you know who wrote the page. This check is meant for places where you do not: a browser extension, a page builder, a marketplace or a preview of pages that your customers made.",
        ),
        steps(
          [
            "Hand over the page",
            [
              p(
                "Give the title and the beginning of the text. ScamShield collects the names of the fields by itself.",
              ),
              code(
                `ScamShield.init({ mode: "strict" });

ScamShield.protectForm(form, {
  pageContext: {
    pageTitle: document.title,
    pageTextSnippet: document.body.innerText.slice(0, 500),
  },
  onBlocked: (result) => explain(result.aiRisk),
});`,
                { file: "preview.js" },
              ),
            ].join(""),
          ],
          [
            "Explain the reasons",
            [
              p(
                "`aiRisk` says what kind of page this looks like, how sure ScamShield is, and why.",
              ),
              code(
                `function explain({ label, explanation }) {
  if (label !== "scam_form") return;
  showWarning("This page looks like a scam.", explanation);
}

// explanation:
// ["Page contains urgency language",
//  "Form collects sensitive credentials (password, ID, PIN)"]`,
                { file: "preview.js" },
              ),
            ].join(""),
          ],
          [
            "Ask a model about an address",
            [
              p(
                "A new scam address is on no list yet. When you run the phishing model of ScamShield, or a model of your own, `scanAsync` asks it too. Only the address is sent, never the text.",
              ),
              code(
                `const shield = new ScamShield({
  mlServiceUrl: "https://models.your-company.com",
});

const result = await shield.scanAsync(message, { context: link.href });`,
                { file: "preview.js" },
              ),
              p(
                "When the model does not answer within two seconds, you get the result of the local check. The model itself is in the folder `services` of the [source code](https://github.com/Spartans-01/ScamShield).",
              ),
            ].join(""),
          ],
        ),
        note(
          "tip",
          "See it at work: open [A scam page](/try) on the live form and press the button.",
        ),
      ].join(""),
    },
    {
      path: "/docs/guides/company-rules",
      name: "Load company rules",
      title: "Load the rules from your server",
      lead: "Keep patterns and policies in one place and use them on every site. ScamShield loads them when the page opens.",
      body: [
        steps(
          [
            "Answer one request",
            [
              p(
                "ScamShield asks your server for `GET /api/extension/config`. Answer with your policies and patterns, in the same form as in [Add your own rules](/docs/guides/own-rules).",
              ),
              code(
                `{
  "data": {
    "policies": [
      {
        "id": "no-phone-numbers",
        "organizationId": "baobab-outdoor",
        "name": "No phone numbers in reviews",
        "enabled": true,
        "action": "block",
        "categories": ["phone"]
      }
    ],
    "customPatterns": [],
    "settings": { "storeRedactedPreview": false, "enabledTools": [] }
  }
}`,
                { file: "GET /api/extension/config" },
              ),
            ].join(""),
          ],
          [
            "Load the rules first",
            [
              p(
                "`fetchConfig` loads the rules and then starts the guard, so you do not need `init`.",
              ),
              code(
                `await ScamShield.fetchConfig({
  apiBaseUrl: "https://shield.your-company.com",
  authToken: visitorToken,
  organizationId: "baobab-outdoor",
  mode: "strict",
});

ScamShield.protectForm("#contact", { onBlocked: showNotice });`,
                { file: "guard.js" },
              ),
              note(
                "care",
                "Everyone can read the code of your page. Use a short-lived token that may only read the rules, never a secret key of your server.",
              ),
            ].join(""),
          ],
          [
            "Plan for a bad connection",
            [
              p(
                "When your server does not answer, the page is still protected by the built-in rules. Add the patterns that must never be missing to the same call. They are used until your server sends its own.",
              ),
              code(
                `await ScamShield.fetchConfig({
  apiBaseUrl: "https://shield.your-company.com",
  authToken: visitorToken,
  customPatterns: [falcon],
});`,
                { file: "guard.js" },
              ),
            ].join(""),
          ],
          [
            "Receive reports, if you want them",
            [
              p(
                "A guard with `apiBaseUrl` and `authToken` also reports each find of `scanAsync` to `POST /api/extension/incident`. A report holds kinds, counts and scores. It never holds the text.",
              ),
              code(
                `{
  "categories": ["credit_card"],
  "matchCount": 1,
  "riskScore": 90,
  "riskLevel": "critical",
  "actionTaken": "block",
  "aiLabel": "data_leakage",
  "organizationId": "baobab-outdoor",
  "status": "open"
}`,
                { file: "POST /api/extension/incident" },
              ),
            ].join(""),
          ],
        ),
        h2("What is sent with each request"),
        options(
          ["Authorization", "header", "`Bearer` and your `authToken`."],
          [
            "X-Organization-Id",
            "header",
            "Your `organizationId`, when you gave one.",
          ],
        ),
      ].join(""),
    },
    {
      path: "/docs/guides/company-system",
      name: "Protect a company system",
      title: "Protect a company system",
      lead: "Some threats start inside: a careless copy, a stolen login, or bad intent. Put a guard at every exit of the software your team uses.",
      body: [
        h2("Find the exits"),
        p(
          "An exit is every place where text leaves the system: a ticket, a chat, an export, an email. Go through your system once and choose the call for each of them.",
        ),
        table(
          ["Exit", "Where it is checked", "Call"],
          [
            [
              "Forms and tickets",
              "In the browser",
              "[autoProtect](/docs/api/auto-protect)",
            ],
            [
              "Staff chat and notes",
              "In the browser",
              "[scan](/docs/api/scan)",
            ],
            [
              "Requests of the page",
              "In the browser",
              "[protectFetch](/docs/api/protect-fetch)",
            ],
            [
              "Emails, exports, interfaces",
              "On your server",
              "[scan](/docs/api/scan)",
            ],
          ],
        ),
        steps(
          [
            "Guard the pages",
            [
              p(
                "Start one guard for the whole system. `autoProtect` covers every form that is on the page when you call it.",
              ),
              code(
                `import { ScamShield } from "@scamshield/sdk-core";

ScamShield.init({ mode: "strict" });
ScamShield.autoProtect({ onBlocked: showNotice });`,
                { file: "guard.js" },
              ),
              note(
                "tip",
                "Does your framework add forms later? Call [protectForm](/docs/api/protect-form) when each form appears.",
              ),
            ].join(""),
          ],
          [
            "Guard the server",
            [
              p(
                "Someone who means harm can go around a web page. Nobody can go around your server, so check there again. Put [scamshield.js](/scamshield.js) beside your server code as `scamshield.mjs`. This example uses Express.",
              ),
              code(
                `import express from "express";
import { ScamShield } from "./scamshield.mjs";

const app = express();
const shield = new ScamShield({ mode: "strict" });

app.use(express.json());

// Stands in front of everything that sends text out of the company
function guard(request, response, next) {
  const result = shield.scan(JSON.stringify(request.body ?? {}));
  if (!result.shouldBlock) return next();

  response.status(422).json({
    message: "Not sent, because it holds private details.",
    found: result.leakPreview,
  });
}

app.post("/messages/send", guard, sendMessage);
app.post("/customers/export", guard, exportCustomers);`,
                { file: "server.mjs" },
              ),
              p(
                "`found` holds the masked details, so the page can show them safely.",
              ),
            ].join(""),
          ],
          [
            "Teach with every stop",
            [
              p(
                "A good notice says what was found and what could have happened. `possibleImpact` gives you that sentence for each detail.",
              ),
              code(
                `function showNotice({ leakPreview }) {
  notice.replaceChildren(
    ...leakPreview.map(({ maskedValue, possibleImpact }) => {
      const line = document.createElement("li");
      line.textContent = maskedValue + ": " + possibleImpact;
      return line;
    }),
  );
}`,
                { file: "guard.js" },
              ),
            ].join(""),
          ],
          [
            "Watch first, then stop",
            [
              p(
                "In a system that people already use, begin with the mode `monitor`. Nothing is stopped, and `onDetection` shows you how often it would have been. Write down the kinds only, never the text.",
              ),
              code(
                `const shield = new ScamShield({
  mode: "monitor",
  onDetection: ({ detection, risk }) =>
    log.info({ kinds: detection.categories, score: risk.score }),
});`,
                { file: "server.mjs" },
              ),
              p(
                "Tell your team about it before you start. People accept a guard that they know.",
              ),
            ].join(""),
          ],
          [
            "Use one set of rules",
            p(
              "Add project names, price lists and customer numbers as [rules of your own](/docs/guides/own-rules), and [load them from one place](/docs/guides/company-rules) in every system.",
            ),
          ],
        ),
        h2("What it does not replace"),
        p(
          "ScamShield reads text. It does not look into pictures or files, and it does not decide who may open what. Keep your access rights, your updates and your backups.",
        ),
      ].join(""),
    },
    {
      path: "/docs/guides/testing",
      name: "Test your protection",
      title: "Test your protection",
      lead: "Check by hand that the right messages are stopped, then let a test watch over it each time your code changes.",
      body: [
        madeUp("keys, card numbers, names and addresses"),
        steps(
          [
            "Try one of each by hand",
            [
              p(
                "Copy a line into your form and press Send. These are the results with `strict` and without rules of your own.",
              ),
              table(
                ["Text to copy", "Kind", "Score", "Result"],
                [
                  [
                    "`sk-proj-9dK2mQ8vR4tY7uW1xZ3bN6cF0hJ5gL8a`",
                    "Secret key",
                    "95",
                    "Stopped",
                  ],
                  ["`4539 1488 0343 6467`", "Card number", "90", "Stopped"],
                  ["`DE89370400440532013000`", "Bank account", "85", "Stopped"],
                  ["`Salary: 54000`", "Salary", "75", "Stopped"],
                  [
                    "`14 Baobab Street, 8001 Cape Town`",
                    "Home address",
                    "55",
                    "Warning",
                  ],
                  [
                    "`anna.brown@shopwise.test`",
                    "Email address",
                    "50",
                    "Warning",
                  ],
                  ["`+27 82 555 0142`", "Phone number", "45", "Warning"],
                ],
              ),
            ].join(""),
          ],
          [
            "Know what is left out on purpose",
            [
              list(
                "Email addresses at `example.com`, `test.com` and similar are not counted. Nobody's mailbox is behind them.",
                "A card number must pass the check that real cards pass. `1234 5678 9012 3456` is not found, because it cannot be a card.",
                "Fields of the type `password` are never read.",
              ),
            ].join(""),
          ],
          [
            "Write a test for the rules",
            [
              p(
                "`scan` needs no page and no network, so it runs in any test tool. This example uses [Vitest](https://vitest.dev).",
              ),
              code(
                `import { expect, test } from "vitest";
import { ScamShield } from "@scamshield/sdk-core";

const shield = new ScamShield({ mode: "strict" });

test("a normal question is sent", () => {
  expect(shield.scan("Is the shop open on Saturday?").isSafe).toBe(true);
});

test("a card number is stopped", () => {
  const result = shield.scan("Refund my card 4539 1488 0343 6467");

  expect(result.shouldBlock).toBe(true);
  expect(result.detection.categories).toEqual(["credit_card"]);
});

test("a phone number only brings a warning", () => {
  const result = shield.scan("Call me on +27 82 555 0142");

  expect(result.isSafe).toBe(false);
  expect(result.shouldBlock).toBe(false);
});`,
                { file: "guard.test.js" },
              ),
            ].join(""),
          ],
          [
            "Write a test for the form",
            [
              p(
                "To test the form itself, run Vitest with `jsdom` and send the form the way a visitor does.",
              ),
              code(
                `// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { ScamShield } from "@scamshield/sdk-core";

test("the form holds a card number back", () => {
  document.body.innerHTML = '<form id="refund"><textarea></textarea></form>';
  const form = document.querySelector("form");
  const onBlocked = vi.fn();

  ScamShield.init({ mode: "strict" });
  ScamShield.protectForm(form, { onBlocked });

  form.querySelector("textarea").value = "My card is 4539 1488 0343 6467";
  const submit = new Event("submit", { cancelable: true });
  form.dispatchEvent(submit);

  expect(submit.defaultPrevented).toBe(true);
  expect(onBlocked).toHaveBeenCalledOnce();
});`,
                { file: "form.test.js" },
              ),
            ].join(""),
          ],
        ),
        h2("Before you go live"),
        list(
          "A normal question still arrives.",
          "The notice says what to take out, and a screen reader says it aloud.",
          "The form where people pay is not protected.",
          "Nothing from `detection.matches` ends up in a log.",
        ),
        cards([
          "alert",
          "Something does not work?",
          "The most common reasons, and how to fix them.",
          "/docs/help",
        ]),
      ].join(""),
    },
  ],
};
