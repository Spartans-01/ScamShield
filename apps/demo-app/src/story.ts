/**
 * One message, followed from Send to the answer. The form stays in its place.
 * The page moves the words past it, and everything that happens in the form
 * follows the page as well, forwards and backwards.
 */
import { calm, pin } from "./motion";
import { el } from "./ui";

/** What the form says about itself at each step. */
const STATES = [
  "Waiting for you",
  "Waiting for you",
  "Reading on this device",
  "2 private details",
  "Stopped, risk 100",
  "Clean and safe",
  "Sent without them",
];
const CLEANED = 5;
/** When each thing happens, counted in steps. */
const HAPPENS = {
  "--read": [1.45, 2.45],
  "--lit": [2.35, 2.85],
  "--risk": [3.3, 3.9],
  "--cleaned": [4.2, 4.8],
  "--sent": [5.35, 5.95],
} as const;
type Happening = keyof typeof HAPPENS;

/** The words slow down a little in the middle of the screen, where they are read. */
const LINGER = 0.5;
/** The last step stays for a moment before the page goes on. */
const REST = 0.5;
/** A step only changes a little after its border, so that it never flickers there. */
const SLACK = 0.03;
/** A soft pull, so that a turn of the wheel becomes one long movement. */
const PULL = 30;

const part = (at: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (at - from) / (to - from)));
const soften = (at: number) => at * at * (3 - 2 * at);

export function startStory(story: HTMLElement): void {
  const scene = el("scene");
  const state = el("sceneState");
  const score = el("sceneScore");
  const way = story.querySelector<HTMLElement>(".story-way")!;
  const frame = way.parentElement!;
  const steps = [...way.querySelectorAll<HTMLElement>(".story-step")];
  const last = steps.length - 1;

  let shown = -1;
  const show = (step: number) => {
    const first = shown < 0;
    shown = step;
    scene.dataset.step = String(step);
    scene.classList.toggle("clean", step >= CLEANED);
    if (state.textContent === STATES[step]) return;
    state.textContent = STATES[step]!;
    if (!first && !calm.matches)
      state.animate([{ opacity: 0, translate: "0 7px" }, {}], {
        duration: 420,
        easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      });
  };

  /** The middle of each text, measured from the top of all of them. */
  let middles: number[] = [];
  let place = 0;
  const draw = () => {
    const from = Math.min(last, Math.floor(place));
    const here = middles[from]!;
    const next = middles[from + 1] ?? here;
    const y = frame.clientHeight / 2 - here - (next - here) * (place - from);
    way.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
  };

  new ResizeObserver(() => {
    middles = steps.map((step) => step.offsetTop + step.offsetHeight / 2);
    draw();
  }).observe(way);
  middles = steps.map((step) => step.offsetTop + step.offsetHeight / 2);

  const follow = (at: number) => {
    const even = Math.min(last, at);
    const turn = 2 * Math.PI;
    place = even - (Math.sin(even * turn) / turn) * LINGER;
    draw();
    for (const [i, step] of steps.entries())
      step.style.setProperty("--far", Math.abs(i - place).toFixed(4));

    if (Math.abs(place - shown) > 0.5 + SLACK || shown < 0)
      show(Math.round(place));

    const is = {} as Record<Happening, number>;
    for (const name of Object.keys(HAPPENS) as Happening[]) {
      const [from, to] = HAPPENS[name];
      is[name] = soften(part(place, from, to));
      scene.style.setProperty(name, is[name].toFixed(4));
    }
    const risk = is["--risk"] * (1 - is["--cleaned"]);
    scene.style.setProperty("--ring", Math.max(risk, is["--sent"]).toFixed(4));
    scene.style.setProperty("--score", risk.toFixed(4));
    score.textContent = String(Math.round(risk * 100));
  };
  pin(story, last + REST, follow, PULL);
}
