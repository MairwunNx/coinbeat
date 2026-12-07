# Where fresh versions come from

Ask the source, never your memory: versions move every week. Take the newest **stable** version. Skip anything marked alpha, beta, rc, canary, next, dev, insiders, or preview.

Compare versions as numbers, part by part: 1.10 is newer than 1.9. A list sorted as text can name an older version.

| What | Where to ask | Notes |
|---|---|---|
| Bun | `gh api repos/oven-sh/bun/releases/latest -q .tag_name` | Tags read `bun-v1.4.5`. `@types/bun` takes the same version |
| npm packages | `bun outdated`, `npm view <package> version` | `npm view <package> dist-tags` shows the channels. TypeScript's `latest` tag is the stable one |
| Biome | `npm view @biomejs/biome version` | The `biome.json` schema URL carries the version |
| GitHub Actions | `gh api repos/<owner>/<action>/releases/latest -q .tag_name` | Pin the major tag |
| Feature-Action Architecture | `git ls-remote https://github.com/MairwunNx/Feature-Action-Architecture.git HEAD` | The submodule follows the default branch |
| Docker images | `https://hub.docker.com/v2/repositories/<namespace>/<name>/tags?page_size=100&name=<prefix>` | `oven/bun` for Bun, `library/postgres` for Postgres. Keep the tag's shape (`-alpine`). The `oven/bun` tag for a new Bun can come a day after the release: wait for it rather than pin another Bun |
