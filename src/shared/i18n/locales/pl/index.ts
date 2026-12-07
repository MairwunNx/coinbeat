import type { Catalog } from "#shared/i18n/catalog-type.ts";

export const pl: Catalog = {
  "profile.name": "Coinbeat",
  "profile.short":
    "Kursy kryptowalut i wykresy na żywo jako widżet w czacie: BTC, ETH, GRAM (TON) i inne, w wybranej przez ciebie walucie.",
  "profile.description":
    "Coinbeat wysyła do czatu widżet na żywo: cenę, jej zmianę i wykres od 1 godziny do 1 roku, odświeżany co kilka sekund.\n\nWybierz do 4 monet i walutę – dolara, euro, rubla, a nawet bitcoina – i stuknij /new.",
  "command.new": "Utwórz widżet kryptowalut na żywo",
  "command.language": "Zmień język bota i widżetów",
  "command.help": "Jak korzystać z Coinbeat",
  "command.about": "O projekcie i autorze",
  "access.banned": "Twój dostęp do Coinbeat jest ograniczony",
  "error.generic": "Coś poszło nie tak. Spróbuj ponownie za minutę",
  "count.coins": { one: "{count} moneta", few: "{count} monety", many: "{count} monet", other: "{count} monety" },
  "language.label": "🇵🇱 Polski",
  "language.choose": "Wybierz język bota i nowych widżetów. Wysłane już widżety zachowają swój.",
  "language.chosen": "Coinbeat mówi teraz po polsku. Nowe widżety przyjdą po polsku, wysłane zachowają swój język.",
  "language.adminsOnly": "Język czatu mogą zmienić tylko jego administratorzy",
  "language.resend": "🔁 Wyślij widżet ponownie",
  "start.text":
    "💓 <b>Coinbeat</b> wysyła do czatu widżet kryptowalut na żywo: cenę, zmianę, wykres od godziny do roku, kapitalizację i wolumen. Widżet sam odświeża się co kilka sekund.\n\nStuknij przycisk lub wyślij /new, wybierz do czterech monet i walutę – i widżet gotowy.",
  "start.button": "➕ Utwórz widżet",
  "help.text":
    "<b>Jak korzystać z Coinbeat</b>\n\n/new otwiera kreator: wybierz do czterech monet, potem walutę – i widżet gotowy.\n\nSzybkie formy omijają kreator:\n• <code>/new btc</code> – bitcoin w twojej walucie\n• <code>/new btc eth eur</code> – monety, potem waluta: EUR, USD, RUB i inne\n• <code>/new eth/btc</code> – moneta w BTC, ETH lub USDT: walutą czyni je tylko ukośnik\n• <code>/new btc:rub eth:rub</code> – pary, jedna waluta dla wszystkich\n\nW widżecie stuknij monetę, aby się na nią przełączyć, i okres od 1h do 1r, aby wczytać jego wykres. Przesuń palcem po wykresie, a zobaczysz cenę w dowolnej chwili.\n\n/language zmienia język bota i nowych widżetów.",
  "about.text":
    "💓 <b>Coinbeat</b> {version} to bot open source od MairwunNx (Pavel Erokhin).\n\nCeny i wykresy pochodzą z Binance i OKX, kapitalizacja i wolumen z CoinGecko, kursy walut z Binance i Banku Rosji.\n\nKod źródłowy: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "Wyślij <code>/ban user_id powód</code>, powód jest opcjonalny",
  "moderation.unbanUsage": "Wyślij <code>/unban user_id</code>",
  "moderation.banned": "Użytkownik <code>{id}</code> jest zbanowany",
  "moderation.unbanned": "Użytkownik <code>{id}</code> jest odbanowany",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 Użytkownicy: {users} · aktywni dziś {usersDay} · w tym tygodniu {usersWeek} · nowi dziś {usersNew}\n🚫 Zablokowali bota: {blocked} · zbanowani: {banned}\n🧩 Widżety: aktywne {widgets} · łącznie {widgetsTotal}\n📤 Wysyłki: dziś {sendsDay} · w tym tygodniu {sendsWeek} · łącznie {sends} · przez inline {sendsInline}\n⚠️ Błędy: dziś {errorsDay} · w tym tygodniu {errorsWeek} · łącznie {errors}\n🪙 Top monety: {coins}\n💱 Top waluty: {quotes}\n⌨️ Komendy w tym tygodniu: {commands}",
  "stats.none": "brak",
  "new.badToken": "Nie rozumiem „{token}”: moneta to litery i cyfry, na przykład <code>btc</code>.",
  "new.notCurrency": "„{token}”: widżet podaje ceny w {currencies}.",
  "new.mixedQuotes": "Widżet pokazuje wszystkie monety w jednej walucie, a podano {quotes}.",
  "new.tooMany": "Widżet mieści najwyżej cztery monety.",
  "new.noCoins": "Podaj co najmniej jedną monetę oprócz waluty.",
  "new.noData": "Ani Binance, ani OKX nie handluje {symbol}.",
  "new.notAllowed":
    "Telegram nie udostępnił jeszcze widżetów botom: na razie działają tylko na serwerze testowym Telegrama. Spróbuj ponownie, gdy Telegram je włączy.",
  "new.noRights":
    "Ta grupa nie pozwala mi wysyłać widżetów. Admin może na to zezwolić: dajcie mi prawo do wysyłania naklejek i GIF-ów.",
  "new.usage":
    "Na przykład:\n<code>/new btc</code> – bitcoin w twojej walucie\n<code>/new btc eth eur</code> – bitcoin i ether w euro\n<code>/new eth/btc</code> – ether w bitcoinach\nSamo /new otwiera kreator.",
  "wizard.coins":
    "<b>Co pokazać?</b> Stuknij do czterech monet lub wyślij ticker, na przykład <code>pepe</code>. Widżet pokaże je w kolejności wyboru.\n\n{chosen}",
  "wizard.none": "Brak wybranych monet",
  "wizard.next": "Dalej · {count}/{max}",
  "wizard.quote": "<b>W jakiej walucie?</b>\n\n{coins}",
  "wizard.back": "← Wstecz",
  "wizard.send": "✅ Wyślij",
  "wizard.empty": "Wybierz co najmniej jedną monetę",
  "wizard.expired": "Ten kreator wygasł, wyślij /new",
  "wizard.sent": "✅ {coins} w {quote}",
  "share.button": "📤 Wyślij do czatu",
  "inline.description": "Widżet na żywo w {quote}",
  "inline.create": "➕ Utwórz ten widżet w bocie",
  "widget.low": "Min",
  "widget.high": "Maks",
  "widget.marketCap": "Kapitaliz.",
  "widget.volume": "Wol. 24h",
  "widget.loading": "Liczę satoshi|Budzę górników|Łapię świece|Pytam wieloryby",
  "widget.noData": "Brak danych",
  "widget.period.h": "1h",
  "widget.period.d": "24h",
  "widget.period.w": "7d",
  "widget.period.m": "30d",
  "widget.period.y": "1r",
};
