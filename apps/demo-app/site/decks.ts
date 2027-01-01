/**
 * Stories that stay on the screen while the page scrolls past them: words on
 * the left, and the pictures that belong to them as a stack on the right.
 */
import { guard, icon, type IconName } from "../src/ui";

interface Chapter {
  id: string;
  icon: IconName;
  /** Its name in the row of tabs. */
  short: string;
  title: string;
  text: string;
  /** What lies on the card of this chapter. */
  card: string;
}

interface Deck {
  id: string;
  /** What the whole story is about. */
  name: string;
  chapters: Chapter[];
}

const deck = ({ id, name, chapters }: Deck) => `
<section class="deck" id="${id}" style="--steps: ${chapters.length}">
  <div class="deck-hold" data-arrive>
    <div class="deck-copy">
      <h2 class="deck-name">${name}</h2>
      <div class="deck-tabs" role="tablist" aria-label="${name}">${chapters
        .map(
          ({ id, icon: sign, short }, i) =>
            `<button role="tab" id="tab-${id}" aria-controls="view-${id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ""}><i>${icon(sign, 17)}</i><span>${short}</span></button>`,
        )
        .join("")}</div>
      <div class="deck-words">${chapters
        .map(
          ({ id, title, text }, i) =>
            `<div role="tabpanel" id="view-${id}" aria-labelledby="tab-${id}"${i ? "" : ' class="on"'}><h3 data-words>${title}</h3><p>${text}</p></div>`,
        )
        .join("")}</div>
      <p class="deck-way" aria-hidden="true"><i></i>Keep scrolling</p>
    </div>
    <div class="deck-stage">
      <div class="deck-lean">${chapters
          .map(
            ({ card }, i) =>
              `<div class="card" style="--off: ${i}"><div class="view">${card}</div></div>`,
          )
          .join("")
      }</div>
    </div>
  </div>
</section>`;

/** One picture of a card, for wide and for narrow screens. */
const shown = (file: string, alt: string, kind = "") =>
  `<picture class="${kind}"><source media="(max-width: 720px)" srcset="/src/pictures/${file}-phone.webp" width="1000" height="1250" /><img src="/src/pictures/${file}.webp" width="1800" height="1079" loading="lazy" draggable="false" alt="${alt}" /></picture>`;

/** The same screen twice, with a line between both that can be pulled. */
const beforeAndAfter = (name: string, before: string, after: string) => `
  ${shown(`door-${name}-before`, before, "before")}
  ${shown(`door-${name}-after`, after, "after")}
  <span class="side">As it arrives</span><span class="side">With ScamShield</span>
  <span class="line-between" aria-hidden="true">${guard(30)}</span>
  <input type="range" min="0" max="1" step="0.01" value="1" aria-label="Show more or less of ScamShield" />`;

// ── Why we built it ─────────────────────────────────────────────────────────

export const doorways = deck({
  id: "doorways",
  name: "Three doors, opened by hand",
  chapters: [
    {
      id: "email",
      icon: "mail",
      short: "Email",
      title: "An email that is in a hurry",
      text: "The name is right, the tone is right, and there is no time to think.",
      card: beforeAndAfter(
        "email",
        "An open email in Gmail. It carries the name of a bank and asks to confirm the account within 24 hours.",
        "ScamShield says: this email looks like a scam. It names the false sender, the hurry and the unsafe link.",
      ),
    },
    {
      id: "link",
      icon: "link",
      short: "Link",
      title: "A link that looks right",
      text: "It opens a copy of a page you trust, and waits for your card.",
      card: beforeAndAfter(
        "link",
        "An email in Outlook from a parcel service. A small fee has to be paid through a link.",
        "ScamShield says: check this link first. The real address is marked, and the page has not been opened.",
      ),
    },
    {
      id: "chat",
      icon: "chat",
      short: "AI chat",
      title: "An AI chat that feels private",
      text: "Real work goes in every day. Many were never told what should stay out.",
      card: beforeAndAfter(
        "chat",
        "A message in ChatGPT, ready to be sent, with the card number and bank account of a customer.",
        "ScamShield says: stopped before it was sent. Four private details are marked, and the risk is 100.",
      ),
    },
  ],
});

// ── What the extension does ─────────────────────────────────────────────────

const REPLAY =
  "Leak Replay: four details were caught, and none of them reached ChatGPT.";

export const features = deck({
  id: "features",
  name: "What it does for you",
  chapters: [
    {
      id: "inbox",
      icon: "flag",
      short: "Inbox",
      title: "Marked before you open it",
      text: "A red flag shows the false sender while the email is still closed.",
      card: shown(
        "show-inbox",
        "A Gmail inbox. Three emails carry a red flag that says: looks like a scam.",
      ),
    },
    {
      id: "address",
      icon: "link",
      short: "Links",
      title: "Where a link really goes",
      text: "The click waits until you have seen the real address.",
      card: shown(
        "door-link-after",
        "A window says: check this link first. The real address is marked, with three reasons.",
      ),
    },
    {
      id: "clean",
      icon: "sparkle",
      short: "AI chat",
      title: "What may go into an AI chat",
      text: "ScamShield marks what should stay. One click turns it into plain words.",
      card: shown(
        "show-clean",
        "A cleaned message in Gemini. The card number and the email address are replaced by words.",
      ),
    },
    {
      id: "replay",
      icon: "replay",
      short: "Replay",
      title: "Learn without the damage",
      text: "Leak Replay shows what a stranger could have done with each detail.",
      card:
        shown("show-replay-dark", REPLAY, "for-dark") +
        shown("show-replay-light", REPLAY, "for-light"),
    },
    {
      id: "day",
      icon: "check",
      short: "Today",
      title: "It works by itself",
      text: "One look shows what it caught today.",
      card: shown(
        "show-day",
        "The ScamShield window is open over an inbox: protecting Gmail, with everything it caught today.",
      ),
    },
  ],
});
