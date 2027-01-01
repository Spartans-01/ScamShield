/**
 * Nine problems and their answers on one line. The page follows that line: it runs
 * into a problem, lights its answer, and goes on, from the inbox to the whole company.
 */
import { part, pin, soften, teller } from "./motion";

/** Rows that are seen together. */
const ROWS = 3;
/** How much of a row its own line needs. After that the line goes down to the next one. */
const ANSWERED = 0.68;
/** In this part of a chapter its rows are answered, and in that one the next chapter comes. */
const ANSWERS = [0, 0.58] as const;
const LEAVES = [0.66, 1] as const;
/** Where a click on a chapter leads: everything there is answered. */
const READABLE = 0.62;
/** A chapter only changes a little after the middle of its way, so that it never flickers. */
const SLACK = 0.04;
/** A very soft pull: the line glides, however fast the wheel turns. */
const PULL = 24;

export function startReasons(section: HTMLElement): void {
  const way = section.querySelector<HTMLElement>(".reasons-way")!;
  const names = [...section.querySelectorAll<HTMLElement>(".journey button")];
  const groups = [...way.querySelectorAll<HTMLElement>(".reasons-group")];
  const last = groups.length - 1;
  const end = groups.length * ROWS - 1;

  const fills = names.map((name) => teller(name, "--fill"));
  const rows = [...way.querySelectorAll<HTMLElement>("li")].map((row) => ({
    ask: teller(row, "--asked"),
    answer: teller(row, "--go"),
  }));
  const draw = teller(way.querySelector<HTMLElement>(".thread")!, "--thread");
  const move = teller(way, "--place");

  let shown = 0;
  const show = (chapter: number) => {
    names[shown]!.removeAttribute("aria-current");
    names[chapter]!.setAttribute("aria-current", "step");
    shown = chapter;
  };

  const follow = (at: number) => {
    const chapter = Math.min(last, Math.floor(at));
    const within = at - chapter;
    const leaving = chapter < last ? part(within, ...LEAVES) : 0;
    /** How many rows are answered. The line leaves together with the page. */
    const told =
      (chapter + 1) * ROWS -
      (1 - ANSWERED) * (1 - leaving) -
      (ROWS - 1 + ANSWERED) * (1 - part(within, ...ANSWERS));
    const row = Math.min(end, Math.floor(told));
    const thread = row + soften(part(told - row, ANSWERED - 0.06, 1));
    const place = chapter + soften(leaving);

    for (const [i, fill] of fills.entries()) fill(part(at, i, i + 1));
    for (const [i, { ask, answer }] of rows.entries()) {
      ask(part(told, i - 0.5, i - 0.1));
      answer(part(told, i, i + 1));
    }
    draw(Math.min(1, thread / end));
    move(place);
    if (Math.abs(place - shown) > 0.5 + SLACK) show(Math.round(place));
  };
  /** Where nothing stays on the screen, everything is answered from the start. */
  const hold = section.firstElementChild as HTMLElement;
  const stays = () => section.clientHeight - hold.offsetHeight > 80;
  const go = pin(
    section,
    groups.length,
    (at) => follow(stays() ? at : groups.length),
    PULL,
  );

  for (const [i, name] of names.entries())
    name.addEventListener("click", () => go(i + READABLE));
  // Whoever walks through the links with the keyboard sees where they are
  for (const [i, group] of groups.entries())
    group.addEventListener("focusin", ({ target }) => {
      if ((target as HTMLElement).matches(":focus-visible")) go(i + READABLE);
    });
}
