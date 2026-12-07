import type { Catalog } from "#shared/i18n/catalog-type.ts";

export const it: Catalog = {
  "profile.name": "Coinbeat",
  "profile.short":
    "Quotazioni cripto e grafici live, come widget nella tua chat: BTC, ETH, GRAM (TON) e altre, nella valuta che scegli.",
  "profile.description":
    "Coinbeat invia nella chat un widget dal vivo: il prezzo, la sua variazione e un grafico da 1 ora a 1 anno, aggiornato ogni pochi secondi.\n\nScegli fino a 4 monete e una valuta (dollaro, euro, rublo o persino bitcoin) e tocca /new.",
  "command.new": "Crea un widget cripto dal vivo",
  "command.language": "Cambia la lingua del bot e dei widget",
  "command.help": "Come usare Coinbeat",
  "command.about": "Il progetto e il suo autore",
  "access.banned": "Il tuo accesso a Coinbeat è limitato",
  "error.generic": "Qualcosa è andato storto. Riprova tra un minuto",
  "count.coins": { one: "{count} moneta", many: "{count} monete", other: "{count} monete" },
  "language.label": "🇮🇹 Italiano",
  "language.choose": "Scegli la lingua del bot e dei nuovi widget. I widget già inviati mantengono la loro.",
  "language.chosen":
    "Ora Coinbeat parla italiano. I nuovi widget arrivano in italiano, quelli già inviati mantengono la loro lingua.",
  "language.adminsOnly": "Solo gli amministratori della chat possono cambiarne la lingua",
  "language.resend": "🔁 Invia di nuovo il widget",
  "start.text":
    "💓 <b>Coinbeat</b> invia nella chat un widget cripto dal vivo: prezzo, variazione, un grafico da un'ora a un anno, capitalizzazione e volume. Si aggiorna da solo ogni pochi secondi.\n\nTocca il pulsante o invia /new, scegli fino a quattro monete e una valuta, e il widget arriva.",
  "start.button": "➕ Crea un widget",
  "help.text":
    "<b>Come usare Coinbeat</b>\n\n/new apre una procedura guidata: scegli fino a quattro monete, poi una valuta, e il widget arriva.\n\nLe forme rapide saltano la procedura:\n• <code>/new btc</code> – bitcoin nella tua valuta\n• <code>/new btc eth eur</code> – monete, poi una valuta: USD, EUR, RUB e altre\n• <code>/new eth/btc</code> – una moneta in BTC, ETH o USDT: solo la barra le rende valuta\n• <code>/new btc:rub eth:rub</code> – coppie, una valuta per tutte\n\nNel widget tocca una moneta per passare a quella e un periodo da 1H a 1A per caricarne il grafico. Scorri il dito sul grafico per vedere il prezzo in ogni momento.\n\n/language cambia la lingua del bot e dei nuovi widget.",
  "about.text":
    "💓 <b>Coinbeat</b> {version} è un bot open source di MairwunNx (Pavel Erokhin).\n\nPrezzi e grafici arrivano da Binance e OKX, capitalizzazione e volume da CoinGecko, i tassi di cambio da Binance e dalla Banca di Russia.\n\nCodice sorgente: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "Invia <code>/ban id_utente motivo</code>, il motivo è facoltativo",
  "moderation.unbanUsage": "Invia <code>/unban id_utente</code>",
  "moderation.banned": "Utente <code>{id}</code> bannato",
  "moderation.unbanned": "Utente <code>{id}</code> sbannato",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 Utenti: {users} · attivi oggi {usersDay} · questa settimana {usersWeek} · nuovi oggi {usersNew}\n🚫 Hanno bloccato il bot: {blocked} · bannati: {banned}\n🧩 Widget: in aggiornamento {widgets} · in tutto {widgetsTotal}\n📤 Invii: oggi {sendsDay} · questa settimana {sendsWeek} · in tutto {sends} · via inline {sendsInline}\n⚠️ Errori: oggi {errorsDay} · questa settimana {errorsWeek} · in tutto {errors}\n🪙 Monete top: {coins}\n💱 Valute top: {quotes}\n⌨️ Comandi questa settimana: {commands}",
  "stats.none": "nessuno",
  "new.badToken": "Non capisco «{token}»: una moneta è fatta di lettere e cifre, come <code>btc</code>.",
  "new.notCurrency": "«{token}»: un widget quota in {currencies}.",
  "new.mixedQuotes": "Un widget mostra tutte le monete in una sola valuta, e tu ne hai indicate {quotes}.",
  "new.tooMany": "Un widget contiene al massimo quattro monete.",
  "new.noCoins": "Indica almeno una moneta oltre alla valuta.",
  "new.noData": "Né Binance né OKX negoziano {symbol}.",
  "new.notAllowed":
    "Telegram non ha ancora aperto i widget ai bot: per ora funzionano solo sul server di test di Telegram. Riprova quando Telegram li attiverà.",
  "new.noRights":
    "Questo gruppo non mi lascia inviare widget. Un admin può permetterlo: dammi il permesso di inviare sticker e GIF.",
  "new.usage":
    "Per esempio:\n<code>/new btc</code> – bitcoin nella tua valuta\n<code>/new btc eth eur</code> – bitcoin ed ether in euro\n<code>/new eth/btc</code> – ether in bitcoin\n/new da solo apre la procedura guidata.",
  "wizard.coins":
    "<b>Cosa mostrare?</b> Tocca fino a quattro monete o invia un ticker, come <code>pepe</code>. Il widget le mostra nell'ordine in cui le scegli.\n\n{chosen}",
  "wizard.none": "Ancora nessuna moneta",
  "wizard.next": "Avanti · {count}/{max}",
  "wizard.quote": "<b>In quale valuta?</b>\n\n{coins}",
  "wizard.back": "← Indietro",
  "wizard.send": "✅ Invia",
  "wizard.empty": "Scegli almeno una moneta",
  "wizard.expired": "Questa procedura è scaduta, invia /new",
  "wizard.sent": "✅ {coins} in {quote}",
  "share.button": "📤 Invia in una chat",
  "inline.description": "Widget dal vivo in {quote}",
  "inline.create": "➕ Crea questo widget nel bot",
  "widget.low": "Min",
  "widget.high": "Max",
  "widget.marketCap": "Cap. merc.",
  "widget.volume": "Vol. 24h",
  "widget.loading": "Conto i sats|Sveglio i miner|Prendo candele|Chiamo balene",
  "widget.noData": "Nessun dato",
  "widget.period.h": "1H",
  "widget.period.d": "24H",
  "widget.period.w": "7G",
  "widget.period.m": "30G",
  "widget.period.y": "1A",
};
