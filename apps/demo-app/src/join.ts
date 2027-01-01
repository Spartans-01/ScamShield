/** Nine loose parts become one shield while the page scrolls, and then it opens its eyes. */
import { followPointer, pin } from "./motion";

/** At the end everything stays complete for a while, before the page goes on. */
const REST = 0.22;
/** A very soft pull: the parts glide, however fast the wheel turns. */
const PULL = 24;

export function startJoin(section: HTMLElement): void {
  const hold = section.firstElementChild as HTMLElement;
  /** Where nothing stays on the screen, the shield is whole from the start. */
  const stays = () => section.clientHeight - hold.offsetHeight > 80;
  pin(
    section,
    1 + REST,
    (at) =>
      section.style.setProperty(
        "--joined",
        stays() ? Math.min(1, at).toFixed(4) : "1",
      ),
    PULL,
  );
  followPointer(section.querySelectorAll<HTMLElement>(".shield"));
}
