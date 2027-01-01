/** The field on the page of scan(): the answer follows while someone types. */
import { ScamShield } from "@scamshield/sdk-core";
import { answerOf } from "./answer";
import { el } from "./ui";

export function startTryScan(): void {
  const shield = new ScamShield();
  const field = el<HTMLTextAreaElement>("scanText");
  const show = () =>
    (el("scanAnswer").innerHTML = answerOf(shield.scan(field.value)));
  field.addEventListener("input", show);
  show();
}
