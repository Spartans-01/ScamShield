/** Background: how the score is made, what leaves the browser, and help. */
import { KINDS } from "../../src/samples";
import type { Group } from "./page";
import { code, h2, list, madeUp, note, p, table } from "./write";

export const UNDERSTAND: Group = {
  name: "Understand",
  pages: [
    {
      path: "/docs/score",
      name: "Weights and score",
      title: "Every detail has a weight",
      lead: "The score runs from 0 to 100. It starts with the heaviest detail and grows when a message holds several. Pick what a message contains and watch it change.",
      body: [
        `<div class="weights" id="weights"><div class="kinds" id="kinds" role="group" aria-label="Kinds of private details"></div><div class="scale" id="scale"><div class="scale-bar"><div class="scale-fill" id="scaleFill"></div><output class="scale-mark" id="scaleMark"></output></div><ol class="zones" aria-hidden="true"><li style="flex: 35">Sent</li><li style="flex: 25">Sent with a warning</li><li style="flex: 40">Stopped</li></ol><ul class="sum" id="sum"></ul></div></div>`,
        h2("How the score is made"),
        `<ol class="sums">${[
          [
            "The heaviest detail",
            "Its weight is the start. A card number brings 90.",
          ],
          [
            "More than one detail",
            "Each further detail adds 5, up to 25 in all.",
          ],
          [
            "Details that belong together",
            "A card number with an email address is worth more to a thief than each of them alone, so the pair adds 20.",
          ],
          ["Never above 100", "100 is the highest score."],
        ]
          .map(
            ([title, text]) => `<li><b>${title}</b><span>${text}</span></li>`,
          )
          .join("")}</ol>`,
        h2("Weights"),
        table(
          ["Detail", "Category", "Weight"],
          [
            ...KINDS.map((kind) => [
              kind.name,
              `\`${kind.id}\``,
              String(kind.weight),
            ]),
            ["Words of your own", "`custom_keyword`", "60"],
          ],
        ),
        h2("Pairs that add to the score"),
        table(
          ["Together", "Adds"],
          [
            ["Card number and email address", "20"],
            ["Bank account and email address", "15"],
            ["Password or key and email address", "10"],
            ["Salary or tax number and employee number", "10"],
            ["Card number and home address", "10"],
            ["Bank account and bank code", "5"],
          ],
        ),
        h2("What each score means"),
        table(
          ["Score", "`risk.level`", "In strict mode"],
          [
            ["0 to 34", "`low`", "Sent"],
            ["35 to 59", "`medium`", "Sent with a warning"],
            ["60 to 79", "`high`", "Stopped"],
            ["80 to 100", "`critical`", "Stopped"],
          ],
        ),
        p(
          "The reasons are never hidden. `risk.signals` lists every part of the score, so you can show people why a message was stopped.",
        ),
        code(
          `const { score, signals } = shield.scan(message).risk;

for (const { weight, categories } of signals) {
  console.log(weight, categories);
}`,
        ),
      ].join(""),
    },
    {
      path: "/docs/privacy",
      name: "Privacy",
      title: "What leaves the browser",
      lead: "A tool that protects private details must not collect them. The check runs on the visitor's own device, and by default nothing is sent anywhere.",
      body: [
        h2("Call by call"),
        table(
          ["Call", "What it sends"],
          [
            ["`init`, `protectForm`, `autoProtect`, `scan`", "Nothing"],
            [
              "`protectFetch`",
              "Your own request, and only when it was not stopped",
            ],
            ["`fetchConfig`", "A request for your rules, without any text"],
            [
              "`scanAsync` with a model",
              "The address to check, and never the text",
            ],
            [
              "`scanAsync` with your server",
              "Kinds, counts and scores of what was found",
            ],
          ],
        ),
        h2("What is never read"),
        list(
          "Password fields. ScamShield does not look into them at all.",
          "Files that people add to a form.",
          "Anything outside the forms you name and the text you hand over.",
        ),
        h2("Keep it that way"),
        list(
          "Show and store `leakPreview`. The details in it are masked.",
          "Do not store `detection.matches`, because `matchedText` is the real text.",
          "Count kinds such as `credit_card`, not messages.",
          "Keep `scamshield.js` on your own site, so you decide when it changes.",
        ),
        code(
          `onDetection: (result) => {
  // Safe to store
  track(result.detection.categories, result.risk.level);

  // Not safe to store: holds the real text
  // track(result.detection.matches);
}`,
        ),
        h2("This website"),
        p(
          "What you type into the [live form](/try) stays on the page. Visits are counted with Vercel Analytics, which uses no cookies. It sees which page was opened, and nothing that was typed.",
        ),
        madeUp("names, keys, card numbers and passwords"),
      ].join(""),
    },
    {
      path: "/docs/help",
      name: "Help",
      title: "When something does not work",
      lead: "The most common reasons, and how to fix each of them.",
      body: [
        h2("The form is still sent"),
        list(
          "Look at the mode. `warn-only` and `monitor` never stop a message.",
          "Look at the score. Below 60, `strict` only warns. A phone number on its own has 45.",
          "Look at the console. When no form fits the name you gave, you read `protectForm: no element found`.",
        ),
        h2("The form was added later"),
        p(
          "`protectForm` and `autoProtect` work on the forms that are there at that moment. Call `protectForm` again when your framework shows a new form. [Get started](/docs/get-started#use-it-in-your-project) has an example for React and for Vue.",
        ),
        h2("The form is sent by code"),
        p(
          "`form.submit()` tells nobody that a form is sent, so no check can run. Use `requestSubmit()`. It does the same and lets ScamShield look first.",
        ),
        code(`form.requestSubmit(); // instead of form.submit()`),
        h2("Not initialised"),
        p(
          "`getInstance`, `protectForm` and `autoProtect` need a guard. Call `ScamShield.init()` before them, once, when the page opens.",
        ),
        h2("A card number is not found"),
        p(
          "Its last digit must fit the others, as on every real card. Most numbers that people make up do not fit. [Test your protection](/docs/guides/testing) has numbers that do.",
        ),
        h2("An email address is not found"),
        p(
          "Addresses at `example.com`, `example.org`, `test.com` and similar are left out on purpose, because they belong to nobody.",
        ),
        h2("A password is not found"),
        p(
          "ScamShield does not read fields of the type `password`. In other text, a password is found when the text says so, as in `password: Blue-Tram-4471`.",
        ),
        h2("The package cannot be found"),
        list(
          'With the single file, check that the import map stands **before** the first `<script type="module">`, and that its path leads to the file.',
          "With the source code, build the SDK first and install it from the folder `packages/sdk-core`. See [Get started](/docs/get-started).",
        ),
        h2("Too much is stopped"),
        p(
          "Use `monitor` for a while and look at `detection.categories`. When a form is made for the detail it finds, such as a payment form, do not protect that form.",
        ),
        note(
          "tip",
          "Still stuck? [Open an issue](https://github.com/Spartans-01/ScamShield/issues) and describe what you expected. Please leave real private details out of it.",
          "Ask us.",
        ),
      ].join(""),
    },
  ],
};
