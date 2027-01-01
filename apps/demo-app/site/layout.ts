/** Everything around the content: head, top bar, menus and footer. */
import { esc, guard, icon } from "../src/ui";
import { GROUPS, PAGES } from "./docs";
import { SITE, SOURCE, type Page } from "./docs/page";
import { SITE_PAGES, textOf, type SitePage } from "./pages";
import { PARTS } from "./parts";

interface Head {
  title: string;
  description: string;
  path: string;
}

/** Runs before the first paint, so the page never flashes in the other theme. */
const THEME = `document.documentElement.dataset.theme = localStorage.getItem("theme") ?? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");`;

export const head = ({ title, description, path }: Head): string => `
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${SITE}${path}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="ScamShield" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${SITE}${path}" />
    <meta property="og:image" content="${SITE}/preview.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="One click can cost a company. Not on our watch. ScamShield stops a message in ChatGPT." />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="color-scheme" content="light dark" />
    <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#050505" media="(prefers-color-scheme: dark)" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <script>${THEME}</script>
    <link rel="preload" href="/src/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin />
    <script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>`;

// ── Top bar ─────────────────────────────────────────────────────────────────

/** The reason behind ScamShield is told on the start page. */
const WHY = "/#why";

const LINKS: [href: string, name: string][] = [
  [WHY, "Why"],
  ...SITE_PAGES.filter(({ path }) => !/team|contact/.test(path)).map(
    ({ path, name }): [string, string] => [path, name],
  ),
  ["/docs", "Docs"],
  ["/docs/api", "API"],
  ["/team", "Team"],
];

const SOURCE_LINK = `<a href="${SOURCE}" target="_blank" rel="noopener">GitHub ${icon("arrow", 14)}</a>`;

/** The link in the top bar that stands for a page. */
const homeOf = (path: string): string =>
  path.startsWith("/docs/api")
    ? "/docs/api"
    : path.startsWith("/docs")
      ? "/docs"
      : path;

const link = (href: string, name: string, here: boolean): string =>
  `<a href="${href}"${here ? ' aria-current="page"' : ""}>${esc(name)}</a>`;

const menu = (path: string): string =>
  GROUPS.map(
    (group) =>
      `<section><h2>${group.name}</h2>${group.pages.map((page) => link(page.path, page.name, page.path === path)).join("")}</section>`,
  ).join("");

export const top = (path: string): string => {
  const links = LINKS.map(([href, name]) =>
    link(href, name, href === homeOf(path)),
  ).join("");
  return `
    <header class="top">
      <a class="brand" href="/" aria-label="ScamShield, home">${guard(26)}ScamShield</a>
      <nav aria-label="Main">${links}</nav>
      <div class="tools">
        <button class="icon-btn" id="find" aria-label="Search the documentation" title="Search (Ctrl K)">${icon("search", 19)}</button>
        <button class="icon-btn" id="theme" aria-label="Switch theme" title="Switch theme">${icon("sun", 18)}${icon("moon", 18)}</button>
        <a class="cta cta--small" href="/extension#get">Get the extension</a>
        <button class="icon-btn menu-btn" popovertarget="menu" aria-label="Menu">${icon("menu", 20)}</button>
      </div>
    </header>
    <nav class="sheet" id="menu" popover aria-label="Menu">
      <section class="sheet-links">${links}${link("/contact", "Contact", path === "/contact")}${SOURCE_LINK}</section>
      ${path.startsWith("/docs") ? menu(path) : ""}
    </nav>`;
};

// ── Footer ──────────────────────────────────────────────────────────────────

const column = (title: string, links: [href: string, name: string][]): string =>
  `<section><h2>${title}</h2>${links.map(([href, name]) => `<a href="${href}">${name}</a>`).join("")}</section>`;

export const end = `
    <footer class="end">
      <div class="end-brand">
        <a class="brand" href="/">${guard(24)}ScamShield</a>
        <p>Built by the Spartans team. Free and open source, under the MIT licence.</p>
      </div>
      ${column("ScamShield", [
        [WHY, "Why we built it"],
        ["/how-it-works", "How it works"],
        ["/attack-replay", "Attack Replay"],
        ["/extension", "The extension"],
        ["/try", "Try it live"],
      ])}
      ${column("Developers", [
        ["/sdk", "The SDK"],
        ["/docs/get-started", "Get started"],
        ["/docs/guides/modes", "Guides"],
        ["/docs/api", "API"],
        [SOURCE, "Source code"],
      ])}
      ${column("About", [
        ["/team", "The team"],
        ["/contact", "Contact"],
        ["/docs/privacy", "Privacy"],
        ["/docs/help", "Help"],
      ])}
      <p class="end-note">Every name, card number, key and password shown on this website was made up to show how ScamShield works. They belong to nobody and open nothing.</p>
    </footer>`;

// ── Pages of the documentation ──────────────────────────────────────────────

const turn = (page: Page | undefined, label: string, side: string): string =>
  page
    ? `<a class="turn-${side}" href="${page.path}"><small>${label}</small>${esc(page.name)}</a>`
    : "<span></span>";

export function docsPage(page: Page): string {
  const at = PAGES.indexOf(page);
  const group = GROUPS.find(({ pages }) => pages.includes(page))!;
  const headings = [
    ...page.body.matchAll(/<h2 id="([^"]+)"><a[^>]*>(.*?)<\/a>/g),
  ];
  return `<!doctype html>
<html lang="en">
  <head>${head({
    title: `${page.title} | ScamShield`,
    description: page.lead,
    path: page.path,
  })}
    <link rel="stylesheet" href="/src/styles/docs.css" />
  </head>
  <body>
    <a class="skip" href="#page">Skip to the text</a>
    ${top(page.path)}
    <div class="shell">
      <nav class="side" aria-label="Documentation">${menu(page.path)}</nav>
      <main class="page" id="page">
        <p class="crumb">${group.name}</p>
        <h1>${esc(page.title).replace(".", ".<wbr>")}</h1>
        <p class="lead">${esc(page.lead)}</p>
        ${page.body}
        <nav class="turn" aria-label="Previous and next page">
          ${turn(PAGES[at - 1], "Previous", "back")}
          ${turn(PAGES[at + 1], "Next", "on")}
        </nav>
      </main>
      <nav class="here" aria-label="On this page">
        <h2>On this page</h2>
        ${headings.map(([, id, title]) => `<a href="#${id}">${title}</a>`).join("")}
      </nav>
    </div>
    ${end}
    <script type="module" src="/src/docs.ts"></script>
  </body>
</html>`;
}

export const lostPage = `<!doctype html>
<html lang="en">
  <head>${head({ title: "Page not found | ScamShield", description: "This page does not exist.", path: "/404" })}
    <meta name="robots" content="noindex" />
    <link rel="stylesheet" href="/src/styles/docs.css" />
  </head>
  <body>
    ${top("")}
    <main class="lost">
      ${guard(96)}
      <h1>Nothing gets past here.</h1>
      <p>This page does not exist, or it has moved.</p>
      <p><a class="cta" href="/">Back to the start</a> <a class="cta cta--quiet" href="/docs">Documentation</a></p>
    </main>
    ${end}
    <script type="module" src="/src/docs.ts"></script>
  </body>
</html>`;

/** Each part of a page that can be found with the search. */
export const searchIndex = () => [
  {
    page: "Why we built ScamShield",
    path: WHY,
    text: "Attacks on banks and companies often start with one person: an email, a link or a message to an AI. This is the gap that ScamShield closes.",
  },
  ...SITE_PAGES.map(({ name, path, description }) => ({
    page: name,
    path,
    text: description,
  })),
  ...PAGES.flatMap((page) => {
    const plain = (html: string) =>
      html
        .replace(/<button[\s\S]*?<\/button>|<svg[\s\S]*?<\/svg>/g, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
        .replace(/\s+/g, " ")
        .trim();
    const [intro = "", ...parts] = page.body.split(/(?=<h2 id=)/);
    return [
      {
        page: page.title,
        path: page.path,
        text: `${page.name}. ${page.lead} ${plain(intro)}`,
      },
      ...parts.map((part) => {
        const [, id, title] = part.match(
          /<h2 id="([^"]+)"><a[^>]*>(.*?)<\/a>/,
        )!;
        return {
          page: page.title,
          title: plain(title!),
          path: `${page.path}#${id}`,
          text: plain(part.replace(/^<h2.*?<\/h2>/, "")),
        };
      }),
    ];
  }),
];

// ── All other pages ─────────────────────────────────────────────────────────

/** The guard wakes up on the first page of a visit, never on the way back from another page. */
const OPENING = `if (!matchMedia("(prefers-reduced-motion: reduce)").matches && !location.hash && (!document.referrer.startsWith(location.origin) || performance.getEntriesByType("navigation")[0]?.type === "reload")) {
        document.documentElement.dataset.opening = "";
        setTimeout(() => delete document.documentElement.dataset.opening, 6000);
      }`;

const openingScreen = `
    <div id="opening" aria-hidden="true">
      <div class="opening-mark">${guard(112)}<span class="opening-scan"></span></div>
      <p class="opening-name">${[..."ScamShield"].map((letter, i) => `<span style="--i:${i}">${letter}</span>`).join("")}</p>
      <i class="opening-line"></i>
    </div>`;

const nextPage = ([path, words]: [path: string, words: string]): string =>
  `<a class="next" href="${path}" data-arrive><small>Next</small><b>${words}${icon("arrow", 52)}</b></a>`;

export function sitePage(page: SitePage): string {
  return `<!doctype html>
<html lang="en">
  <head>${head(page)}
    <script>${OPENING}</script>
    <link rel="stylesheet" href="/src/styles/site.css" />
  </head>
  <body>
    ${openingScreen}
    <a class="skip" href="#start">Skip to the page</a>
    ${top(page.path)}
    <main id="start">
      ${textOf(page)}
      ${page.next ? nextPage(page.next) : ""}
    </main>
    ${end}
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>`;
}

/** Gives every word of a heading its own line to rise from; words in <em> get the green. */
function words(tag: string, rest: string, heading: string): string {
  let at = 0;
  const shown = heading
    .split(/<\/?em>/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part, i) => {
      const lines = part
        .split(/\s+/)
        .map(
          (word) =>
            `<span class="word" style="--i:${at++}"><span>${word}</span></span>`,
        )
        .join(" ");
      return `<span class="${i ? "own" : "first"}" aria-hidden="true">${lines}</span>`;
    })
    .join(" ");
  const spoken = heading
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return `<${tag}${rest} aria-label="${spoken}">${shown}</${tag}>`;
}

/** Fills the places that the text of a page leaves open, such as `<!--player-->` and `data-icon`. */
export const fill = (html: string): string =>
  html
    .replace(
      /<!--([\w-]+)-->/g,
      (all, name) => PARTS[name as keyof typeof PARTS] ?? all,
    )
    .replace(
      /<(h[1-3])((?:\s+[\w-]+="[^"]*")*)\s+data-words\s*>([\s\S]*?)<\/\1>/g,
      (_, tag, rest, text) => words(tag, rest, text),
    )
    .replace(
      /<i\s+data-icon="(\w+)"(?:\s+data-size="(\d+)")?\s*><\/i\s*>/g,
      (_, name, size) => icon(name, Number(size ?? 16)),
    )
    .replace(/<i\s+data-guard="(\d+)"\s*><\/i\s*>/g, (_, size) =>
      guard(Number(size)),
    );
