# 💓 Coinbeat

<p align="center">
  <a href="https://github.com/MairwunNx/coinbeat/actions/workflows/ci.yml"><img alt="Build" src="https://img.shields.io/github/actions/workflow/status/MairwunNx/coinbeat/ci.yml?branch=master&label=build"></a>
  <a href="https://github.com/MairwunNx/coinbeat/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/MairwunNx/coinbeat"></a>
  <img alt="Bun 1.4" src="https://img.shields.io/badge/Bun-1.4-000000?logo=bun&logoColor=white">
  <img alt="TypeScript 7" src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white">
  <img alt="17 languages" src="https://img.shields.io/badge/languages-17-blue">
  <a href="https://github.com/MairwunNx/coinbeat/blob/master/LICENSE"><img alt="License" src="https://img.shields.io/github/license/MairwunNx/coinbeat"></a>
</p>

💓 **Coinbeat** sends a live widget into your Telegram chat: price, change, a chart from an hour to a year, market cap, and volume. The widget updates itself every few seconds, so you follow the market without leaving the chat.

[Русская версия](README.RU.md)

<p align="center"><img alt="Three Coinbeat widgets in English, Russian, and German tick with live prices, switch coins and periods, and show the price under a finger on the chart" src="docs/images/hero.gif" width="900"></p>

## What it does

- 💓 **Prices move by themselves.** The bot edits the widget every five seconds while the market moves. You never tap “refresh”.
- 🪙 **Up to four coins in one widget.** Tap a tab to switch between them: Bitcoin, Ethereum, Gram, Solana, or any coin that trades on Binance or OKX.
- 📈 **Charts from an hour to a year.** 1H, 24H, 7D, 30D, and 1Y, each with its low and high.
- 👆 **The price at any moment.** Drag a finger along the chart, and the widget shows the price and the time under it.
- 💱 **Your currency.** Twelve fiat currencies, from the dollar to the rupee, plus BTC, ETH, and USDT. The bot picks one from your language: rubles for Russian, hryvnias for Ukrainian, euros for German. A chart in rubles takes each day's rate, not today's.
- 🌍 **17 languages.** English, Russian, Ukrainian, Spanish, German, French, Italian, Polish, Portuguese, Turkish, Indonesian, Uzbek, Kazakh, Hindi, Chinese, Persian, and Arabic, in the bot and in the widget.
- 🌗 **Your Telegram theme.** The widget takes its colors from the chat, light or dark.

## Usage

1. Open [@CoinbeatBot](https://t.me/CoinbeatBot) and send `/new`.
2. Pick up to four coins, tap “Next”, and choose a currency.
3. Tap “Send”: the widget arrives and stays live.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/widget-dark.png">
    <img alt="A Coinbeat widget with Bitcoin in dollars: price, 24-hour change, chart, period tabs, low, high, market cap, and volume" src="docs/images/widget-light.png" width="364">
  </picture>
</p>

Quick forms skip the wizard:

| You send | You get |
|---|---|
| `/new btc` | Bitcoin in your currency |
| `/new btc eth eur` | Bitcoin and Ethereum in euros |
| `/new eth/btc` | Ethereum in bitcoin: BTC, ETH, and USDT become the currency only after a slash |
| `/new btc:rub eth:rub` | Pairs, one currency for all |

A link does the same in one tap: [Bitcoin in dollars](https://t.me/CoinbeatBot?start=new_btc_usd), [Bitcoin and Ethereum in euros](https://t.me/CoinbeatBot?start=new_btc_eth_eur), [Gram in rubles](https://t.me/CoinbeatBot?start=new_gram_rub). `/language` switches the language of the bot and of new widgets.

> [!NOTE]
> For now, Telegram shows widgets only in a private chat with a bot, and you can't forward them. Groups and inline mode come to Coinbeat once Telegram opens them.

### Your own bot

Coinbeat is one Docker image, and it fits in 256 MB of memory.

1. Create a bot with [@BotFather](https://t.me/BotFather) and copy its token.
2. Save [`compose.yaml`](compose.yaml) with the [newest version](https://github.com/MairwunNx/coinbeat/releases) and put `TELEGRAM_BOT_TOKEN=<token>` in `.env` next to it. The short version:

   ```yaml
   services:
     coinbeat:
       image: ghcr.io/mairwunnx/coinbeat:0.1.0
       restart: unless-stopped
       environment:
         TELEGRAM_BOT_TOKEN: ${TELEGRAM_BOT_TOKEN}
         TELEGRAM_ADMIN_IDS: "123456789"
       volumes:
         - coinbeat-data:/data
       mem_limit: 256m
   volumes:
     coinbeat-data:
   ```

3. Run `docker compose up -d`. The bot keeps its data in SQLite on the volume. For Postgres, uncomment the lines marked “Postgres” in `compose.yaml`.

| Variable | Default | What it does |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | required | The token BotFather gave your bot |
| `TELEGRAM_ADMIN_IDS` | none | Telegram user ids, separated by commas, that may run `/stats`, `/ban`, and `/unban` |
| `DATABASE_URL` | `sqlite:///data/coinbeat.db` | `sqlite://…`, `postgres://…`, or `mysql://…` |
| `TELEGRAM_WEBHOOK_URL` | none | An https address where Telegram posts updates. Without it, the bot asks for them by long polling |
| `TELEGRAM_WEBHOOK_SECRET` | none | Required with a webhook: Telegram sends it with every update |
| `TELEGRAM_API_URL` | `https://api.telegram.org` | Your own Bot API server |
| `TELEGRAM_TEST_SERVER` | `false` | `true` runs the bot in Telegram's test environment, where widgets also work in groups, inline mode, and forwards |
| `PORT` | `8080` | The port of `/health`, `/metrics`, and the webhook |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, or `error` |

## Data sources

| Source | Protocol | What for |
|---|---|---|
| [Binance](https://developers.binance.com/docs/binance-spot-api-docs) | WebSocket (`@miniTicker`, one connection for every coin) and REST (`/api/v3/klines`, `/api/v3/ticker/price`) | Live prices and candles for the charts, rates of EUR, TRY, BRL, IDR, and KZT |
| [OKX](https://www.okx.com/docs-v5/en/) | WebSocket (`tickers`) and REST (`/api/v5/market/candles`) | Coins that Binance doesn't list |
| [CoinGecko](https://docs.coingecko.com/reference/coins-markets) | REST (`/coins/markets`, every five minutes) | Market cap and 24-hour volume across all markets |
| [Bank of Russia](https://www.cbr.ru/development/SXML/) | REST: XML `XML_dynamic.asp` for history, the JSON mirror [cbr-xml-daily.ru](https://www.cbr-xml-daily.ru/) for today's rate | Rates of RUB, UAH, UZS, INR, CNY, and GBP. A chart takes the rate of each point's day |

USDT counts as a dollar. A price in BTC or ETH divides two prices in USDT, point by point. None of these sources needs an API key.

## Development

```sh
git clone --recurse-submodules https://github.com/MairwunNx/coinbeat
bun install
bun run check   # Biome, tsc, the file size limit
bun test
TELEGRAM_BOT_TOKEN=<token> DATABASE_URL=sqlite://data/coinbeat.db bun start
```

`bun run preview` shows the widget in a browser without Telegram. [CLAUDE.md](CLAUDE.md) explains the architecture and every script.

## Related projects

- **[Feature-Action Architecture](https://github.com/MairwunNx/Feature-Action-Architecture)** – the architecture Coinbeat's code follows.
- **[Allay AI](https://allay.chat)** – an AI helper for Minecraft servers that answers players from their real game.
- **[ctxray](https://github.com/MairwunNx/ctxray)** – an X-ray for agent harnesses: what Claude Code, Codex, or Cursor loads into the model, checked in CI.

> 🫡 Made by Pavel Erokhin (Павел Ерохин), aka mairwunnx.
