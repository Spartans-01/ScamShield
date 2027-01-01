/**
 * Nine things that go wrong, each with the part of the shield that answers it.
 * They hang on one line, which the page follows from the first to the last.
 */
import { icon, type IconName } from "../src/ui";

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

export const reasons = `
<section class="reasons" id="reasons" style="--steps: ${REASONS.length}">
  <div class="reasons-hold">
    <header class="part-head" data-arrive>
      <h2 data-words>A reason behind every part</h2>
      <p>What goes wrong, and what stands in its way.</p>
    </header>
    <nav class="journey" aria-label="Where it happens" data-arrive>${REASONS.map(
      ([name, where], i) =>
        `<button style="--i: ${i}"${i ? "" : ' aria-current="step"'}>${icon(name, 17)}${where}</button>`,
    ).join("")}</nav>
    <div class="reasons-view" data-arrive>
      <div class="reasons-way"><i class="thread"></i>${REASONS.map(
        ([, where, rows], group) =>
          `<div class="reasons-group"><h3 class="hidden">${where}</h3><ol class="pairs">${rows
            .map(
              ([name, problem, answer, text, href], i) =>
                `<li style="--i: ${group * rows.length + i}"><p>${problem}</p><span class="pair-mark"><i>${icon(name, 22)}</i></span><a href="${href}"><b>${answer}</b><span>${text}</span></a></li>`,
            )
            .join("")}</ol></div>`,
      ).join("")}</div>
    </div>
  </div>
</section>`;
