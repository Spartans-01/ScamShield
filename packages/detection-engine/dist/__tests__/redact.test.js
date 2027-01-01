import { describe, it, expect } from "vitest";
import { detect } from "../detector";
import { buildRedactedText, splitMatches } from "../redact";
const clean = (text, labels) => buildRedactedText(text, detect(text).matches, labels);
describe("Cleaned text", () => {
    it("replaces a detail with its label", () => {
        expect(clean("Write to lerato@shoprite.co.za today")).toBe("Write to [email] today");
    });
    it("numbers different values and keeps the number of a repeated one", () => {
        const text = "Copy anna@corp.co.za and ben@corp.co.za, then reply to anna@corp.co.za";
        expect(clean(text)).toBe("Copy [email 1] and [email 2], then reply to [email 1]");
    });
    it("uses the labels it is given", () => {
        expect(clean("Write to lerato@shoprite.co.za", { email: "E-Mail" })).toBe("Write to [E-Mail]");
    });
    it("never cleans only a part of a longer number", () => {
        expect(clean("Paid with 4539 1488 0343 6467 today")).toBe("Paid with [card number] today");
        // A published test card is left alone as a whole
        expect(clean("Paid with 4111 1111 1111 1111 today")).toBe("Paid with 4111 1111 1111 1111 today");
    });
    it("still finds a long international phone number", () => {
        expect(clean("Call 0027825550142 now")).toBe("Call [phone number] now");
    });
    it.each([
        "sk-proj-9dK2mQ8vR4tY7uW1xZ3bN6cF0hJ5gL8a",
        "sk-ant-api03-9dK2mQ8vR4tY7uW1xZ3bN6cF0hJ5gL8a",
        `ghp_${"a1B2c3D4e5F6".repeat(3)}`,
        `AIza${"x9Y8z7W6v5".repeat(4).slice(0, 35)}`,
    ])("finds the key of a known service: %s", (key) => {
        expect(clean(`Why does ${key} fail?`)).toBe("Why does [secret] fail?");
    });
    it("does not take the name of a style for a key", () => {
        const text = "The class sk-loading-skeleton-wrapper is missing.";
        expect(clean(text)).toBe(text);
    });
    it("cleans a private key as a whole", () => {
        const body = "MIIEvQIBADANBgkqhkiG9w0BAQEF\nAASCBKcwggSjAgEAAoIBAQC7";
        const begin = "-----BEGIN PRIVATE KEY-----";
        expect(clean(`Key: ${begin}\n${body}\n-----END PRIVATE KEY-----\nThanks`)).toBe("Key: [secret]\nThanks");
        // Copied without its last line
        expect(clean(`${begin}\n${body}`)).toBe("[secret]");
    });
    it.each([
        [
            "I live at 14 Long Street, 8001 Cape Town and like it.",
            "I live at [address] and like it.",
        ],
        [
            "Send it to 14 Long Street, Gardens, Cape Town, 8001 please.",
            "Send it to [address] please.",
        ],
        [
            "Ich wohne in der Musterstraße 12, 10115 Berlin und arbeite dort.",
            "Ich wohne in der [address] und arbeite dort.",
        ],
        [
            "Adresse: unter den eichen, hauptstraße 5, 20095 hamburg",
            "Adresse: unter den eichen, [address]",
        ],
        ["Unter den Linden 77, 10117 Berlin", "[address]"],
        ["my house is 14 long street, 8001 cape", "my house is [address]"],
    ])("cleans an address and keeps the words around it: %s", (text, expected) => {
        expect(clean(text)).toBe(expected);
    });
    it("does not take a street name or an order number for an address", () => {
        const text = "Is the shop on Long Street open? Order 2214 has 3 items from 2024 Collection.";
        expect(clean(text)).toBe(text);
    });
    it("leaves a text without details as it is", () => {
        expect(clean("How do I bake bread?")).toBe("How do I bake bread?");
    });
    it("keeps every character of the original in its segments", () => {
        const text = "Refund to DE89 3704 0044 0532 0130 00, call +27 82 555 0142.";
        const segments = splitMatches(text, detect(text).matches);
        expect(segments.map((s) => s.text).join("")).toBe(text);
        expect(segments.some((s) => s.match?.category === "iban")).toBe(true);
    });
});
//# sourceMappingURL=redact.test.js.map