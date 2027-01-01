/** The forms, kinds of details and calls shown on the page. */
import type { ScanOptions } from "@scamshield/sdk-core";
import type { IconName } from "./ui";

export interface Field {
  label: string;
  value: string;
  /** Rows of the field; one row is a normal input. */
  rows?: number;
}

export interface Scene {
  id: string;
  icon: IconName;
  name: string;
  title: string;
  address: string;
  button: string;
  fields: Field[];
  /** Shown above the form, as on a page that tries to rush its visitors. */
  alarm?: string;
  page?: Pick<ScanOptions, "pageTitle" | "pageTextSnippet">;
}

export const SCENES: Scene[] = [
  {
    id: "question",
    icon: "chat",
    name: "A question",
    title: "Contact us",
    address: "/contact",
    button: "Send message",
    fields: [
      { label: "Name", value: "Anna Brown" },
      {
        label: "Message",
        value: "Hi, is the shop on Long Street open this Saturday?",
        rows: 4,
      },
    ],
  },
  {
    id: "details",
    icon: "mail",
    name: "Contact details",
    title: "Change an order",
    address: "/orders",
    button: "Send message",
    fields: [
      { label: "Name", value: "Anna Brown" },
      {
        label: "Message",
        value:
          "Please call me about order 2214. +27 82 555 0142 or anna.brown@shopwise.co.za.",
        rows: 4,
      },
    ],
  },
  {
    id: "refund",
    icon: "card",
    name: "A card number",
    title: "Ask for a refund",
    address: "/refund",
    button: "Send message",
    fields: [
      { label: "Name", value: "Anna Brown" },
      {
        label: "Message",
        value:
          "I was charged twice. Please refund my card 4539 1488 0343 6467.",
        rows: 4,
      },
    ],
  },
  {
    id: "bug",
    icon: "key",
    name: "A secret key",
    title: "Report a problem",
    address: "/support",
    button: "Send report",
    fields: [
      { label: "Page", value: "Photo upload" },
      {
        label: "What happened?",
        value:
          "Uploads fail since today. My setup:\nOPENAI=sk-proj-9dK2mQ8vR4tY7uW1xZ3bN6cF0hJ5gL8a",
        rows: 4,
      },
    ],
  },
  {
    id: "verify",
    icon: "mask",
    name: "A scam page",
    title: "Confirm your identity",
    address: "account-verify.xyz",
    button: "Unlock my account",
    alarm: "Your account will be blocked in 24 hours",
    fields: [
      { label: "Card number", value: "4539 1488 0343 6467" },
      { label: "Card PIN", value: "4071" },
    ],
    page: {
      pageTitle: "Urgent: confirm your identity",
      pageTextSnippet: "Your account will be blocked in 24 hours",
    },
  },
];

export interface Kind {
  id: string;
  icon: IconName;
  name: string;
  /** What could happen if it got out. */
  harm: string;
  serious?: boolean;
  weight: number;
  /** A value the SDK recognises, used to work out real scores. */
  sample: string;
}

export const KINDS: Kind[] = [
  {
    id: "secret",
    icon: "key",
    name: "Password or key",
    harm: "Opens the account for anyone",
    serious: true,
    weight: 95,
    sample: "sk-proj-9dK2mQ8vR4tY7uW1xZ3bN6cF0hJ5gL8a",
  },
  {
    id: "credit_card",
    icon: "card",
    name: "Card number",
    harm: "Someone could pay with it",
    serious: true,
    weight: 90,
    sample: "4539 1488 0343 6467",
  },
  {
    id: "iban",
    icon: "bank",
    name: "Bank account",
    harm: "Money could be taken",
    serious: true,
    weight: 85,
    sample: "DE89370400440532013000",
  },
  {
    id: "swift_bic",
    icon: "bank",
    name: "Bank code",
    harm: "Shows where the money is",
    serious: true,
    weight: 80,
    sample: "BIC DEUTDEFF500",
  },
  {
    id: "hr_data",
    icon: "people",
    name: "Salary or tax number",
    harm: "Private between you and work",
    serious: true,
    weight: 75,
    sample: "Salary: 54000",
  },
  {
    id: "address",
    icon: "pin",
    name: "Home address",
    harm: "Shows where someone lives",
    weight: 55,
    sample: "14 Long Street, 8001 Cape Town",
  },
  {
    id: "email",
    icon: "mail",
    name: "Email address",
    harm: "Scammers could write to it",
    weight: 50,
    sample: "anna.brown@shopwise.co.za",
  },
  {
    id: "phone",
    icon: "phone",
    name: "Phone number",
    harm: "Strangers could call it",
    weight: 45,
    sample: "+27 82 555 0142",
  },
  {
    id: "employee_id",
    icon: "badge",
    name: "Employee number",
    harm: "Points to one person",
    weight: 40,
    sample: "Employee ID: E20418",
  },
  {
    id: "customer_id",
    icon: "tag",
    name: "Customer number",
    harm: "Points to one customer",
    weight: 35,
    sample: "Customer ID: C88213",
  },
];

export const kindOf = (id: string): Kind =>
  KINDS.find((k) => k.id === id) ?? {
    id,
    icon: "flag",
    name: "Word of your own",
    harm: "On your own list",
    weight: 60,
    sample: "",
  };

export interface Call {
  name: string;
  text: string;
  code: string;
  options?: [name: string, text: string][];
}

export const CALLS: Call[] = [
  {
    name: "init",
    text: "Starts the guard. Call it once, when the page opens.",
    code: `ScamShield.init({
  mode: "strict",
  onDetection: (result) => count(result.risk.level),
});`,
    options: [
      ["mode", "strict, warn-only or monitor"],
      ["onDetection", "called each time something is found"],
      ["customPatterns", "your own words and number formats"],
      ["policies", "the rules of your company"],
      ["enableReplay", "allow masked values in reports"],
    ],
  },
  {
    name: "protectForm",
    text: "Checks a form before it is sent, ahead of every other listener.",
    code: `const stop = ScamShield.protectForm("#refund", {
  onBlocked: (result) => show(result.leakPreview),
  onWarning: (result) => hint(result.detection.categories),
});

stop(); // ends the protection`,
    options: [
      ["context", "a name for the form"],
      ["onBlocked", "the form was not sent"],
      ["onWarning", "the form was sent, with private details"],
      ["pageContext", "title and text of the page, to spot scams"],
    ],
  },
  {
    name: "autoProtect",
    text: "Protects every form that is on the page.",
    code: `ScamShield.autoProtect({
  onBlocked: (result) => show(result.leakPreview),
});`,
  },
  {
    name: "scan",
    text: "Checks any text at once, without using the network.",
    code: `const shield = ScamShield.getInstance();
const result = shield.scan(message);

if (result.shouldBlock) show(result.leakPreview);`,
    options: [
      ["isSafe", "nothing private was found"],
      ["shouldBlock", "the text should not be sent"],
      ["risk", "score from 0 to 100, level and reasons"],
      ["leakPreview", "what was found, already masked"],
      ["aiRisk", "what kind of page this looks like"],
    ],
  },
  {
    name: "scanAsync",
    text: "The same check, and it also asks your own model whether an address is a scam.",
    code: `const shield = new ScamShield({
  mlServiceUrl: "https://models.your-company.com",
});

const result = await shield.scanAsync(message, {
  context: link.href,
});`,
  },
  {
    name: "protectFetch",
    text: "Checks a request before it leaves. Returns null when it was stopped.",
    code: `const response = await shield.protectFetch("/api/notes", {
  method: "POST",
  body: JSON.stringify(note),
});

if (!response) show("This note was not sent.");`,
  },
  {
    name: "fetchConfig",
    text: "Loads the rules of your company first, then starts the guard.",
    code: `await ScamShield.fetchConfig({
  apiBaseUrl: "https://shield.your-company.com",
  authToken: token,
});`,
  },
];
