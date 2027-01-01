/**
 * A stack of cards that stays on the screen while the page scrolls past it.
 * Each card comes forward with its words, straightens up, and steps back behind
 * the next one. Where a card shows a screen twice, scrolling pulls the line across.
 */
import {
  calm,
  part,
  pin,
  soften,
  spring,
  teller,
  turnToPointer,
} from "./motion";
import { arrowKeys } from "./ui";

/** Where the line rests: the warning is in full view, and a part of the old picture stays. */
const REST = matchMedia("(max-width: 720px)").matches ? 0 : 0.2;
/**
 * How a chapter is spent: until when the card straightens up, from when it
 * turns away again, and where a click on its name leads.
 */
interface Pace {
  straight: number;
  away: number;
  readable: number;
  pull?: number;
}
const PACE: Pace = { straight: 0.35, away: 0.65, readable: 0.55 };
/** With a line to follow there is more way, and the line keeps step with the hand. */
const LINE_PACE: Pace = { straight: 0.16, away: 0.84, readable: 0.8, pull: 30 };
/** The line moves evenly between these two parts of a chapter. */
const LEAVES = 0.1;
const ARRIVES = 0.76;
/** A chapter only changes a little after its border, so that it never flickers there. */
const SLACK = 0.04;

/** Turned away at the change from one chapter to the next, and straight between them. */
function leanAt(at: number, { straight, away }: Pace): number {
  const chapter = Math.floor(at);
  const within = at - chapter;
  const lean =
    soften(part(within, away, 1)) - soften(1 - part(within, 0, straight));
  return chapter % 2 ? -lean : lean;
}

export function startDeck(deck: HTMLElement): void {
  const all = (what: string) => [...deck.querySelectorAll<HTMLElement>(what)];
  const list = deck.querySelector<HTMLElement>("[role=tablist]")!;
  const tabs = all("[role=tab]");
  const words = all("[role=tabpanel]");
  const cards = all(".card");
  const lines = cards.map((card) => card.querySelector("input"));
  const last = tabs.length - 1;
  const stack = deck.querySelector<HTMLElement>(".deck-lean")!;
  const sway = teller(stack, "--sway");
  const done = teller(
    deck.querySelector<HTMLElement>(".deck-way i")!,
    "--done",
  );
  const nears = cards.map((card) => teller(card, "--near"));
  const places = cards.map((card) => teller(card, "--at"));
  const pace = lines.some(Boolean) ? LINE_PACE : PACE;

  let shown = -1;
  const show = (chapter: number) => {
    if (chapter === shown) return;
    shown = chapter;
    for (const [i, tab] of tabs.entries()) {
      tab.setAttribute("aria-selected", String(i === chapter));
      tab.tabIndex = i === chapter ? 0 : -1;
      words[i]!.classList.toggle("on", i === chapter);
      words[i]!.inert = i !== chapter;
    }
    for (const [i, card] of cards.entries()) {
      card.style.setProperty("--off", String(i - chapter));
      card.inert = i !== chapter;
    }
  };

  // ── The line between both screens ──

  let place = 0;
  const lineOf = (i: number) =>
    1 - (1 - REST) * (calm.matches ? 1 : part(place - i, LEAVES, ARRIVES));
  /** How far a hand has pulled the line away from where the page wants it. */
  let pulled = 0;
  const draw = () => {
    for (const [i, line] of lines.entries()) {
      if (!line) continue;
      const at = part(lineOf(i) + (i === shown ? pulled : 0), 0, 1);
      line.value = String(at);
      places[i]!(at);
    }
  };
  const pull = spring((to) => {
    pulled = to;
    draw();
  });
  for (const [i, line] of lines.entries())
    line?.addEventListener("input", () =>
      pull(Number(line.value) - lineOf(i), true),
    );

  // ── The way through the chapters ──

  /** The place a click leads to. Its words are shown at once, not those on the way. */
  let aim: number | null = null;
  const follow = (at: number) => {
    place = at;
    if (aim !== null && Math.abs(at - aim) < 0.15) aim = null;
    if (aim === null && (at > shown + 1 + SLACK || at < shown - SLACK))
      show(Math.min(last, Math.floor(at)));

    sway(leanAt(at, pace));
    done(at / tabs.length);
    for (const [i, near] of nears.entries())
      near(soften(part(0.8 - Math.abs(at - i - 0.5), 0, 0.8)));
    draw();
  };
  show(0);
  const go = pin(deck, tabs.length, follow, pace.pull);

  for (const [i, tab] of tabs.entries())
    tab.addEventListener("click", () => {
      aim = i + pace.readable;
      show(i);
      go(aim);
    });
  // Whoever scrolls takes the lead again
  for (const type of ["wheel", "touchstart"])
    addEventListener(type, () => (aim = null), { passive: true });
  addEventListener("scroll", () => pulled && pull(0), { passive: true });

  arrowKeys(list);
  turnToPointer(stack);
  // All pictures are ready before they are asked for, but not before the page needs them
  new IntersectionObserver(
    ([entry], watcher) => {
      if (!entry!.isIntersecting) return;
      watcher.disconnect();
      for (const picture of deck.querySelectorAll("img"))
        picture.loading = "eager";
    },
    { rootMargin: "200% 0px" },
  ).observe(deck);
}
