import { describe, expect, test } from "bun:test";
import { changelogSection, releaseNotes } from "./release-notes.ts";

const CHANGELOG = `# Changelog

## Unreleased

- 🧪 Not yet.

## 0.2.0

- 🌍 **Seventeen languages.** Pick yours with /language.

## 0.1.0

- 💓 **First release.**
`;

describe("changelogSection", () => {
  test.each([
    ["0.2.0", "- 🌍 **Seventeen languages.** Pick yours with /language."],
    ["0.1.0", "- 💓 **First release.**"],
    ["0.3.0", ""],
    // A dot is a dot, not any character.
    ["0x2x0", ""],
  ])("%s → %j", (version, section) => {
    expect(changelogSection(CHANGELOG, version)).toBe(section);
  });
});

describe("releaseNotes", () => {
  test("takes the section and adds the image", () => {
    expect(releaseNotes(CHANGELOG, "0.1.0")).toBe(
      "- 💓 **First release.**\n\n```sh\ndocker pull ghcr.io/mairwunnx/coinbeat:0.1.0\n```\n",
    );
  });

  test("prefers the typed text", () => {
    expect(releaseNotes(CHANGELOG, "0.1.0", "  Typed.  ")).toStartWith("Typed.\n\n");
  });

  test.each([
    ["no section", "0.3.0", ""],
    ["blank typed text and no section", "0.3.0", "  "],
  ])("has nothing with %s", (_, version, typed) => {
    expect(releaseNotes(CHANGELOG, version, typed)).toBeUndefined();
  });
});
