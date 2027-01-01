/** Attack Replay: plays an attack to its end, and then once more with the guard in its way. */
import { ATTACKS, PEOPLE } from "./attacks";
import { startCrowd } from "./crowd";
import { bringIn, calm, countTo, glide, seen } from "./motion";
import { arrowKeys, el, guard, icon } from "./ui";

/** Time to read one moment, and to take in the damage at the end. */
const READ = 2700;
const PAUSE = 4200;

export function startReplay(): void {
  const player = el("player");
  const crowd = startCrowd(player.querySelector(".crowd")!);
  const attacks = el("attacks");
  const sides = [...el("sides").querySelectorAll("button")];
  const play = el("play");
  const stops = el("stops");

  let chosen = 0;
  let guarded = false;
  let at = 0;
  let timer = 0;

  const attack = () => ATTACKS[chosen]!;
  const last = () => (guarded ? attack().stop.at : attack().moments.length - 1);

  // ── What is on the screen ──

  const show = (next: number) => {
    at = next;
    const { moments, stop, remember } = attack();
    const moment = moments[at]!;
    const saved = guarded && at === stop.at;
    const over = !guarded && at === last();

    player.dataset.tone = saved ? "ok" : at ? "stop" : "warn";
    player.style.setProperty("--at", String(at / (moments.length - 1)));
    el("when").textContent = moment.when;
    el("what").textContent = saved ? stop.title : moment.title;
    el("then").textContent = saved ? stop.text : moment.text;
    el("again").hidden = !over;
    el("lesson").hidden = !saved;
    if (saved)
      el("lessons").innerHTML = remember
        .map((line) => `<li>${icon("check", 18)}<span>${line}</span></li>`)
        .join("");

    if (saved) crowd.save();
    else crowd.reach(moment.reach);
    countTo(el("reached"), saved ? 0 : moment.reach, 1200);
    [...stops.children].forEach((item, i) => {
      item.classList.toggle("past", i <= at);
      item.classList.toggle("never", guarded && i > stop.at);
      const button = item.querySelector("button")!;
      button.disabled = guarded && i > stop.at;
      if (i === at) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    bringIn([el("when"), el("what"), el("then"), el("lesson")]);
  };

  const start = (index: number, withGuard: boolean) => {
    chosen = index;
    guarded = withGuard;
    for (const tab of attacks.querySelectorAll("button")) {
      const own = Number(tab.dataset.attack) === chosen;
      tab.setAttribute("aria-selected", String(own));
      tab.tabIndex = own ? 0 : -1;
    }
    for (const side of sides)
      side.setAttribute(
        "aria-checked",
        String((side.dataset.side === "guard") === guarded),
      );
    stops.innerHTML = attack()
      .moments.map(
        ({ when, title }, i) =>
          `<li><button aria-label="${when}: ${title}"><i>${guarded && i === attack().stop.at ? guard(24) : ""}</i><span>${when}</span></button></li>`,
      )
      .join("");
    show(0);
  };

  // ── Playing ──

  const playing = (on: boolean) => {
    clearTimeout(timer);
    play.innerHTML = icon(on ? "pause" : at === last() ? "replay" : "play", 20);
    const name = on ? "Pause" : at === last() ? "Play again" : "Play";
    play.setAttribute("aria-label", name);
    play.title = name;
    play.dataset.on = String(on);
  };
  const run = () => {
    playing(true);
    timer = window.setTimeout(() => {
      if (at < last()) {
        show(at + 1);
        if (at < last()) return run();
        // The same attack once more, and this time somebody is there
        if (!guarded) {
          timer = window.setTimeout(() => {
            start(chosen, true);
            run();
          }, PAUSE);
          return;
        }
      }
      playing(false);
    }, READ);
  };

  // ── What people press ──

  /** From here on, somebody is listening: every new moment is also read out. */
  const byHand = () => el("moment").setAttribute("aria-live", "polite");

  attacks.innerHTML = ATTACKS.map(
    ({ icon: name, name: title }, i) =>
      `<button role="tab" data-attack="${i}">${icon(name, 17)}${title}</button>`,
  ).join("");
  attacks.addEventListener("click", (e) => {
    const tab = (e.target as HTMLElement).closest<HTMLElement>("[role=tab]");
    if (!tab) return;
    byHand();
    start(Number(tab.dataset.attack), false);
    if (calm.matches) playing(false);
    else run();
  });
  const choose = (withGuard: boolean) => {
    byHand();
    start(chosen, withGuard);
    if (calm.matches) {
      if (withGuard) show(last());
      playing(false);
    } else run();
  };
  for (const side of sides)
    side.addEventListener("click", () => choose(side.dataset.side === "guard"));
  el("again").addEventListener("click", () => choose(true));
  stops.addEventListener("click", (e) => {
    const item = (e.target as HTMLElement).closest("li");
    if (!item) return;
    byHand();
    show([...stops.children].indexOf(item));
    playing(false);
  });
  play.addEventListener("click", () => {
    if (play.dataset.on === "true") return playing(false);
    if (at === last()) show(0);
    run();
  });

  start(0, false);
  arrowKeys(attacks);
  arrowKeys(el("sides"));
  glide(attacks);
  glide(el("sides"));
  playing(false);
  // It starts by itself when it is reached, and never for those who asked for calm
  if (!calm.matches) void seen(player).then(run);
}

/** The short version on the start page: it spreads from anyone who is clicked, and then it does not. */
export function startLesson(): void {
  const field = el("lesson-crowd");
  const crowd = startCrowd(field);
  let waiting: number[] = [];

  const attack = () => {
    waiting.forEach(clearTimeout);
    crowd.reach(0);
    crowd.reach(1);
    waiting = [
      window.setTimeout(() => crowd.reach(PEOPLE), 650),
      window.setTimeout(() => crowd.save(), 3400),
    ];
  };
  field.addEventListener("click", (e) => {
    const { clientX: x, clientY: y } = e;
    const far = (person: SVGElement) => {
      const box = person.getBoundingClientRect();
      return Math.hypot(box.x + box.width / 2 - x, box.y + box.height / 2 - y);
    };
    crowd.from(crowd.people.reduce((a, b) => (far(b) < far(a) ? b : a)));
    attack();
  });
  if (calm.matches) crowd.save();
  else void seen(field).then(() => setTimeout(attack, 500));
}
