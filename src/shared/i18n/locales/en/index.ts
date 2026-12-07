// The source catalog: every other language holds exactly these keys.
export const en = {
  // The bot's profile in Telegram, published by scripts/bot-profile.ts: a name of at most 64 characters, a short
  // description of 120, a description of 512, and a command's description of 256.
  "profile.name": "Coinbeat",
  "profile.short":
    "Live crypto rates and charts as a widget right in your chat: BTC, ETH, GRAM (TON), and more, in the currency you pick.",
  "profile.description":
    "Coinbeat sends a live widget into your chat: the price, its change, and a chart from 1 hour to 1 year, refreshed every few seconds.\n\nPick up to 4 coins and a currency – dollars, euros, rubles, or even bitcoin – and tap /new.",
  "command.new": "Create a live crypto widget",
  "command.language": "Change the language of the bot and widgets",
  "command.help": "How to use Coinbeat",
  "command.about": "About Coinbeat and its author",
  "access.banned": "Access to Coinbeat is restricted for you",
  "error.generic": "Something went wrong. Try again in a minute",
  "count.coins": { one: "{count} coin", other: "{count} coins" },
  // The language's own name with its flag, on the /language buttons.
  "language.label": "🇬🇧 English",
  "language.choose": "Choose the language of the bot and of new widgets. Widgets you already sent keep theirs.",
  "language.chosen": "Coinbeat speaks English now. New widgets come in English, the ones you sent keep their language.",
  "language.adminsOnly": "Only the chat's admins can change its language",
  "language.resend": "🔁 Send the widget again",
  "start.text":
    "💓 <b>Coinbeat</b> sends a live crypto widget into the chat: price, change, a chart from an hour to a year, market cap, and volume. It updates itself every few seconds.\n\nTap the button or send /new, pick up to four coins and a currency, and the widget arrives.",
  "start.button": "➕ Create a widget",
  "help.text":
    "<b>How to use Coinbeat</b>\n\n/new opens a wizard: pick up to four coins, then a currency, and the widget arrives.\n\nQuick forms skip the wizard:\n• <code>/new btc</code> – Bitcoin in your currency\n• <code>/new btc eth eur</code> – coins, then a currency: USD, EUR, RUB, and others\n• <code>/new eth/btc</code> – a coin in BTC, ETH, or USDT: only a slash makes them the currency\n• <code>/new btc:rub eth:rub</code> – pairs, one currency for all\n\nIn the widget, tap a coin to switch to it and a period from 1H to 1Y to load its chart. Drag a finger along the chart to see the price at any moment.\n\n/language changes the language of the bot and of new widgets.",
  "about.text":
    "💓 <b>Coinbeat</b> {version} is an open-source bot by MairwunNx (Pavel Erokhin).\n\nPrices and charts come from Binance and OKX, market cap and volume from CoinGecko, exchange rates from Binance and the Bank of Russia.\n\nSource code: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "Send <code>/ban user_id reason</code>, the reason is optional",
  "moderation.unbanUsage": "Send <code>/unban user_id</code>",
  "moderation.banned": "User <code>{id}</code> is banned",
  "moderation.unbanned": "User <code>{id}</code> is unbanned",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 Users: {users} · active today {usersDay} · this week {usersWeek} · new today {usersNew}\n🚫 Blocked the bot: {blocked} · banned: {banned}\n🧩 Widgets: updating {widgets} · in all {widgetsTotal}\n📤 Sends: today {sendsDay} · this week {sendsWeek} · in all {sends} · via inline {sendsInline}\n⚠️ Errors: today {errorsDay} · this week {errorsWeek} · in all {errors}\n🪙 Top coins: {coins}\n💱 Top currencies: {quotes}\n⌨️ Commands this week: {commands}",
  "stats.none": "none",
  "new.badToken": "I don't understand “{token}”: a coin is letters and digits, like <code>btc</code>.",
  "new.notCurrency": "“{token}”: a widget quotes in {currencies}.",
  "new.mixedQuotes": "A widget shows every coin in one currency, and you named {quotes}.",
  "new.tooMany": "A widget holds at most four coins.",
  "new.noCoins": "Name at least one coin besides the currency.",
  "new.noData": "Neither Binance nor OKX trades {symbol}.",
  "new.notAllowed":
    "Telegram hasn't opened widgets to bots yet: for now they work only on Telegram's test server. Try again once Telegram turns them on.",
  "new.noRights":
    "This group doesn't let me send widgets. An admin can allow it: give me the right to send stickers and GIFs.",
  "new.usage":
    "For example:\n<code>/new btc</code> – Bitcoin in your currency\n<code>/new btc eth eur</code> – Bitcoin and Ether in euros\n<code>/new eth/btc</code> – Ether in bitcoins\n/new alone opens the wizard.",
  "wizard.coins":
    "<b>What to show?</b> Tap up to four coins or send a ticker, like <code>pepe</code>. The widget shows them in the order you pick.\n\n{chosen}",
  "wizard.none": "No coins yet",
  "wizard.next": "Next · {count}/{max}",
  "wizard.quote": "<b>In which currency?</b>\n\n{coins}",
  "wizard.back": "← Back",
  "wizard.send": "✅ Send",
  "wizard.empty": "Pick at least one coin",
  "wizard.expired": "This wizard has expired, send /new",
  "wizard.sent": "✅ {coins} in {quote}",
  "share.button": "📤 Send to a chat",
  "inline.description": "A live widget in {quote}",
  "inline.create": "➕ Create this widget in the bot",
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
