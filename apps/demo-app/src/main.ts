/** Every page except the documentation. Larger parts are only loaded where they are used. */
import { startPage, startTabs } from "./common";
import { startEyes } from "./eyes";
import {
  calm,
  countTo,
  followPointer,
  followStory,
  leaveOpening,
  seen,
  turnToPointer,
} from "./motion";

startPage();

// The numbers count up when they are reached
if (!calm.matches)
  for (const spot of document.querySelectorAll<HTMLElement>("[data-count]"))
    void seen(spot).then(() => {
      spot.textContent = "0";
      countTo(spot, Number(spot.dataset.count), 1400);
    });

const has = (id: string) => document.getElementById(id) !== null;
const reasons = document.getElementById("reasons");
if (reasons) startTabs(reasons.querySelector<HTMLElement>("[role=tablist]")!);

if (has("stage")) void import("./stage").then((part) => part.startStage());
for (const deck of document.querySelectorAll<HTMLElement>(".deck"))
  void import("./deck").then((part) => part.startDeck(deck));
const story = document.getElementById("story");
if (story) void import("./story").then((part) => part.startStory(story));
for (const join of document.querySelectorAll<HTMLElement>(".join"))
  void import("./join").then((part) => part.startJoin(join));
if (has("player")) void import("./replay").then((part) => part.startReplay());
if (has("lesson-crowd"))
  void import("./replay").then((part) => part.startLesson());

const why = document.getElementById("why");
if (why)
  followStory(
    document.querySelectorAll('.top nav a[href="/#why"]'),
    why,
    document.getElementById("ways")!,
  );

const watch = document.querySelector<HTMLCanvasElement>(".watch");
if (watch) startEyes(watch);

const picture = document.querySelector<HTMLElement>(".hero-picture");
if (picture) turnToPointer(picture);

followPointer(document.querySelectorAll<SVGElement>(".get-guard .guard-mark"));
void leaveOpening();
