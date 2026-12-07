import { describe, expect, test } from "bun:test";
import { LANGS } from "#shared/i18n/index.ts";
import { COMMANDS, desiredProfiles, diffProfile, LIMITS, profileOf } from "./bot-profile.ts";

describe.each(LANGS)("%s", (lang) => {
  const profile = profileOf(lang);

  test.each([
    ["name", profile.name, LIMITS.name],
    ["short description", profile.short, LIMITS.short],
    ["description", profile.description, LIMITS.description],
    ...profile.commands.map(({ command, description }) => [`/${command}`, description, LIMITS.command] as const),
  ])("%s fits Telegram's limit", (_, text, limit) => {
    expect(text.trim().length).toBeGreaterThan(0);
    expect(text.length).toBeLessThanOrEqual(limit);
  });
});

describe("desiredProfiles", () => {
  const profiles = desiredProfiles();

  test("holds the default and every language", () => {
    expect([...profiles.keys()]).toEqual(["", ...LANGS]);
    expect(profiles.get("")).toEqual(profileOf("en"));
  });

  test("leaves a language's name empty while it reads like the default", () => {
    expect(profiles.get("")?.name).toBe("Coinbeat");
    expect(profiles.get("ru")?.name).toBe("");
  });

  test("lists the menu's commands in order", () => {
    expect(profiles.get("ru")?.commands.map(({ command }) => command)).toEqual([...COMMANDS]);
  });
});

describe("diffProfile", () => {
  const profile = profileOf("en");

  test.each([
    ["nothing", profile, []],
    ["the short description", { ...profile, short: "Old" }, ["short"]],
    ["a command", { ...profile, commands: profile.commands.slice(1) }, ["commands"]],
    ["the name and the description", { ...profile, name: "", description: "" }, ["name", "description"]],
  ])("finds %s", (_, current, fields) => {
    expect(diffProfile(current, profile)).toEqual(fields as never);
  });
});
