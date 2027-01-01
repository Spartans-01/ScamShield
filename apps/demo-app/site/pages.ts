/** All pages except the documentation. Their text lives in site/pages, one file for each. */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export interface SitePage {
  path: string;
  /** Name of its file in site/pages. */
  file: string;
  /** Short name for menus and for the search. */
  name: string;
  title: string;
  description: string;
  /** One line for the list on the start page. */
  line: string;
  /** Where the story goes on, and with which words. */
  next?: [path: string, words: string];
}

export const START_PAGE: SitePage = {
  path: "/",
  file: "home",
  name: "Start",
  title: "ScamShield: one shield for email, links and AI",
  description:
    "One phishing email or one wrong message to an AI can cost a whole company. ScamShield stands beside people and steps in before the click. Get the extension or the SDK.",
  line: "",
};

export const SITE_PAGES: SitePage[] = [
  {
    path: "/why",
    file: "why",
    name: "Why",
    title: "Why we built ScamShield",
    description:
      "Attacks on banks and companies often start with one person: an email, a link or a message to an AI. This is the gap that ScamShield closes.",
    line: "The gap we saw, and a reason for every part.",
    next: ["/how-it-works", "How it works"],
  },
  {
    path: "/how-it-works",
    file: "how-it-works",
    name: "How it works",
    title: "How ScamShield works",
    description:
      "Follow one message from Send to the answer: how ScamShield reads it on your device, finds private details, weighs the risk and cleans it.",
    line: "Follow one message from Send to the answer.",
    next: ["/attack-replay", "Watch an attack"],
  },
  {
    path: "/attack-replay",
    file: "attack-replay",
    name: "Attack Replay",
    title: "Attack Replay: every stop is a lesson",
    description:
      "See where one click would have led, and how ScamShield stops it. Attack Replay teaches people to notice the next attack themselves.",
    line: "See where one click leads, and learn from it.",
    next: ["/extension", "Get your own guard"],
  },
  {
    path: "/extension",
    file: "extension",
    name: "Extension",
    title: "The ScamShield extension",
    description:
      "The free extension for Chrome, Edge and Brave marks scams in Gmail and Outlook, checks links and keeps private details out of ChatGPT, Claude, Gemini and Perplexity.",
    line: "For everyone who browses. Free, and ready in a minute.",
    next: ["/sdk", "And for your company?"],
  },
  {
    path: "/sdk",
    file: "sdk",
    name: "SDK",
    title: "The ScamShield SDK for company systems",
    description:
      "Some threats are already inside a company. With the ScamShield SDK, developers build the protection into their own software and websites.",
    line: "For developers and the systems of their companies.",
    next: ["/try", "Try it live"],
  },
  {
    path: "/try",
    file: "try",
    name: "Try it",
    title: "Try ScamShield live",
    description:
      "Type into five forms and watch the real ScamShield SDK stop card numbers, keys and a scam page. Nothing you type leaves the page.",
    line: "Five live forms. Type whatever you like.",
    next: ["/docs/get-started", "Protect your first form"],
  },
  {
    path: "/team",
    file: "team",
    name: "Team",
    title: "The team behind ScamShield",
    description:
      "ScamShield is built by the Spartans: Divin Daniel, Daniel Balepe, Emmanuel Stakio and Emmanuel Mukanku.",
    line: "Four Spartans behind one shield.",
    next: ["/contact", "Let us talk"],
  },
  {
    path: "/contact",
    file: "contact",
    name: "Contact",
    title: "Contact the ScamShield team",
    description:
      "Invest in ScamShield, use it in your company, work with us or ask a question. Write to Divin Daniel, who leads the project.",
    line: "Invest, work together or ask us anything.",
  },
];

/** Read fresh each time, so that an edit shows at once while developing. */
export const textOf = ({ file }: SitePage): string =>
  readFileSync(resolve(import.meta.dirname, `pages/${file}.html`), "utf8");
