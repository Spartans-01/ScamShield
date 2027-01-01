/**
 * One message, from Send to the answer. The form stays where it is on the
 * left, and the words that explain it pass by on the right.
 */
import { guard, icon, type IconName } from "../src/ui";

/** A private detail, and the plain words that take its place. */
const secret = (text: string, name: IconName, words: string, kind = "") =>
  `<span class="secret${kind}"><span>${text}</span><em>${icon(name, 15)}${words}</em></span>`;

const scene = `
<div class="scene" id="scene" data-step="0" aria-hidden="true">
  <div class="scene-top">${icon("chat", 16)}New message<span class="scene-state" id="sceneState"></span></div>
  <p class="scene-text">Our customer Anna Brown, ${secret("anna.brown@shopwise.test", "mail", "email address")}, paid twice with card ${secret("4539 1488 0343 6467", "card", "card number", " secret--serious")}. Please write a short and friendly reply.</p>
  <div class="scene-foot">
    <div class="scene-sum">
      <span>Card number <b>90</b></span>
      <span>Two details <b>+5</b></span>
      <span>Card with email <b>+20</b></span>
    </div>
    <div class="scene-guard">
      <svg viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" pathLength="100" />
        <circle cx="60" cy="60" r="54" pathLength="100" />
      </svg>
      ${guard(44)}
      <output id="sceneScore">0</output>
    </div>
    <span class="scene-send">Send</span>
  </div>
  <p class="scene-reply">${icon("sparkle", 20)}<span>Hi Anna, we are sorry that you paid twice. Your refund is on its way, and you do not need to do anything else.</span></p>
</div>`;

const STEPS: [title: string, text: string][] = [
  ["You press Send", "ScamShield holds the message for a moment."],
  ["It is read on your device", "In less than a blink, and without a server."],
  [
    "Private details light up",
    "Ten kinds, from card numbers to home addresses.",
  ],
  ["The risk is weighed", "From 0 to 100, and every point has a reason."],
  [
    "One click cleans it",
    "Private parts become plain words. The question still makes sense.",
  ],
  [
    "Only the safe part leaves",
    "The answer is just as good, and your details stayed home.",
  ],
];

export const story = `
<section class="story" id="story" style="--steps: ${STEPS.length}">
  <div class="story-hold">
    <div class="story-form" data-arrive>${scene}</div>
    <div class="story-words">
      <div class="story-way">
        <header class="story-step">
          <h1 data-arrive="" data-words>One second, <em>from start to finish.</em></h1>
          <p>Scroll, and follow one message from Send to the answer.</p>
        </header>
        <ol>${STEPS.map(([title, text]) => `<li class="story-step"><h2>${title}</h2><p>${text}</p></li>`).join("")}</ol>
      </div>
    </div>
  </div>
</section>`;
