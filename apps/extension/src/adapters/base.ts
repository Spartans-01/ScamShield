import type { AdapterContext, SiteAdapter } from "@scamshield/shared-types";

/**
 * Base adapter class with shared utilities for all site adapters.
 *
 * Interception strategy: We listen at the document level in capture phase
 * to reliably intercept before React/SPA frameworks process the event.
 */
export abstract class BaseAdapter implements SiteAdapter {
  abstract id: string;
  protected observer: MutationObserver | null = null;
  protected ctx: AdapterContext | null = null;
  protected installed = false;
  private checking = false;
  private bypassing = false;
  private boundKeyHandler: ((e: KeyboardEvent) => void) | null = null;
  private boundClickHandler: ((e: MouseEvent) => void) | null = null;

  abstract matches(url: string): boolean;
  abstract findInputElement(): HTMLElement | null;
  abstract findSendButton(): HTMLElement | null;
  abstract extractText(input: HTMLElement): string;

  /**
   * Replaces the content of the AI-tool's input field with `text`.
   *
   * The default implementation handles both <textarea>/<input> (React-style
   * native setter trick) and generic contenteditable elements (execCommand).
   * Site-specific subclasses may override this for framework quirks
   * (ProseMirror, Quill, etc.).
   */
  setInputText(text: string): void {
    const input = this.findInputElement();
    if (!input) return;

    if (input instanceof HTMLTextAreaElement || input instanceof HTMLInputElement) {
      // React tracks value via a native setter — bypass the synthetic wrapper.
      const proto =
        input instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : HTMLInputElement.prototype;
      const nativeSetter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
      if (nativeSetter) {
        nativeSetter.call(input, text);
      } else {
        (input as HTMLTextAreaElement).value = text;
      }
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    } else if (input.isContentEditable) {
      input.focus();
      // execCommand keeps undo history and notifies framework listeners.
      document.execCommand("selectAll", false, undefined);
      document.execCommand("insertText", false, text);
    }
  }

  // Override in subclasses for more precise send-button identification.
  // Default: checks if the element is or contains the pre-found send button.
  isSendButton(el: HTMLElement): boolean {
    const sendBtn = this.findSendButton();
    return sendBtn !== null && (sendBtn === el || sendBtn.contains(el) || el.contains(sendBtn));
  }

  installHooks(ctx: AdapterContext): void {
    this.ctx = ctx;
    this.installed = true;

    // Global capture-phase listeners — these fire BEFORE React's event system
    this.boundKeyHandler = (e: KeyboardEvent) => this.onKeyDown(e);
    this.boundClickHandler = (e: MouseEvent) => this.onClick(e);

    document.addEventListener("keydown", this.boundKeyHandler, { capture: true });
    document.addEventListener("click", this.boundClickHandler, { capture: true });

    // Paste tracking — signals to the AI engine that data was pasted not typed
    const input = this.findInputElement();
    if (input) {
      input.addEventListener("paste", () => ctx.onPaste?.());
    }

    console.debug(
      "[ScamShield] Hooks installed for adapter=%s input=%o sendBtn=%o",
      this.id,
      this.findInputElement(),
      this.findSendButton(),
    );
  }

  destroy(): void {
    if (this.boundKeyHandler) {
      document.removeEventListener("keydown", this.boundKeyHandler, { capture: true });
    }
    if (this.boundClickHandler) {
      document.removeEventListener("click", this.boundClickHandler, { capture: true });
    }
    this.observer?.disconnect();
    this.observer = null;
    this.installed = false;
    this.ctx = null;
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (this.bypassing || this.checking) return;
    if (e.key !== "Enter" || e.shiftKey) return;

    const input = this.findInputElement();
    if (!input) {
      console.debug("[ScamShield] Enter pressed but no input element found");
      return;
    }

    // Use composedPath() so events that cross a shadow DOM boundary are handled.
    // e.target is retargeted to the shadow host for outer-realm listeners, but
    // composedPath()[0] is the actual innermost element. We accept if either
    // the retargeted target OR any element in the composed path is inside `input`.
    const target = e.target as HTMLElement;
    const composedPath = e.composedPath?.() ?? [];
    const composedTarget = (composedPath[0] as HTMLElement | undefined) ?? target;
    const targetInInput =
      input === target ||
      input.contains(target) ||
      input === composedTarget ||
      input.contains(composedTarget) ||
      composedPath.some((el) => (el instanceof HTMLElement ? input === el || input.contains(el) : false));

    if (!targetInInput) {
      console.debug(
        "[ScamShield] Enter target not inside input. target=%o input=%o",
        target,
        input,
      );
      return;
    }

    const text = this.extractText(input);
    if (!text.trim()) {
      console.debug("[ScamShield] Enter pressed but input is empty");
      return;
    }

    console.debug("[ScamShield] Intercepted Enter — checking %d chars", text.length);

    e.preventDefault();
    e.stopImmediatePropagation();

    this.runCheck(text, () => {
      // Re-dispatch Enter key
      this.bypassing = true;
      input.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          code: "Enter",
          keyCode: 13,
          which: 13,
          bubbles: true,
          cancelable: true,
        }),
      );
      this.bypassing = false;
    });
  }

  private onClick(e: MouseEvent): void {
    if (this.bypassing || this.checking) return;

    // composedPath() gives the real target even across shadow DOM boundaries
    const path = e.composedPath?.() ?? [e.target];
    const clickedBtn = path
      .map((el) => (el instanceof HTMLElement ? el.closest("button") : null))
      .find((el): el is HTMLButtonElement => el !== null) ?? null;
    if (!clickedBtn) return;

    if (!this.isSendButton(clickedBtn)) return;

    const input = this.findInputElement();
    if (!input) {
      console.debug("[ScamShield] Send clicked but no input element found");
      return;
    }

    const text = this.extractText(input);
    if (!text.trim()) return;

    console.debug(
      "[ScamShield] Intercepted Send click — checking %d chars",
      text.length,
    );

    e.preventDefault();
    e.stopImmediatePropagation();

    this.runCheck(text, () => {
      // Re-click the send button
      this.bypassing = true;
      clickedBtn.click();
      this.bypassing = false;
    });
  }

  private async runCheck(text: string, onAllow: () => void): Promise<void> {
    if (!this.ctx || this.checking) {
      console.debug("[ScamShield] runCheck skipped: ctx=%o checking=%o", !!this.ctx, this.checking);
      return;
    }
    this.checking = true;

    try {
      console.debug("[ScamShield] Running before-send check for %d chars", text.length);
      const result = await this.ctx.onBeforeSend(text);
      console.debug("[ScamShield] Before-send result:", result);

      if (result.allowed) {
        console.debug("[ScamShield] Check allowed, proceeding with send");
        onAllow();
      } else {
        console.debug("[ScamShield] Check blocked, showing overlay");
      }
    } catch (err) {
      console.error("[ScamShield] Check failed:", err);
      // On error, allow the send to avoid blocking the user
      onAllow();
    } finally {
      this.checking = false;
    }
  }
}
