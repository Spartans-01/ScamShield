import { describe, expect, it } from "vitest";
import { swapsLetters } from "../intelligence/endings";
import { rowSigns } from "./mail-list";

describe("rowSigns", () => {
  it("flags a bank name sent from another address", () => {
    const signs = rowSigns({
      sender: "FNB Security",
      senderDomain: "fnb-secure-verify.xyz",
      subject: "Your account has been suspended: verify now",
    });
    expect(signs).toContain("Tries to rush you");
    expect(signs.length).toBeGreaterThanOrEqual(2);
  });

  it.each([
    ["Lerato Dlamini", "makhanya.co.za", "Lunch on Friday?"],
    ["Campus Library", "campus.ac.za", "Last chance to return your books"],
    ["FNB", "fnb.co.za", "Security alert: new sign-in"],
    ["Corner Shop", "cornershop.co.za", "Thank you for your purchase"],
  ])("stays quiet for %s", (sender, senderDomain, subject) => {
    expect(rowSigns({ sender, senderDomain, subject })).toEqual([]);
  });

  it("does not judge an email without an address", () => {
    expect(
      rowSigns({ sender: "FNB", senderDomain: undefined, subject: "Urgent" }),
    ).toEqual([]);
  });
});

describe("swapsLetters", () => {
  it.each(["paypa1.com", "g00gle.com", "rnicrosoft.com"])("%s", (host) => {
    expect(swapsLetters(host)).toBe(true);
  });

  it.each(["outlook.com", "paypal.com", "learn.co.za", "parcel-release.top"])(
    "leaves %s alone",
    (host) => {
      expect(swapsLetters(host)).toBe(false);
    },
  );
});
