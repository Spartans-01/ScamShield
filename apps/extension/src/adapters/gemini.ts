import { BaseAdapter } from "./base";

export class GeminiAdapter extends BaseAdapter {
  id = "gemini";

  matches(url: string): boolean {
    try {
      const host = new URL(url).hostname;
      return host === "gemini.google.com" || host.endsWith(".gemini.google.com");
    } catch {
      return false;
    }
  }

  findInputElement(): HTMLElement | null {
    // Current Gemini (2025+) uses <rich-textarea> custom element.
    // The editable content may be inside its shadow DOM — return the host so
    // that e.target (retargeted to the shadow host on cross-boundary events)
    // passes the input.contains(target) / input === target check in base.ts.
    return (
      document.querySelector<HTMLElement>("rich-textarea") ??
      // Older Gemini used Quill or a plain contenteditable inside rich-textarea
      document.querySelector<HTMLElement>("rich-textarea [contenteditable]") ??
      document.querySelector<HTMLElement>(".ql-editor[contenteditable]") ??
      document.querySelector<HTMLElement>('[contenteditable="true"]') ??
      document.querySelector<HTMLElement>("textarea")
    );
  }

  findSendButton(): HTMLElement | null {
    return (
      document.querySelector<HTMLElement>('button[aria-label="Send message"]') ??
      document.querySelector<HTMLElement>('button[aria-label="Senden"]') ??
      document.querySelector<HTMLElement>('button[data-mat-icon-name="send"]') ??
      document.querySelector<HTMLElement>('[data-mat-icon-name="send"]')?.closest("button") ??
      document.querySelector<HTMLElement>("button.send-button") ??
      null
    );
  }

  isSendButton(el: HTMLElement): boolean {
    const label = (el.getAttribute("aria-label") ?? "").toLowerCase();
    if (label.includes("send")) return true;
    const tooltip = (el.getAttribute("mattooltip") ?? "").toLowerCase();
    if (tooltip.includes("send")) return true;
    if (el.querySelector('[data-mat-icon-name="send"]')) return true;
    return false;
  }

  extractText(input: HTMLElement): string {
    // Try shadow DOM first (rich-textarea may host content in its shadow root)
    const shadowRoot = (input as Element & { shadowRoot?: ShadowRoot | null }).shadowRoot;
    if (shadowRoot) {
      const inner = shadowRoot.querySelector<HTMLElement>("[contenteditable]");
      if (inner) return inner.innerText || inner.textContent || "";
    }
    // Try light-DOM child contenteditable (older Gemini or non-shadow variant)
    const inner = input.querySelector<HTMLElement>("[contenteditable]");
    if (inner) return inner.innerText || inner.textContent || "";
    if (input instanceof HTMLTextAreaElement) return input.value;
    return input.innerText || input.textContent || "";
  }

  setInputText(text: string): void {
    const host = this.findInputElement();
    if (!host) return;

    // Resolve the actual editable node
    const shadowRoot = (host as Element & { shadowRoot?: ShadowRoot | null }).shadowRoot;
    const input: HTMLElement =
      (shadowRoot?.querySelector<HTMLElement>("[contenteditable]")) ??
      host.querySelector<HTMLElement>("[contenteditable]") ??
      host;

    if (input instanceof HTMLTextAreaElement) {
      const nativeSetter = Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        "value",
      )?.set;
      if (nativeSetter) nativeSetter.call(input, text);
      else input.value = text;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    } else {
      input.focus();
      document.execCommand("selectAll", false, undefined);
      document.execCommand("insertText", false, text);
    }
  }
}
