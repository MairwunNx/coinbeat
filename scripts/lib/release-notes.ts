// The notes of a release: the text typed into the workflow's field, or else the version's “## X.Y.Z” section of
// CHANGELOG.md, then how to pull the image. Undefined when neither has any text.
export const IMAGE = "ghcr.io/mairwunnx/coinbeat";

export const changelogSection = (changelog: string, version: string): string => {
  const heading = new RegExp(`^## ${version.replaceAll(".", "\\.")}\\s*$([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, "m");
  return heading.exec(changelog)?.[1]?.trim() ?? "";
};

export const releaseNotes = (changelog: string, version: string, typed = ""): string | undefined => {
  const notes = typed.trim() || changelogSection(changelog, version);
  if (notes === "") return undefined;
  return `${notes}\n\n\`\`\`sh\ndocker pull ${IMAGE}:${version}\n\`\`\`\n`;
};
