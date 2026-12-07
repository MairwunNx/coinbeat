# Changelog

The “Release” workflow takes the notes for a version from its section here.

## 0.1.0

The first release: [@CoinbeatBot](https://t.me/CoinbeatBot) sends a live crypto widget into your Telegram chat.

- 💓 **Prices move by themselves.** The bot edits the widget every five seconds while the market moves, so you never tap “refresh”.
- 🪙 **Up to four coins in one widget.** Tabs switch between Bitcoin, Ethereum, Gram, Solana, or any coin that trades on Binance or OKX. Each shows its price, change, low and high, market cap, and 24-hour volume.
- 📈 **Charts from an hour to a year.** 1H, 24H, 7D, 30D, and 1Y load in a blink, and a finger on the chart shows the price and the time under it.
- 💱 **Your currency.** Twelve fiat currencies plus BTC, ETH, and USDT. The bot picks one from your language, and a chart in rubles or rupees takes each day's own rate.
- 🧙 **A widget in a few taps.** `/new` walks you through coins and currency. `/new btc eth eur`, `/new eth/btc`, and links like `t.me/CoinbeatBot?start=new_btc_usd` skip the steps.
- 🌍 **17 languages.** The bot and the widget speak your language. `/language` switches it and offers to send your last widget again in the new one.
- 🌗 **Your Telegram theme.** The widget takes its colors from the chat, light or dark, and reads right to left in Persian and Arabic.
- 🐳 **Your own bot in one container.** `ghcr.io/mairwunnx/coinbeat:0.1.0` runs in 256 MB with SQLite on a volume or with Postgres. [`compose.yaml`](https://github.com/MairwunNx/coinbeat/blob/v0.1.0/compose.yaml) is the example.
