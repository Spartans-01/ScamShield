/** The larger parts of the pages. The files in site/pages say where each one goes. */
import { guard, icon, type IconName } from "../src/ui";
import { PEOPLE } from "../src/attacks";
import { doorways, features } from "./decks";
import { story } from "./story";
import { API } from "./docs/api";
import { code } from "./docs/write";
import { SITE_PAGES } from "./pages";
import { LINKEDIN, team } from "./team";

const sdkCode = code(
  `import { ScamShield } from "@scamshield/sdk-core";

// Start the guard once
ScamShield.init({ mode: "strict" });

// Name the form, and say what people should see
ScamShield.protectForm("#contact-form", {
  onBlocked: ({ leakPreview }) => showNotice(leakPreview),
});`,
  { file: "guard.js" },
);

const doors = `<div class="calls">${API.pages
  .filter((page) => page.short)
  .map(
    ({ name, path, short }) =>
      `<a href="${path}"><code>${name}<i>()</i></code><span>${short}</span></a>`,
  )
  .join(
    "",
  )}<a class="calls-all" href="/docs/api"><code>All of the API</code><span>Options, answers and examples.</span></a></div>`;

// ── Why we built it ─────────────────────────────────────────────────────────

interface Fact {
  before?: string;
  number: number;
  after: string;
  text: string;
  source: [name: string, href: string];
}

/** Every number comes from a report that can be read in full. */
const WHY_FACTS: Fact[] = [
  {
    number: 62,
    after: "%",
    text: "of data breaches involve a person, not only a machine.",
    source: [
      "Verizon, Data Breach Investigations Report 2026",
      "https://www.verizon.com/business/resources/reports/dbir/",
    ],
  },
  {
    before: "$",
    number: 4.99,
    after: " million",
    text: "is the average cost of a single data breach.",
    source: [
      "IBM, Cost of a Data Breach Report 2026",
      "https://www.ibm.com/reports/data-breach",
    ],
  },
  {
    number: 79,
    after: "%",
    text: "of office workers asked have put sensitive details into an AI tool.",
    source: [
      "Zapier, survey of 1,005 workers in the US, 2026",
      "https://zapier.com/blog/sharing-with-ai/",
    ],
  },
];

const INSIDE_STUDY: Fact["source"] = [
  "Ponemon Institute and DTEX, Cost of Insider Risks 2026",
  "https://ponemonsullivanreport.com/2026/05/2026-cost-of-insider-risks-globa",
];

/** The same for threats that start inside a company. */
const INSIDE_FACTS: Fact[] = [
  {
    before: "$",
    number: 19.5,
    after: " million",
    text: "a year is what insider incidents cost the 354 organisations of this study on average.",
    source: INSIDE_STUDY,
  },
  {
    number: 53,
    after: "%",
    text: "of these incidents came from carelessness, not from bad intent.",
    source: INSIDE_STUDY,
  },
];

const factsOf = (facts: Fact[]) =>
  `<ul class="facts facts--${facts.length}">${facts
    .map(
      ({ before = "", number, after, text, source: [name, href] }) =>
        `<li data-arrive><strong>${before}<span data-count="${number}">${number}</span>${after}</strong><p>${text}</p><a href="${href}" target="_blank" rel="noopener">${name}</a></li>`,
    )
    .join("")}</ul>`;

/** What goes wrong in real life, and the part of ScamShield that stands there. */
type Reason = [
  icon: IconName,
  problem: string,
  answer: string,
  text: string,
  href: string,
];
const REASONS: [icon: IconName, where: string, reasons: Reason[]][] = [
  [
    "mail",
    "Email and links",
    [
      [
        "mail",
        "“The email had the name of my bank.”",
        "Red flag in the inbox",
        "You see the false sender before you open anything.",
        "/extension",
      ],
      [
        "link",
        "“It said parcel service, so I clicked.”",
        "Link check",
        "The click waits, and you see where it really leads.",
        "/extension",
      ],
      [
        "mask",
        "“The page looked exactly like the real one.”",
        "Scam page check",
        "Pressure together with a request for a card and PIN gives it away.",
        "/docs/guides/scam-pages",
      ],
    ],
  ],
  [
    "clock",
    "A busy day",
    [
      [
        "sparkle",
        "“Nobody told me what I may paste into AI.”",
        "Message check",
        "Card numbers, passwords and keys light up before you send.",
        "/how-it-works",
      ],
      [
        "clock",
        "“I still need that answer before noon.”",
        "One-click clean",
        "Private details become plain words, and the question still works.",
        "/how-it-works",
      ],
      [
        "replay",
        "“I click warnings away. Everyone does.”",
        "Attack Replay",
        "It shows where the click would have led, so the lesson stays.",
        "/attack-replay",
      ],
    ],
  ],
  [
    "people",
    "In a company",
    [
      [
        "card",
        "“Customers keep sending us their card numbers.”",
        "SDK in your website",
        "The form stops them in the browser, so there is nothing to steal.",
        "/sdk",
      ],
      [
        "people",
        "“It was one of our own people.”",
        "SDK in your company system",
        "A guard at every exit, for honest mistakes and for bad intent.",
        "/sdk",
      ],
      [
        "flag",
        "“Our secrets are not card numbers.”",
        "Rules of your own",
        "Project names, order numbers or price lists can be protected too.",
        "/docs/guides/own-rules",
      ],
    ],
  ],
];

const reasons = `<div class="reasons" id="reasons"><div class="scenes" role="tablist" aria-label="Where it happens">${REASONS.map(
  ([name, where], i) =>
    `<button role="tab" id="where-${i}" aria-controls="reasons-${i}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ""}>${icon(name, 16)}${where}</button>`,
).join("")}</div>${REASONS.map(
  ([, , rows], i) =>
    `<ol class="pairs" role="tabpanel" id="reasons-${i}" aria-labelledby="where-${i}"${i ? " hidden" : ""}>${rows
      .map(
        ([name, problem, answer, text, href]) =>
          `<li data-arrive><p>${problem}</p><span class="pair-mark">${icon(name, 22)}</span><a href="${href}"><b>${answer}</b><span>${text}</span></a></li>`,
      )
      .join("")}</ol>`,
).join("")}</div>`;

/** The same nine parts, loose at first: where each one floats before it finds its place. */
const LOOSE: [
  icon: IconName,
  name: string,
  x: number,
  y: number,
  turn: number,
][] = [
  ["mail", "Red flag", -8, -9, -17],
  ["link", "Link check", 3, -19, -9],
  ["mask", "Scam page", 8, -18, 13],
  ["sparkle", "Message check", -8, 5, 16],
  ["clock", "One-click clean", -2, -4, 8],
  ["replay", "Attack Replay", 3, 2, -12],
  ["card", "Your website", -2, 18, 7],
  ["people", "Your company", 4, 21, -14],
  ["flag", "Own rules", 7, 19, 9],
];

const shield = `<div class="shield" aria-hidden="true">${LOOSE.map(
  ([name, words, x, y, turn], i) =>
    `<div class="part" style="--i: ${i}; --column: ${i % 3}; --row: ${Math.floor(i / 3)}; --x: ${x}vw; --y: ${y}svh; --turn: ${turn}deg"><span class="part-slice"></span><span class="part-face">${icon(name, 22)}${words}</span></div>`,
).join("")}<span class="shield-eyes"><i></i><i></i></span></div>`;

// ── Statements that are told while the page scrolls ─────────────────────────

/** One sentence, and between which points of the way its words come up. */
interface Beat {
  text: string;
  from: number;
  to: number;
}

const told = (beats: Beat[]) =>
  `<h2 class="beats" data-arrive aria-label="${beats.map(({ text }) => text).join(" ")}">${beats
    .map(({ text, from, to }) => {
      const words = text.split(" ");
      return `<span class="beat" aria-hidden="true">${words
        .map((word, i) => {
          const when = from + ((to - from) * i) / (words.length - 1);
          return `<span class="word" style="--i: ${i}; --when: ${when.toFixed(3)}"><span>${word}</span></span>`;
        })
        .join(" ")}</span>`;
    })
    .join(" ")}</h2>`;

const danger = told([
  { text: "Companies lock their systems.", from: 0, to: 0 },
  {
    text: "So attackers go after the people. One friendly email can let ransomware in.",
    from: 0.1,
    to: 0.58,
  },
  { text: "One person. One bad second.", from: 0.7, to: 0.84 },
]);

const promise = told([
  { text: "More features do not make people safer.", from: 0, to: 0 },
  {
    text: "So we built one shield, and gave every part of it a reason.",
    from: 0.12,
    to: 0.58,
  },
  { text: "One idea, all the way through.", from: 0.68, to: 0.81 },
]);

// ── The live form ───────────────────────────────────────────────────────────

const stage = `
  <div class="stage" id="stage" data-tone="ok" role="group" aria-label="Live form">
    <div class="stage-bar">
      <div class="scenes" id="scenes" role="tablist" aria-label="Choose a form"></div>
      <div class="modes" id="modes" role="radiogroup" aria-label="Protection mode"></div>
    </div>
    <div class="flow">
      <div class="pane pane--form">
        <div class="pane-head" id="formHead"></div>
        <div id="formHost"></div>
        <p class="made-up" id="madeUp"></p>
      </div>
      <div class="gate" id="gate" data-state="idle">
        <div class="rail">
          <div class="wire" aria-hidden="true"><i class="packet"></i></div>
          <div class="dial">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle class="dial-track" cx="60" cy="60" r="56" pathLength="100" />
              <circle class="dial-value" id="dial" cx="60" cy="60" r="56" pathLength="100" />
            </svg>
            <span class="dial-guard" id="guard"><i data-guard="60"></i></span>
            <output class="dial-score" id="score" aria-label="Risk score"></output>
          </div>
        </div>
        <div class="verdict" role="status">
          <strong id="verdict"></strong>
          <span id="verdictText"></span>
        </div>
        <div class="found">
          <h3 id="foundTitle"></h3>
          <ul id="found"></ul>
        </div>
      </div>
      <div class="pane pane--server code">
        <div class="code-head">
          <div class="tabs" role="tablist" aria-label="What happens behind the form">
            <button role="tab" id="tabServer" aria-controls="serverView" aria-selected="true">Your server<small id="count"></small></button>
            <button role="tab" id="tabCode" aria-controls="codeView" aria-selected="false" tabindex="-1">Your code</button>
            <button role="tab" id="tabResult" aria-controls="resultView" aria-selected="false" tabindex="-1">What it gets</button>
          </div>
          <button class="icon-btn copy" aria-label="Copy the code" title="Copy the code">${icon("copy", 16)}</button>
        </div>
        <div id="serverView" role="tabpanel" aria-labelledby="tabServer"><ol class="arrivals" id="arrivals"></ol></div>
        <pre id="codeView" role="tabpanel" aria-labelledby="tabCode" tabindex="0" hidden></pre>
        <pre id="resultView" role="tabpanel" aria-labelledby="tabResult" tabindex="0" hidden></pre>
      </div>
    </div>
  </div>
  <div class="promise">
    <p>${icon("tag", 18)}<span><b>Every detail here is made up.</b> The names, card numbers, keys and passwords belong to nobody and open nothing. Please use made-up ones too.</span></p>
    <p>${icon("lock", 18)}<span><b>Nothing you type leaves this page.</b> “Your server” is only drawn here.</span></p>
  </div>`;

// ── Contact ─────────────────────────────────────────────────────────────────

const EMAIL = "divindaniel58@gmail.com";

const TOPICS: [icon: IconName, title: string, text: string][] = [
  [
    "sparkle",
    "Invest in ScamShield",
    "Help us to bring the shield to more people.",
  ],
  [
    "people",
    "Use it in my company",
    "Protect a team, a shop or a support desk.",
  ],
  ["link", "Work together", "Build, research or share ScamShield with us."],
  ["chat", "Ask a question", "About anything you have seen here."],
];

const contact = `
  <ul class="topics">${TOPICS.map(
    ([name, title, text]) =>
      `<li data-arrive><a href="mailto:${EMAIL}?subject=${encodeURIComponent(`ScamShield: ${title}`)}"><span class="tile">${icon(name, 20)}</span><span><b>${title}</b><small>${text}</small></span>${icon("arrow", 20)}</a></li>`,
  ).join("")}</ul>
  <p class="actions" data-arrive>
    <button class="cta cta--quiet" id="copyEmail" data-email="${EMAIL}">${icon("copy", 17)}<span>Copy the email address</span></button>
    <a class="cta cta--quiet" href="${LINKEDIN}" target="_blank" rel="noopener">LinkedIn ${icon("arrow", 15)}</a>
  </p>`;

// ── Attack Replay ───────────────────────────────────────────────────────────

/** 120 people in 8 rows. src/crowd.ts lets an attack spread between them. */
const crowd = `<svg class="crowd" viewBox="0 0 442 246" aria-hidden="true"><symbol id="person" viewBox="0 0 22 22"><circle cx="11" cy="6.4" r="4.6"/><path d="M2.6 20.4c0-4.9 3.6-7.8 8.4-7.8s8.4 2.9 8.4 7.8c0 .6-.4 1-1 1H3.6c-.6 0-1-.4-1-1Z"/></symbol>${Array.from(
  { length: PEOPLE },
  (_, i) =>
    `<use href="#person" x="${(i % 15) * 30}" y="${Math.floor(i / 15) * 32}" width="22" height="22"/>`,
).join("")}</svg>`;

const player = `
  <div class="player" id="player" data-tone="warn" role="group" aria-label="Attack Replay">
    <div class="player-bar">
      <div class="scenes" id="attacks" role="tablist" aria-label="Choose an attack"></div>
      <div class="modes" id="sides" role="radiogroup" aria-label="Who is there">
        <button type="button" role="radio" data-side="nobody" aria-checked="true">Nobody steps in</button>
        <button type="button" role="radio" data-side="guard" aria-checked="false">With ScamShield</button>
      </div>
    </div>
    <div class="player-body">
      <div class="reach">
        ${crowd}
        <p><output id="reached">0</output> people reached by the attack</p>
      </div>
      <div class="moment" id="moment">
        <time id="when"></time>
        <h2 id="what"></h2>
        <p id="then"></p>
        <button class="cta" id="again" hidden>${guard(20)}Now with ScamShield</button>
        <div class="moment-lesson" id="lesson" hidden>
          <h3>Remember this one</h3>
          <ul id="lessons"></ul>
        </div>
      </div>
    </div>
    <div class="player-track">
      <button class="icon-btn" id="play" aria-label="Play">${icon("play", 20)}</button>
      <ol class="stops" id="stops"></ol>
    </div>
  </div>
  <p class="player-note">This is how such attacks usually go. The people, the times and the companies are made up.</p>`;

// ── All pages, for the start page ───────────────────────────────────────────

const chapters = `<ul class="chapters">${[
  ...SITE_PAGES,
  {
    path: "/docs",
    name: "Documentation",
    line: "Step-by-step guides and every call of the API.",
  },
]
  .map(
    ({ path, name, line }) =>
      `<li><a href="${path}"><b>${name}</b><span>${line}</span>${icon("arrow", 26)}</a></li>`,
  )
  .join("")}</ul>`;

export const PARTS = {
  facts: factsOf(WHY_FACTS),
  "inside-facts": factsOf(INSIDE_FACTS),
  doorways,
  features,
  story,
  reasons,
  shield,
  danger,
  promise,
  crowd,
  player,
  chapters,
  "sdk-code": sdkCode,
  doors,
  stage,
  team,
  contact,
};
