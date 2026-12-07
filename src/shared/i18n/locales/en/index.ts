// The source catalog: every other language holds exactly these keys.
export const en = {
  "access.banned": "Access to Coinbeat is restricted for you",
  "error.generic": "Something went wrong. Try again in a minute",
  "count.coins": { one: "{count} coin", other: "{count} coins" },
  // The language's own name with its flag, on the /language buttons.
  "language.label": "🇬🇧 English",
  "language.choose": "Choose the language of the bot and of new widgets. Widgets you already sent keep theirs.",
  "language.chosen": "Coinbeat speaks English now. New widgets come in English, the ones you sent keep their language.",
  "language.adminsOnly": "Only the chat's admins can change its language",
  "start.text":
    "💓 <b>Coinbeat</b> sends a live crypto widget into the chat: price, change, a chart from an hour to a year, market cap, and volume. It updates itself every few seconds.\n\nTap the button or send /new, pick up to four coins and a currency, and the widget arrives.",
  "start.button": "➕ Create a widget",
  "help.text":
    "<b>How to use Coinbeat</b>\n\n/new opens a wizard: pick up to four coins, then a currency, and the widget arrives.\n\nQuick forms skip the wizard:\n• <code>/new btc eth rub</code> – coins, then the currency\n• <code>/new btc/rub</code> or <code>/new btc:rub eth:rub</code> – pairs in one currency\n\nIn the widget, tap a coin to switch to it and a period from 1H to 1Y to load its chart. Drag a finger along the chart to see the price at any moment.\n\n/language changes the language of the bot and of new widgets.",
  "about.text":
    "💓 <b>Coinbeat</b> {version} is an open-source bot by MairwunNx (Pavel Erokhin).\n\nPrices and charts come from Binance and OKX, market cap and volume from CoinGecko, exchange rates from Binance and the Bank of Russia.\n\nSource code: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "Send <code>/ban user_id reason</code>, the reason is optional",
  "moderation.unbanUsage": "Send <code>/unban user_id</code>",
  "moderation.banned": "User <code>{id}</code> is banned",
  "moderation.unbanned": "User <code>{id}</code> is unbanned",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 Users: {users} · active today {usersDay} · this week {usersWeek} · new today {usersNew}\n🚫 Blocked the bot: {blocked} · banned: {banned}\n🧩 Active widgets: {widgets}\n📤 Sends: today {sendsDay} · this week {sendsWeek} · in all {sends}\n⚠️ Errors: today {errorsDay} · this week {errorsWeek}\n🪙 Top coins: {coins}\n💱 Top currencies: {quotes}\n⌨️ Commands this week: {commands}",
  "stats.none": "none",
  "widget.low": "Low",
  "widget.high": "High",
  "widget.marketCap": "Market cap",
  "widget.volume": "Volume 24h",
  // Phrases the widget cycles through while a period loads, separated by “|”.
  "widget.loading": "Counting sats|Waking miners|Catching candles|Asking whales",
  "widget.noData": "No data",
  "widget.period.h": "1H",
  "widget.period.d": "24H",
  "widget.period.w": "7D",
  "widget.period.m": "30D",
  "widget.period.y": "1Y",
} as const;
