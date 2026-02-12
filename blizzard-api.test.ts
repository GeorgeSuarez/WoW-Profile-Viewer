import { test, expect, describe } from "bun:test";
import { realmToSlug } from "./blizzard-api";

describe("realmToSlug", () => {
  test("converts realm name to lowercase", () => {
    expect(realmToSlug("Stormrage")).toBe("stormrage");
    expect(realmToSlug("Area 52")).toBe("area-52");
  });

  test("replaces spaces with hyphens", () => {
    expect(realmToSlug("Proudmoore")).toBe("proudmoore");
    expect(realmToSlug("Area 52")).toBe("area-52");
    expect(realmToSlug("Mal'Ganis")).toBe("mal-ganis");
  });

  test("handles apostrophes in realm names", () => {
    expect(realmToSlug("Mal'Ganis")).toBe("mal-ganis");
    expect(realmToSlug("Kel'Thuzad")).toBe("kel-thuzad");
  });

  test("collapses multiple hyphens", () => {
    expect(realmToSlug("Area--52")).toBe("area-52");
  });

  test("removes leading and trailing hyphens", () => {
    expect(realmToSlug("-Stormrage-")).toBe("stormrage");
  });

  test("handles complex realm names", () => {
    expect(realmToSlug("The Forgotten Coast")).toBe("the-forgotten-coast");
    expect(realmToSlug("Mal'Ganis")).toBe("mal-ganis");
    expect(realmToSlug("Area 52")).toBe("area-52");
  });
});
