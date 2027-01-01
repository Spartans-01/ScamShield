/** Movement for the website. Everything still works, and stands still, when the device asks for calm. */

export const calm = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

// ── Opening: the guard wakes up, then takes its place in the top bar ────────

/** Long enough for the guard to look around once, counted from the start of the visit. */
const AWAKE = 2300;

/** Nothing on the page moves before the opening has made room for it. */
let makeRoom: () => void = () => {};
const opened =
  "opening" in root.dataset
    ? new Promise<void>((done) => (makeRoom = done))
    : Promise.resolve();

export async function leaveOpening(): Promise<void> {
  const screen = document.getElementById("opening");
  if (!screen) return;
  if (!("opening" in root.dataset)) {
    makeRoom();
    return screen.remove();
  }

  // A visitor who is already busy does not have to wait
  const hurry = new Promise((go) => {
    for (const type of ["pointerdown", "keydown", "wheel", "touchstart"])
      addEventListener(type, go, { once: true, passive: true });
  });
  const awake = new Promise((go) =>
    setTimeout(go, Math.max(0, AWAKE - performance.now())),
  );
  await Promise.race([hurry, Promise.all([document.fonts.ready, awake])]);

  const guard = screen.querySelector<SVGElement>(".guard-mark")!;
  const home = document.querySelector<SVGElement>(".top .guard-mark")!;
  const from = guard.getBoundingClientRect();
  const to = home.getBoundingClientRect();
  const x = to.left + to.width / 2 - (from.left + from.width / 2);
  const y = to.top + to.height / 2 - (from.top + from.height / 2);

  home.style.visibility = "hidden";
  screen.classList.add("leaving");
  delete root.dataset.opening;
  makeRoom();
  await guard.animate(
    {
      transform: [
        "none",
        `translate(${x}px, ${y}px) scale(${to.width / from.width})`,
      ],
    },
    { duration: 820, easing: "cubic-bezier(0.7, 0, 0.15, 1)", fill: "both" },
  ).finished;
  home.style.visibility = "";
  screen.remove();
}

// ── Arriving: each part comes in once, when it is reached ───────────────────

const arriving = new Map<Element, () => void>();
const watcher = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      watcher.unobserve(target);
      target.classList.add("seen");
      arriving.get(target)?.();
      arriving.delete(target);
    }
  },
  { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
);

export const seen = (part: Element): Promise<void> =>
  new Promise((done) => {
    arriving.set(part, done);
    void opened.then(() => watcher.observe(part));
  });

// ── Numbers and pills ───────────────────────────────────────────────────────

const counting = new WeakMap<HTMLElement, number>();

/** Counts to a new number, with as many digits behind the point as it has. */
export function countTo(spot: HTMLElement, value: number, time = 560): void {
  cancelAnimationFrame(counting.get(spot) ?? 0);
  const from = Number(spot.textContent) || 0;
  if (calm.matches || from === value) {
    spot.textContent = String(value);
    return;
  }
  const digits = String(value).split(".")[1]?.length ?? 0;
  const start = performance.now();
  const step = (now: number) => {
    const part = Math.min(1, Math.max(0, (now - start) / time));
    const eased = 1 - (1 - part) ** 3;
    spot.textContent = (from + (value - from) * eased).toFixed(digits);
    if (part < 1) counting.set(spot, requestAnimationFrame(step));
  };
  counting.set(spot, requestAnimationFrame(step));
}

const CHOSEN = ["aria-selected", "aria-checked", "aria-current"];
const chosenIn = (list: HTMLElement) =>
  list.querySelector<HTMLElement>(
    CHOSEN.map((name) => `[${name}]:not([${name}="false"])`).join(),
  );

/** One pill that glides to the chosen button, where a background would jump. */
export function glide(list: HTMLElement): void {
  const pill = document.createElement("span");
  pill.className = "glider";
  pill.setAttribute("role", "presentation");
  list.prepend(pill);

  const move = () => {
    const chosen = chosenIn(list);
    pill.hidden = !chosen?.offsetWidth;
    if (!chosen) return;
    pill.style.width = `${chosen.offsetWidth}px`;
    pill.style.height = `${chosen.offsetHeight}px`;
    pill.style.transform = `translate(${chosen.offsetLeft}px, ${chosen.offsetTop}px)`;
  };
  new MutationObserver(move).observe(list, {
    subtree: true,
    attributeFilter: CHOSEN,
  });
  const sizes = new ResizeObserver(move);
  for (const item of list.querySelectorAll("button, a")) sizes.observe(item);
}

/** New content slides in softly, one part after the other. */
export function bringIn(parts: Iterable<Element>): void {
  if (calm.matches) return;
  [...parts].forEach((part, i) =>
    part.animate(
      { opacity: [0, 1], transform: ["translateY(10px)", "none"] },
      { duration: 420, delay: i * 50, easing: EASE, fill: "backwards" },
    ),
  );
}

/** Opens the other theme as a circle that grows out of the button. */
export function spread(from: HTMLElement, change: () => void): void {
  if (calm.matches || !("startViewTransition" in document)) return change();
  const box = from.getBoundingClientRect();
  root.style.setProperty("--spread-x", `${box.left + box.width / 2}px`);
  root.style.setProperty("--spread-y", `${box.top + box.height / 2}px`);
  root.classList.add("spreading");
  void document
    .startViewTransition(change)
    .finished.finally(() => root.classList.remove("spreading"));
}

/** How far a place lies between two others, from 0 to 1. */
export const part = (at: number, from: number, to: number): number =>
  Math.min(1, Math.max(0, (at - from) / (to - from)));
/** The same way, with a gentle start and a gentle end. */
export const soften = (at: number): number => at * at * (3 - 2 * at);

/**
 * Gives one element a value of its own, and touches it only when that value has
 * changed. So a long movement costs no more than the few parts that really move.
 */
export function teller(
  element: HTMLElement,
  name: string,
): (value: number) => void {
  let before = "";
  return (value) => {
    const next = value.toFixed(4);
    if (next !== before) element.style.setProperty(name, (before = next));
  };
}

// ── Gliding: nothing follows the scroll or the pointer directly ─────────────

/** How hard a value is pulled to its goal. Less pull means a calmer way there. */
const PULL = 42;
const BRAKE = 20;
const WEIGHT = 1.2;

/** A value with some weight: it glides to its goal, and comes to rest there. */
export function spring(
  move: (value: number) => void,
  pull = PULL,
): (goal: number, atOnce?: boolean) => void {
  let value = 0;
  let speed = 0;
  let goal = 0;
  let frame = 0;
  let before = 0;

  const step = (now: number) => {
    let left = Math.min(0.064, (now - before) / 1000);
    before = now;
    for (; left > 0; left -= 0.008) {
      const time = Math.min(left, 0.008);
      speed += (((goal - value) * pull - speed * BRAKE) / WEIGHT) * time;
      value += speed * time;
    }
    const rests = Math.abs(goal - value) < 0.0004 && Math.abs(speed) < 0.002;
    if (rests) value = goal;
    frame = rests ? 0 : requestAnimationFrame(step);
    move(value);
  };

  return (to, atOnce = calm.matches) => {
    goal = to;
    if (atOnce) {
      cancelAnimationFrame(frame);
      frame = speed = 0;
      move((value = to));
    } else if (!frame) {
      before = performance.now();
      frame = requestAnimationFrame(step);
    }
  };
}

// ── A screen that stays while the page scrolls past it ──────────────────────

/** Tells how far the page is through the chapters of a part: 1.5 is the middle of the second. */
export function pin(
  part: HTMLElement,
  chapters: number,
  move: (at: number) => void,
  pull?: number,
): (at: number) => void {
  const hold = part.firstElementChild as HTMLElement;
  const way = () => part.clientHeight - hold.offsetHeight;
  const done = () =>
    parseFloat(getComputedStyle(hold).top) -
    part.getBoundingClientRect().top -
    part.clientTop;
  /** On very low screens, and when the device asks for calm, the part does not stay. */
  const stays = () => way() > 80;

  const glideTo = spring(move, pull);
  const read = (atOnce?: boolean) => {
    if (stays())
      glideTo(Math.min(1, Math.max(0, done() / way())) * chapters, atOnce);
  };
  addEventListener("scroll", () => read(), { passive: true });
  addEventListener("resize", () => read(true));
  if (stays()) read(true);
  else glideTo(0.5, true);

  return (at) => {
    if (stays())
      scrollBy({ top: (at / chapters) * way() - done(), behavior: "smooth" });
    else glideTo(at);
  };
}

// ── The guards look at what you do ──────────────────────────────────────────

/** Turns the eyes of a guard to a point on the screen. */
export function lookAt(guard: HTMLElement | SVGElement, x: number, y: number) {
  const box = guard.getBoundingClientRect();
  const dx = x - (box.left + box.width / 2);
  const dy = y - (box.top + box.height / 2);
  const far = Math.hypot(dx, dy) || 1;
  const reach = Math.min(1, far / 160);
  guard.style.setProperty(
    "--look-x",
    `${((dx / far) * reach * 2).toFixed(2)}px`,
  );
  guard.style.setProperty(
    "--look-y",
    `${((dy / far) * reach * 1.7).toFixed(2)}px`,
  );
}

/** Guards that are on the screen follow the pointer. */
export function followPointer(
  guards: Iterable<HTMLElement | SVGElement>,
): void {
  if (calm.matches) return;
  const awake = new Set<HTMLElement | SVGElement>();
  const near = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries)
      awake[isIntersecting ? "add" : "delete"](target as HTMLElement);
  });
  for (const guard of guards) near.observe(guard);

  let frame = 0;
  addEventListener(
    "pointermove",
    ({ clientX, clientY }) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        for (const guard of awake) lookAt(guard, clientX, clientY);
      });
    },
    { passive: true },
  );
}

/** Turns a picture a little towards the pointer, wherever it is on the screen. */
export function turnToPointer(picture: HTMLElement): void {
  if (calm.matches) return;
  const turn = (name: string) =>
    spring((to) => picture.style.setProperty(name, to.toFixed(4)));
  const x = turn("--turn-x");
  const y = turn("--turn-y");
  addEventListener(
    "pointermove",
    ({ clientX, clientY, pointerType }) => {
      if (pointerType !== "mouse") return;
      x(clientX / innerWidth - 0.5);
      y(clientY / innerHeight - 0.5);
    },
    { passive: true },
  );
}

// ── Scrolling ───────────────────────────────────────────────────────────────

/** Marks the link of the part that is being read. */
export function followParts(links: HTMLAnchorElement[]): void {
  const parts = new Map(
    links.flatMap((link) => {
      const part = document.getElementById(link.hash.slice(1));
      return part ? [[part, link] as const] : [];
    }),
  );
  let waiting = 0;
  const mark = () => {
    waiting = 0;
    const atEnd = innerHeight + scrollY > root.scrollHeight - 4;
    let here: HTMLElement | undefined;
    for (const part of parts.keys())
      if (atEnd || part.getBoundingClientRect().top < innerHeight * 0.32)
        here = part;
    for (const [part, link] of parts)
      if (part === here) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
  };
  addEventListener("scroll", () => (waiting ||= requestAnimationFrame(mark)), {
    passive: true,
  });
  mark();
}

/** Marks links for as long as the story between two parts of the page is told. */
export function followStory(
  links: Iterable<HTMLElement>,
  first: HTMLElement,
  after: HTMLElement,
): void {
  const mark = () => {
    const middle = innerHeight / 2;
    const told =
      first.getBoundingClientRect().top < middle &&
      after.getBoundingClientRect().top > middle;
    for (const link of links)
      if (told) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
  };
  addEventListener("scroll", mark, { passive: true });
  mark();
}

/** The top bar gets a background once the page moves, and its guard looks where you go. */
export function followScroll(): void {
  const top = document.querySelector<HTMLElement>(".top")!;
  let last = scrollY;
  let rest = 0;
  const follow = () => {
    top.classList.toggle("lifted", scrollY > 8);
    const way = Math.sign(scrollY - last);
    last = scrollY;
    if (!way || calm.matches) return;
    top.style.setProperty("--look-y", `${way * 1.7}px`);
    clearTimeout(rest);
    rest = window.setTimeout(() => top.style.removeProperty("--look-y"), 260);
  };
  addEventListener("scroll", follow, { passive: true });
  follow();
}

export function startArrivals(): void {
  if (!calm.matches) root.classList.add("moves");
  for (const part of document.querySelectorAll("[data-arrive]"))
    void seen(part);
}
