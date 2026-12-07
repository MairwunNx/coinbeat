---
name: update-deps
description: Updates every dependency of Coinbeat to its newest stable version – Bun, TypeScript, Biome, typed-inject, the Docker images, GitHub Actions, and the Feature-Action Architecture submodule. Use when the owner asks to update dependencies, libraries, or tools.
argument-hint: "[only these, e.g. bun biome]"
---

# Update dependencies

Bring every pinned version in Coinbeat up to the newest stable one, prove the project still works, and commit.

If the owner named only some dependencies (`$ARGUMENTS`), update just those.

## What moves together

- **Bun:** `packageManager` in `package.json`, both `FROM oven/bun:X.Y.Z-alpine` lines in `Dockerfile`, and `@types/bun` (same version as Bun). CI reads Bun from `packageManager`. Install the new Bun locally first (`bun upgrade`), then `bun install` so `bun.lock` follows.
- **TypeScript:** the `typescript` devDependency. A new major can tighten checks: fix the code, never loosen `tsconfig.json` or `tsconfig.client.json`.
- **Biome:** the `@biomejs/biome` devDependency and the `$schema` URL in `biome.json`. Run `bunx biome migrate --write` after the bump, then `bun run fix`, and commit the reformat apart from the bump.
- **Libraries:** everything `bun outdated` lists. `bunfig.toml` pins exact versions, so `bun add <package>@<version>` keeps them exact.
- **Postgres:** `postgres:18-alpine` in `.github/workflows/ci.yml`, `compose.yaml`, and CLAUDE.md. Move the major only when the database tests pass on it.
- **GitHub Actions:** the `uses:` lines in `.github/workflows/`. Keep pinning the major tag (`actions/checkout@v7`).
- **Feature-Action Architecture:** `git submodule update --remote Feature-Action-Architecture`, then commit the new submodule pointer.

## Steps

1. **Read CLAUDE.md**, then run `git status`: leave other people's uncommitted changes alone and keep them out of your commits.
2. **List every pinned version** from the places above, and look for more: `FROM` and `image:` lines, anything with a version in `.github/`.
3. **Find each newest version** where `sources.md` (next to this file) says to ask. Note old and new side by side. If nothing is behind, say so and stop: no commit, no changelog.
4. **Update in groups,** in this order: Bun, TypeScript, Biome, libraries, Docker images, Actions, the submodule. After each group run the check below, so a failure points at its cause.
5. **Majors:** read the release notes or the migration guide and fix the code. If a major breaks too much to fix well, keep the old major and say so in the report.
6. **Check:** `bun install && bun run check && bun test`. The widget must still fit: `build.test.ts` holds every language to 4096 bytes, and a new Bun can minify differently. When Bun or the Dockerfile moved, build the image and check that it answers on `/health` (`docker build -t coinbeat:check .`, run it with `-e TELEGRAM_BOT_TOKEN=1:check -e TELEGRAM_API_URL=http://127.0.0.1:9 -p 8080:8080`, then `curl localhost:8080/health`) when Docker is at hand. CI does the same.
7. **Changelog:** when an update reaches what Coinbeat ships (the image: Bun, libraries, the base image), add a line to the topmost `CHANGELOG.md` section that isn't released yet (`gh release view vX.Y.Z` fails), or open a new section with the next patch version. Updates that only touch CI or development tools need none.
8. **Commit and push** to `master`, one commit per group, one short line in the imperative mood as CLAUDE.md says: `Update Bun to 1.4.6`, `Update Biome to 2.7.0`, `Update actions/checkout to v8`.

## Running unattended

The weekly autopilot (`.github/workflows/autopilot.yml`) runs this with nobody to answer. Where a step would ask the owner, take the choice that keeps the project working as it does today and name it in the report. A failure you can't fix stays out of the commit: keep the old version and go on with the rest.

## Report

A short table: each dependency, old version, new version. Then what stayed behind and why, and how the check went.
