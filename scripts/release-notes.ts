// Writes a release's notes to the file in the first argument, for the Release workflow. RELEASE_VERSION names the
// version, RELEASE_NOTES holds the text typed into the workflow's field, if any.
import { releaseNotes } from "./lib/release-notes.ts";

const out = Bun.argv[2];
const version = Bun.env["RELEASE_VERSION"] ?? "";
if (!out || version === "") throw new Error("usage: RELEASE_VERSION=X.Y.Z bun scripts/release-notes.ts <file>");

const notes = releaseNotes(await Bun.file("CHANGELOG.md").text(), version, Bun.env["RELEASE_NOTES"]);
if (notes === undefined) {
  console.error(
    `::error::No notes for ${version}: fill its “## ${version}” section in CHANGELOG.md or the changelog field`,
  );
  process.exit(1);
}
await Bun.write(out, notes);
console.log(notes);
