# Coinbeat: notes for AI agents

Coinbeat (@CoinbeatBot) sends a live widget into a Telegram chat: price, change, a chart from an hour to a year, market cap, and volume. The widget updates itself every few seconds. README.md is the shop window, README.RU.md its Russian copy.

## Talking to the owner

- Reply in Russian and address the owner as «вы». Quotes «ёлочки», nested „лапки“, an em dash with spaces « — ».
- Code, comments, identifiers, and commit messages are in English. Every string a user sees, in the bot and in the widget, goes through the i18n catalog (English is the source, 17 languages ship). A hard-coded user-facing string is a bug.
- English prose uses curly quotes “ ” and an en dash with spaces ( – ), never an em dash. No semicolons between clauses.

## Hard rules

- **Stack:** Bun + TypeScript (strict), nothing else. Bun is pinned in `package.json` (`packageManager`) and in the Dockerfile, always the same version. No bot frameworks, no ORM: a thin typed Telegram client on `fetch` and the built-in `Bun.SQL`.
- **Architecture:** Feature-Action Architecture, strictly. Read the `faa` skill in `Feature-Action-Architecture/plugins/faa/skills/faa/` (`SKILL.md` and its `references/`) and the example in `Feature-Action-Architecture/examples/ts-bun/` (a git submodule, run `git submodule update --init` after cloning).
- **DI:** typed-inject in a functional style. Factories take dependencies as **positional** parameters and declare their tokens:

  ```ts
  export const createSendWidgetAction = (widgetDal: WidgetDal, telegram: Telegram) => async (chatId: number) => { … };
  createSendWidgetAction.inject = ["widgetDal", "telegram"] as const;
  ```

  Don't copy the `(deps: Deps) => …` shape from the FAA README: typed-inject passes arguments by position, so it fails typecheck and crashes at runtime. No service classes with state where a function will do, no global singletons.

  typed-inject's types give out past about 55 tokens in one chain (“Type instantiation is excessively deep”). `app/container.ts` builds shared and entities in one injector and starts the features in a fresh one from the values they use: a feature that needs another value from below adds a `provideValue` line there.
- **Simplest code.** No abstractions “for later”. Explicit beats magic.
- **Small files:** aim for about 120 lines, never more than 200 (i18n catalogs and fixtures excepted). `scripts/check-file-size.ts` fails CI otherwise.
- **Biome** is the only linter and formatter. No ESLint, no Prettier.
- **Performance first:** one WebSocket to the exchange for every coin, prices in memory, a shared widget edited at most every 5 seconds and only when its data changed, period answers from a cache, statistics written in batches. The container lives in 256 MB.
- **Unit tests** (`bun:test`) for logic: the widget codec, `/new` parsing, the default currency per language, formatting, i18n, series per period, the rate limiter, migrations. Skip the trivial. Use `test.each` tables wherever one behaviour meets many inputs. Tests never touch the network.
- **Logs** are structured lines on stdout, without tokens, message texts, or personal data.
- **Secrets** never get printed, logged, or committed. Name the key, never its value.

## How it fits together

One Bun package. `src/` follows FAA:

| Layer | In Coinbeat |
|---|---|
| `app/` | Entry point (`main.ts`), DI container, updates by long polling or webhook, scheduler, `/health` and `/metrics` |
| `features/` | One use case per bot command or update: `start`, `help`, `about`, `language`, `new-widget`, `widget-query`, `widget-refresh`, `moderation`, `stats` |
| `entities/` | Domain logic two or more features reuse: `user`, `chat`, `widget` (the registry and `client/`, the widget's own code), `market` (prices, candles, series, the coin catalog), `fx`, `event` |
| `shared/` | No Coinbeat domain: `config`, `db`, `telegram`, `i18n`, `log`, `codec` (`public_data`), `rate-limit`, `time`, `socket` (a WebSocket that reconnects), `providers` (Binance, OKX, CoinGecko, the Bank of Russia) |

Imports go only downward: app → features → entities → shared. Never feature → feature, never entity → entity. Imports keep the `.ts` extension. Another slice or layer comes through its `index.ts` by alias: `#shared/i18n/index.ts`, `#entities/widget/index.ts` (the `imports` map in `package.json`). Inside a slice use `./` or one `../`, never `../../`: Biome rejects it. No global barrels.

The widget's code in `src/entities/widget/client/` runs in Telegram's web view, so `tsconfig.client.json` checks it with the DOM and `tsconfig.json` leaves it out (the same goes for the preview page in `scripts/preview/`). `src/entities/widget/build.ts` bundles it once per language: Telegram takes at most 4096 bytes after zlib level 9, and `build.test.ts` holds every language to that by Bun's deflate, a few bytes stricter than zlib. Count every byte you add to the widget: run `bun run widgets` before and after. Sent widgets keep their code forever, so `public_data` only grows: a new field goes at the end of its record.

### Market data

`entities/market` finds a coin on Binance, then on OKX, and builds every period's chart from candles: closed candles live in `candles` for a warm start, charts in memory for a hundredth of their period. One WebSocket per exchange carries every live price. CoinGecko gives market cap and volume, one request for all coins every five minutes. `entities/fx` gives the price of a dollar: Binance's EURUSDT, USDTTRY, USDTBRL, USDTIDR, and USDTKZT, the Bank of Russia for the rest (today from cbr-xml-daily.ru, history from cbr.ru's `XML_dynamic`, one request per currency), past days kept in `fx_rates`. A fiat chart takes the rate of each point's day, a crypto quote divides point by point. The market reaches fx through the `Rates` type and the container, never by import.

Toncoin is Gram since July 2026: the catalog lists GRAM, `ton` leads to it, and its year starts with TONUSDT's candles.

The tests read responses recorded from the real APIs in `fixtures/` folders and never touch the network.

### Shared widgets

Every widget is shared. `features/new-widget` hashes the coins in their order, the quote, the language, and the build into `config_hash`: the first send creates the widget with `sendWidget`, every later one sends it again with `sendSharedWidget`. A new build makes new widgets, the old ones keep their code. `features/widget-refresh` runs a round every 5 seconds (`app/repeat.ts`): each widget sent within 30 days gets `editSharedWidgetData` with `cache_time` 5 when its data changed, at least 4 seconds after its last edit, four edits at a time through the shared rate limiter, so a user's call never waits behind a whole round. `features/widget-query` answers a period tab from the market's cache within 10 seconds, an empty answer when it has nothing.

### Inline mode and groups

Telegram opens these on its test server first: in production a widget lives only in the private chat with the bot. `@CoinbeatBot btc eth rub` reads its words the way `/new` does. An inline result can only name a shared widget that exists, because the bot never sees the messages users send through it: `prepareWidget` makes a missing one in the asking user's private chat, silently, and deletes the message at once (a shared widget outlives its messages), once the user stops typing for 0.7 seconds. A `chosen_inline_result` writes the send to `widget_inline_messages` and keeps the widget in the refresh rounds. Telegram reports a chosen result only with inline feedback on and gives its `inline_message_id` only to a message with a keyboard, so every widget carries the “Send to a chat” button whenever `getMe` says inline mode is on. In a group the bot needs the right to send other messages (stickers and GIFs), and the Telegram client holds every group to 20 messages a minute.

## Development

```sh
bun install
bun run check   # biome check, tsc, file size limit
bun test        # unit tests
bun run fix     # biome check --write
bun start       # run the bot
bun run widgets # write dist/widgets/<lang>.html and print each one's size
bun run preview # write dist/preview.html: the widget in seven made-up chats, #test taps and scrubs by itself
bun run market  # live prices of the catalog in USD, RUB, and BTC from the real exchanges, a manual check
bun run send-widget <chat id> <language> <quote> <coin…>  # send a widget the way /new will, a manual check
bun run bot-profile --dry-run  # list where the bot's name, descriptions, and commands differ from the catalogs, drop --dry-run to publish them, add --avatar to upload docs/images/avatar.jpg, --inline to turn on inline mode with every chosen result reported
bun run hero        # record docs/images/hero.gif: three live widgets tick, switch tabs, and follow a finger
bun run screenshots # write docs/images/widget-light.png and widget-dark.png
bun run social      # write docs/social/coinbeat.png, the repository's social preview
```

### Pictures and READMEs

README.md and README.RU.md change together, in the same commit. The pictures in `docs/` come from the real widget: `scripts/lib/scene.ts` puts its builds into chat bubbles on one page (`scripts/preview/scene.ts` runs in the browser), `scripts/lib/live-market.ts` feeds them live prices and charts through the bot's own market, and `scripts/lib/chrome.ts` drives headless Chrome over the DevTools Protocol. They need Chrome (`CHROME` points elsewhere), ffmpeg for the GIF, and the network. CoinGecko's free tier takes about 30 requests a minute and answers 429 after a few runs in a row: wait a minute. Record the pictures again when the widget changes visibly. `hero` fails over 3 MB and `social` over 1 MB. The owner uploads `docs/social/coinbeat.png` by hand in Settings → General → Social preview: GitHub has no API for it.

A local run needs `TELEGRAM_BOT_TOKEN` and a writable database: `DATABASE_URL=sqlite://data/coinbeat.db bun start` (`data/` is in `.gitignore`). `src/shared/config` lists every variable and checks them on start. `TELEGRAM_TEST_SERVER=true` with the test bot's token runs the bot in Telegram's test environment, where widgets also work in groups, inline mode, and forwards. Give it a database of its own (`sqlite://data/coinbeat-test.db`): widget ids of one environment mean nothing in the other.

The database tests run on SQLite in memory. To run them on Postgres too, start one in Docker and point `TEST_POSTGRES_URL` at it:

```sh
docker run -d --rm --name coinbeat-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:18-alpine
TEST_POSTGRES_URL=postgres://postgres:postgres@localhost:5432/postgres bun test
```

`TASK.md` and `spikes/` are local development notes: they're in `.gitignore` and never get committed.

## Commits and releases

- One short line in English in the imperative mood, no body, no trailers: `Add widget codec`, `Wire Binance stream`. One logical change per commit, and each commit builds and passes `bun run check` and `bun test`.
- `CHANGELOG.md` holds a section per version, each point with an emoji and a bold first phrase about what the user gets. The release workflow takes the notes from it.
- CI (`.github/workflows/ci.yml`) runs Biome, tsc, the file size limit, and the tests on SQLite and Postgres, then builds the image and checks that it answers on `/health`.
- The owner starts `release.yml` by hand with a version. It takes the notes from that version's section (`scripts/release-notes.ts`), pushes `ghcr.io/mairwunnx/coinbeat:X.Y.Z` (never `latest`), tags `vX.Y.Z`, publishes the GitHub release, and has `ship.yml` in `MairwunNx/infrastructure` pin the new image in `stacks/coinbeat`.
- `stacks/coinbeat` runs two bots from the same image: `coinbeat` (@CoinbeatBot in production) and `coinbeat-test` (the test bot on Telegram's test server), each with its SQLite in `/srv/coinbeat/prod` or `/srv/coinbeat/test`, backed up to R2 every night by the Komodo procedure `coinbeat-backup`. Prometheus scrapes each bot's `/metrics` through the labels there, and Grafana's `Coinbeat` dashboard (`platform/monitoring/grafana/dashboards/Coinbeat/` in `infrastructure`) shows them: a new metric in `app/metrics.ts` gets a panel there. The Coinbeat group on ops.mairwunnx.com lights a dot for each bot. A bot whose environment Telegram hasn't opened widgets to answers `/new` with `new.notAllowed`.
- Every Monday at 03:00 UTC `autopilot.yml` runs the `update-deps` skill (`.claude/skills/update-deps`) and never releases.
- The image runs `src/` as it is on `oven/bun:<Bun>-alpine`: no build step, the widgets build on start. `compose.yaml` is the example for your own bot.
- Secrets come from the owner's `infrastructure/secrets.toml` (section `[coinbeat]`: `COINBEAT_TELEGRAM_BOT_TOKEN` for production, `COINBEAT_TEST_TELEGRAM_BOT_TOKEN` for the test environment). Before `gh secret set`, the first image in ghcr, a deploy, or a change in `infrastructure`, ask the owner.
