/** Sentences that come up while the page scrolls, and nine loose parts that become one shield. */
import { followPointer, part, pin, soften, teller } from "./motion";

/** At the end everything stays complete for a while, before the page goes on. */
const REST = 0.22;
/** A very soft pull: the parts glide, however fast the wheel turns. */
const PULL = 24;
/** How much of the way one word needs to come up, and one part to find its place. */
const WORD = 0.13;
const PART = 0.42;

export function startJoin(section: HTMLElement): void {
  const hold = section.firstElementChild as HTMLElement;
  const all = (what: string) => [
    ...section.querySelectorAll<HTMLElement>(what),
  ];
  const beats = section.querySelector<HTMLElement>(".beats")!;
  const words = all("[data-when]").map((word) => ({
    when: Number(word.dataset.when),
    come: teller(word, "--come"),
  }));
  const parts = all(".part").map((piece) => teller(piece, "--in"));
  const said = teller(beats.firstElementChild as HTMLElement, "--said");
  const through = teller(beats.lastElementChild as HTMLElement, "--through");
  const below = teller(beats, "--below");
  const shield = section.querySelector<HTMLElement>(".shield");
  const whole = shield && teller(shield, "--whole");

  const follow = (at: number) => {
    for (const { when, come } of words) come(part(at, when, when + WORD));
    for (const [i, arrive] of parts.entries()) {
      const from = 0.06 + i * 0.04;
      arrive(soften(part(at, from, from + PART)));
    }
    // The first sentence makes room for the others, and steps back for them
    below(1 - soften(part(at, 0.08, 0.6)));
    said(part(at, 0.1, 0.35));
    through(part(at, 0.88, 1));
    whole?.(part(at, 0.79, 0.89));
  };
  /** Where nothing stays on the screen, all of it is there from the start. */
  const stays = () => section.clientHeight - hold.offsetHeight > 80;
  pin(section, 1 + REST, (at) => follow(stays() ? at : 1), PULL);
  if (shield) followPointer([shield]);
}
