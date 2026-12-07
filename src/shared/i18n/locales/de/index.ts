import type { Catalog } from "#shared/i18n/catalog-type.ts";

export const de: Catalog = {
  "profile.name": "Coinbeat",
  "profile.short":
    "Live-Kryptokurse und Charts als Widget direkt im Chat: BTC, ETH, GRAM (TON) und mehr, in der Währung deiner Wahl.",
  "profile.description":
    "Coinbeat schickt ein Live-Widget in deinen Chat: Kurs, Veränderung und einen Chart von 1 Stunde bis 1 Jahr, alle paar Sekunden aktualisiert.\n\nWähle bis zu 4 Coins und eine Währung – Dollar, Euro, Rubel oder sogar Bitcoin – und tippe auf /new.",
  "command.new": "Live-Krypto-Widget erstellen",
  "command.language": "Sprache von Bot und Widgets ändern",
  "command.help": "So nutzt du Coinbeat",
  "command.about": "Über das Projekt und den Autor",
  "access.banned": "Dein Zugang zu Coinbeat ist gesperrt",
  "error.generic": "Etwas ist schiefgelaufen. Versuch es in einer Minute noch mal",
  "count.coins": { one: "{count} Coin", other: "{count} Coins" },
  "language.label": "🇩🇪 Deutsch",
  "language.choose": "Wähle die Sprache des Bots und neuer Widgets. Bereits gesendete Widgets behalten ihre.",
  "language.chosen":
    "Coinbeat spricht jetzt Deutsch. Neue Widgets kommen auf Deutsch, gesendete behalten ihre Sprache.",
  "language.adminsOnly": "Nur die Admins des Chats können seine Sprache ändern",
  "language.resend": "🔁 Widget erneut senden",
  "start.text":
    "💓 <b>Coinbeat</b> schickt ein Live-Krypto-Widget in den Chat: Kurs, Veränderung, einen Chart von 1 Stunde bis 1 Jahr, Marktkapitalisierung und Volumen. Es aktualisiert sich alle paar Sekunden selbst.\n\nTippe auf den Button oder sende /new, wähle bis zu vier Coins und eine Währung – und das Widget ist da.",
  "start.button": "➕ Widget erstellen",
  "help.text":
    "<b>So nutzt du Coinbeat</b>\n\n/new öffnet einen Assistenten: Wähle bis zu vier Coins, dann eine Währung – und das Widget ist da.\n\nMit Kurzformen geht es ohne Assistenten:\n• <code>/new btc</code> – Bitcoin in deiner Währung\n• <code>/new btc eth eur</code> – erst Coins, dann eine Währung: EUR, USD, RUB und weitere\n• <code>/new eth/btc</code> – ein Coin in BTC, ETH oder USDT: Nur ein Schrägstrich macht sie zur Währung\n• <code>/new btc:rub eth:rub</code> – Paare, eine Währung für alle\n\nTippe im Widget auf einen Coin, um zu ihm zu wechseln, und auf einen Zeitraum von 1h bis 1J, um seinen Chart zu laden. Fahr mit dem Finger über den Chart, dann siehst du den Kurs zu jedem Zeitpunkt.\n\n/language ändert die Sprache des Bots und neuer Widgets.",
  "about.text":
    "💓 <b>Coinbeat</b> {version} ist ein Open-Source-Bot von MairwunNx (Pavel Erokhin).\n\nKurse und Charts kommen von Binance und OKX, Marktkapitalisierung und Volumen von CoinGecko, Wechselkurse von Binance und der Bank von Russland.\n\nQuellcode: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "Sende <code>/ban user_id grund</code>, der Grund ist optional",
  "moderation.unbanUsage": "Sende <code>/unban user_id</code>",
  "moderation.banned": "Nutzer <code>{id}</code> ist gesperrt",
  "moderation.unbanned": "Nutzer <code>{id}</code> ist entsperrt",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 Nutzer: {users} · heute aktiv {usersDay} · diese Woche {usersWeek} · heute neu {usersNew}\n🚫 Bot blockiert: {blocked} · gesperrt: {banned}\n🧩 Widgets: aktiv {widgets} · insgesamt {widgetsTotal}\n📤 Sendungen: heute {sendsDay} · diese Woche {sendsWeek} · insgesamt {sends} · per Inline {sendsInline}\n⚠️ Fehler: heute {errorsDay} · diese Woche {errorsWeek} · insgesamt {errors}\n🪙 Top-Coins: {coins}\n💱 Top-Währungen: {quotes}\n⌨️ Befehle diese Woche: {commands}",
  "stats.none": "keine",
  "new.badToken": "„{token}“ verstehe ich nicht: Ein Coin besteht aus Buchstaben und Ziffern, etwa <code>btc</code>.",
  "new.notCurrency": "„{token}“: Ein Widget zeigt Kurse in {currencies}.",
  "new.mixedQuotes": "Ein Widget zeigt alle Coins in einer Währung, du hast aber {quotes} genannt.",
  "new.tooMany": "Ein Widget fasst höchstens vier Coins.",
  "new.noCoins": "Nenne außer der Währung mindestens einen Coin.",
  "new.noData": "Weder Binance noch OKX handelt {symbol}.",
  "new.notAllowed":
    "Telegram hat Widgets für Bots noch nicht freigeschaltet: Bisher laufen sie nur auf dem Testserver von Telegram. Versuch es noch mal, sobald Telegram sie einschaltet.",
  "new.noRights":
    "In dieser Gruppe darf ich keine Widgets senden. Ein Admin kann es erlauben: Gib mir das Recht, Sticker und GIFs zu senden.",
  "new.usage":
    "Zum Beispiel:\n<code>/new btc</code> – Bitcoin in deiner Währung\n<code>/new btc eth eur</code> – Bitcoin und Ether in Euro\n<code>/new eth/btc</code> – Ether in Bitcoin\nNur /new öffnet den Assistenten.",
  "wizard.coins":
    "<b>Was soll das Widget zeigen?</b> Tippe auf bis zu vier Coins oder sende einen Ticker, etwa <code>pepe</code>. Das Widget zeigt sie in der Reihenfolge, in der du sie wählst.\n\n{chosen}",
  "wizard.none": "Noch keine Coins",
  "wizard.next": "Weiter · {count}/{max}",
  "wizard.quote": "<b>In welcher Währung?</b>\n\n{coins}",
  "wizard.back": "← Zurück",
  "wizard.send": "✅ Senden",
  "wizard.empty": "Wähle mindestens einen Coin",
  "wizard.expired": "Dieser Assistent ist abgelaufen, sende /new",
  "wizard.sent": "✅ {coins} in {quote}",
  "share.button": "📤 In einen Chat senden",
  "inline.description": "Live-Widget in {quote}",
  "inline.create": "➕ Dieses Widget im Bot erstellen",
  "widget.low": "Tief",
  "widget.high": "Hoch",
  "widget.marketCap": "Marktkap.",
  "widget.volume": "Vol. 24h",
  "widget.loading": "Sats zählen|Miner wecken|Kerzen fangen|Wale fragen",
  "widget.noData": "Keine Daten",
  "widget.period.h": "1h",
  "widget.period.d": "24h",
  "widget.period.w": "7T",
  "widget.period.m": "30T",
  "widget.period.y": "1J",
};
