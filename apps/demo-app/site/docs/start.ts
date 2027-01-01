/** First pages: what ScamShield does, and the first protected form. */
import type { Group } from "./page";
import {
  cards,
  choices,
  code,
  h2,
  list,
  madeUp,
  note,
  options,
  p,
  steps,
  table,
} from "./write";

const PAGE = `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Ask for a refund</title>
    <script type="importmap">
      { "imports": { "@scamshield/sdk-core": "./scamshield.js" } }
    </script>
  </head>
  <body>
    <form id="refund">
      <label>Your message <textarea name="message"></textarea></label>
      <button>Send</button>
    </form>
    <p id="notice" role="alert"></p>

    <script type="module">
      import { ScamShield } from "@scamshield/sdk-core";

      const notice = document.querySelector("#notice");

      ScamShield.init({ mode: "strict" });

      ScamShield.protectForm("#refund", {
        onBlocked: ({ leakPreview }) => {
          const found = leakPreview.map((item) => item.maskedValue).join(", ");
          notice.textContent = "Not sent. Please remove " + found;
        },
      });
    </script>
  </body>
</html>`;

const REACT = `
import { useEffect, useRef, useState } from "react";
import { ScamShield } from "@scamshield/sdk-core";

ScamShield.init({ mode: "strict" });

export function RefundForm() {
  const form = useRef(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    // protectForm returns the function that ends the protection,
    // so React can call it when the form leaves the page
    return ScamShield.protectForm(form.current, {
      onBlocked: () => setNotice("Not sent. Please remove the private details."),
    });
  }, []);

  return (
    <form ref={form} action="/refund" method="post">
      <label>
        Your message <textarea name="message" />
      </label>
      <button>Send</button>
      <p role="alert">{notice}</p>
    </form>
  );
}`;

const VUE = `
<script setup>
import { onMounted, onUnmounted, ref } from "vue";
import { ScamShield } from "@scamshield/sdk-core";

const form = ref(null);
const notice = ref("");
let stop = () => {};

ScamShield.init({ mode: "strict" });

onMounted(() => {
  stop = ScamShield.protectForm(form.value, {
    onBlocked: () => (notice.value = "Not sent. Please remove the private details."),
  });
});
onUnmounted(() => stop());
</script>

<template>
  <form ref="form" action="/refund" method="post">
    <label>Your message <textarea name="message"></textarea></label>
    <button>Send</button>
    <p role="alert">{{ notice }}</p>
  </form>
</template>`;

export const START: Group = {
  name: "Start here",
  pages: [
    {
      path: "/docs",
      name: "Introduction",
      title: "What ScamShield does",
      lead: "ScamShield reads a message before it is sent, and stops it when it holds a card number, a password or another private detail. All of this happens in the browser.",
      body: [
        h2("Why we built it"),
        p(
          "Large attacks often start small: with one person who trusts an email, a link or an AI chat. ScamShield stands at that moment, [stops it and explains it](/attack-replay).",
        ),
        h2("Extension or SDK"),
        table(
          ["", "For whom", "What it protects"],
          [
            [
              "[Extension](/extension)",
              "Everyone who browses",
              "Your inbox, your links and your AI chats.",
            ],
            [
              "[SDK](/sdk)",
              "Developers and companies",
              "Your own website, and the systems your team works in.",
            ],
          ],
        ),
        p(
          "This documentation is about the SDK. It reads a message before it is sent, and holds it back when something private is in it. What never arrives cannot be stolen.",
        ),
        h2("How a check works"),
        `<ol class="flow">${[
          [
            "Someone presses Send",
            "ScamShield hears it before any other code on the page.",
          ],
          [
            "The text is read",
            "It looks for ten kinds of private details, and for the signs of a scam page.",
          ],
          ["A score is given", "From 0 to 100, with the reasons for it."],
          [
            "Your rules decide",
            "The message is sent, sent with a warning, or stopped.",
          ],
        ]
          .map(
            ([title, text]) => `<li><b>${title}</b><span>${text}</span></li>`,
          )
          .join("")}</ol>`,
        h2("What it finds"),
        list(
          "**Stopped:** passwords and secret keys, card numbers, bank accounts, bank codes, salaries and tax numbers.",
          "**Warned about:** home addresses, email addresses, phone numbers, employee numbers and customer numbers.",
          "**Your own words:** project names, order numbers or anything else you [add yourself](/docs/guides/own-rules).",
        ),
        p(
          "Several details in one message weigh more than one. [Weights and score](/docs/score) shows how, and lets you try it.",
        ),
        h2("What you need"),
        list(
          "A website with a form, a chat box or any other text that gets sent.",
          "Any framework, or none at all.",
          "No account, no key and no server of your own.",
        ),
        h2("Where to go next"),
        cards(
          [
            "sparkle",
            "Get started",
            "Protect your first form, step by step.",
            "/docs/get-started",
          ],
          [
            "people",
            "Protect a company system",
            "For threats that start inside.",
            "/docs/guides/company-system",
          ],
          [
            "chat",
            "Tell people what happened",
            "Write a notice that helps.",
            "/docs/guides/notices",
          ],
          ["grid", "API", "Every call, option and answer.", "/docs/api"],
        ),
      ].join(""),
    },
    {
      path: "/docs/get-started",
      name: "Get started",
      title: "Protect your first form",
      lead: "Six small steps, from an empty folder to a form that keeps card numbers out of your mailbox.",
      body: [
        steps(
          [
            "Get the SDK",
            [
              p(
                "Take the single file when you want to try it or when your site has no build step. Take the source code when your project uses npm or pnpm.",
              ),
              choices("install", [
                [
                  "One file",
                  [
                    p(
                      "Download [scamshield.js](/scamshield.js) (about 40 KB) and put it beside your page. Keep it on your own site, so nobody else can change it.",
                    ),
                    p(
                      "Then tell the browser where the name `@scamshield/sdk-core` leads. Every example in this documentation works unchanged after that.",
                    ),
                    code(
                      `<script type="importmap">
  { "imports": { "@scamshield/sdk-core": "./scamshield.js" } }
</script>`,
                      { file: "index.html", lang: "html" },
                    ),
                  ].join(""),
                ],
                [
                  "Source code",
                  [
                    p(
                      "You need [Node.js](https://nodejs.org) 18 or newer. Get the code beside your own project, then install and build the SDK.",
                    ),
                    code(
                      `git clone https://github.com/Spartans-01/ScamShield.git
cd ScamShield
npx pnpm@9.15.0 install --filter "@scamshield/sdk-core..."
npx pnpm@9.15.0 --filter "@scamshield/sdk-core..." build`,
                      { file: "Terminal", lang: "shell" },
                    ),
                    p(
                      "Now add it to your project from that folder. `pnpm add` works the same way.",
                    ),
                    code(
                      `cd ../your-project
npm install ../ScamShield/packages/sdk-core`,
                      { file: "Terminal", lang: "shell" },
                    ),
                    p(
                      "Your project needs a bundler such as Vite, Next.js or webpack, as most projects have.",
                    ),
                  ].join(""),
                ],
              ]),
            ].join(""),
          ],
          [
            "Have a form",
            [
              p(
                "Any form works. Give it an `id`, so ScamShield can find it, and leave a place for the notice.",
              ),
              code(
                `<form id="refund">
  <label>Your message <textarea name="message"></textarea></label>
  <button>Send</button>
</form>
<p id="notice" role="alert"></p>`,
                { file: "index.html", lang: "html" },
              ),
              p(
                '`role="alert"` makes screen readers say the notice as soon as it appears.',
              ),
            ].join(""),
          ],
          [
            "Start the guard",
            [
              p(
                "Call `init` once, when the page opens. The mode `strict` stops a message as soon as its score reaches 60.",
              ),
              code(
                `import { ScamShield } from "@scamshield/sdk-core";

ScamShield.init({ mode: "strict" });`,
                { file: "guard.js" },
              ),
            ].join(""),
          ],
          [
            "Protect the form",
            [
              p(
                "Name the form and say what should happen when a message is stopped. ScamShield already holds the form back, so you only have to explain why.",
              ),
              code(
                `const notice = document.querySelector("#notice");

ScamShield.protectForm("#refund", {
  onBlocked: ({ leakPreview }) => {
    const found = leakPreview.map((item) => item.maskedValue).join(", ");
    notice.textContent = "Not sent. Please remove " + found;
  },
});`,
                { file: "guard.js" },
              ),
              note(
                "tip",
                "`leakPreview` holds the details already masked, such as `453**************67`. You can show them safely.",
              ),
            ].join(""),
          ],
          [
            "Try it",
            [
              p("Open the page, type each line into the form and press Send."),
              table(
                ["Type this", "What happens"],
                [
                  ["Is the shop open on Saturday?", "It is sent."],
                  [
                    "Please call me on +27 82 555 0142",
                    "It is sent. `onWarning` is called, if you gave one.",
                  ],
                  [
                    "Refund my card 4539 1488 0343 6467",
                    "It is stopped, and your notice appears.",
                  ],
                ],
              ),
              madeUp("phone number and card number"),
            ].join(""),
          ],
          [
            "Use it in your project",
            [
              p("Here is the whole page, or the same form in your framework."),
              choices("framework", [
                [
                  "Whole page",
                  code(PAGE, { file: "index.html", lang: "html" }),
                ],
                ["React", code(REACT, { file: "RefundForm.jsx" })],
                ["Vue", code(VUE, { file: "RefundForm.vue", lang: "html" })],
              ]),
            ].join(""),
          ],
        ),
        note(
          "care",
          "Do not protect the form where people pay. A card number belongs there, and ScamShield would stop every payment.",
        ),
        h2("What you have now"),
        options(
          ["init", "once", "The guard runs in the mode you chose."],
          [
            "protectForm",
            "for each form",
            "Every text field of the form is read before it is sent.",
          ],
          ["onBlocked", "when stopped", "Your visitor knows what to take out."],
        ),
        h2("Next steps"),
        cards(
          [
            "flag",
            "Choose a mode",
            "Watch first, then start to stop messages.",
            "/docs/guides/modes",
          ],
          [
            "chat",
            "Write a better notice",
            "Name what was found and offer a way out.",
            "/docs/guides/notices",
          ],
        ),
      ].join(""),
    },
  ],
};
