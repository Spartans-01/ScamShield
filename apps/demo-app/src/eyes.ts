/**
 * The watch: a wall of guards behind the first words of the site. Their eyes
 * open one after the other, and then follow whatever moves over them.
 */
import { calm } from "./motion";

/** Space for one guard, in pixels. */
const ROOM = 78;
/** How far the pointer wakes them up. */
const NEAR = 250;
const OPEN_TIME = 420;

interface Watcher {
  x: number;
  y: number;
  /** When its eyes open, and when they close for a moment next time. */
  opens: number;
  blink: number;
  lookX: number;
  lookY: number;
  glow: number;
}

export function startEyes(canvas: HTMLCanvasElement): void {
  const brush = canvas.getContext("2d")!;
  let watchers: Watcher[] = [];
  let width = 0;
  let height = 0;
  let ink = "";
  let accent = "";
  let pointer: { x: number; y: number } | null = null;
  let moved = 0;
  let born = 0;
  let frame = 0;

  const colours = () => {
    const style = getComputedStyle(document.documentElement);
    ink = style.getPropertyValue("--ink");
    accent = style.getPropertyValue("--accent-solid");
  };

  const settle = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const sharp = Math.min(devicePixelRatio, 2);
    canvas.width = width * sharp;
    canvas.height = height * sharp;
    brush.scale(sharp, sharp);
    const columns = Math.ceil(width / ROOM) + 1;
    const rows = Math.ceil(height / ROOM) + 1;
    watchers = Array.from({ length: columns * rows }, (_, i) => {
      const row = Math.floor(i / columns);
      // Every second row stands in the gaps of the row before
      const x =
        (i % columns) * ROOM +
        (row % 2 ? ROOM / 2 : 0) +
        (width % ROOM) / 2 -
        ROOM / 2;
      const y = row * ROOM + ROOM / 2;
      const far = Math.hypot(x - width / 2, y - height / 2);
      return {
        x,
        y,
        opens: far * 1.15 + Math.random() * 260,
        blink: 3000 + Math.random() * 9000,
        lookX: 0,
        lookY: 0,
        glow: 0,
      };
    });
  };

  const draw = (now: number) => {
    born ||= now;
    const age = calm.matches ? Infinity : now - born;
    // Without a pointer they follow something that wanders past them
    const wander = now / 2600;
    const at =
      pointer && now - moved < 6000
        ? pointer
        : {
            x: width * (0.5 + 0.46 * Math.sin(wander)),
            y: height * (0.46 + 0.4 * Math.sin(wander * 0.7 + 1)),
          };

    brush.clearRect(0, 0, width, height);
    for (const one of watchers) {
      const dx = at.x - one.x;
      const dy = at.y - one.y;
      const far = Math.hypot(dx, dy) || 1;
      const close = Math.max(0, 1 - far / NEAR);
      one.lookX += ((dx / far) * 5 - one.lookX) * 0.12;
      one.lookY += ((dy / far) * 4 - one.lookY) * 0.12;
      one.glow += (close - one.glow) * 0.1;

      let open = Math.min(1, Math.max(0, (age - one.opens) / OPEN_TIME));
      if (age > one.blink) {
        const shut = (age - one.blink) / 190;
        if (shut < 1) open = Math.abs(1 - shut * 2);
        else one.blink = age + 3500 + Math.random() * 9000;
      }
      if (open <= 0) continue;

      const size = 1 + one.glow * 0.5;
      const tall = Math.max(1.6, 11 * size * open);
      const wide = 4.6 * size;
      brush.fillStyle = one.glow > 0.04 ? accent : ink;
      brush.globalAlpha = 0.13 + one.glow * 0.85;
      brush.beginPath();
      for (const side of [-1, 1])
        brush.roundRect(
          one.x + one.lookX + side * 6.4 * size - wide / 2,
          one.y + one.lookY - tall / 2,
          wide,
          tall,
          wide / 2,
        );
      brush.fill();
    }
    if (!calm.matches) frame = requestAnimationFrame(draw);
  };

  const go = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  };

  colours();
  settle();
  new ResizeObserver(() => {
    settle();
    if (calm.matches) go();
  }).observe(canvas);
  new MutationObserver(() => {
    colours();
    if (calm.matches) go();
  }).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  addEventListener(
    "pointermove",
    ({ clientX, clientY }) => {
      const box = canvas.getBoundingClientRect();
      pointer = { x: clientX - box.left, y: clientY - box.top };
      moved = performance.now();
    },
    { passive: true },
  );
  // They rest as soon as nobody can see them
  new IntersectionObserver(([entry]) =>
    entry!.isIntersecting ? go() : cancelAnimationFrame(frame),
  ).observe(canvas);
}
