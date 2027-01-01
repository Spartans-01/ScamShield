/** Nine loose parts become one shield while the page scrolls, and then it opens its eyes. */
import { followPointer, pin } from "./motion";

export function startJoin(section: HTMLElement): void {
  const hold = section.firstElementChild as HTMLElement;
  /** Where nothing stays on the screen, the shield is whole from the start. */
  const stays = () => section.clientHeight - hold.offsetHeight > 80;
  pin(
    section,
    1,
    (at) =>
      section.style.setProperty("--joined", stays() ? at.toFixed(4) : "1"),
    30,
  );
  followPointer(section.querySelectorAll<HTMLElement>(".shield"));
}
