import type { Catalog } from "#shared/i18n/catalog-type.ts";

export const uk: Catalog = {
  "profile.name": "Coinbeat",
  "profile.short":
    "Живі курси криптовалют і графіки просто в чаті: BTC, ETH, GRAM (TON) та інші — у валюті, яку ви оберете.",
  "profile.description":
    "Coinbeat надсилає в чат живий віджет: ціна, зміна та графік від години до року, які оновлюються кожні кілька секунд.\n\nОберіть до 4 монет і валюту — долар, євро, гривню чи навіть біткоїн — і натисніть /new.",
  "command.new": "Створити живий криптовіджет",
  "command.language": "Змінити мову бота й віджетів",
  "command.help": "Як користуватися Coinbeat",
  "command.about": "Про проєкт і автора",
  "access.banned": "Доступ до Coinbeat для вас обмежено",
  "error.generic": "Щось пішло не так. Спробуйте ще раз за хвилину",
  "count.coins": {
    one: "{count} монета",
    few: "{count} монети",
    many: "{count} монет",
    other: "{count} монети",
  },
  "language.label": "🇺🇦 Українська",
  "language.choose": "Оберіть мову бота й нових віджетів. Уже надіслані віджети збережуть свою.",
  "language.chosen":
    "Тепер Coinbeat говорить українською. Нові віджети прийдуть українською, надіслані збережуть свою мову.",
  "language.adminsOnly": "Мову чату змінюють лише його адміністратори",
  "language.resend": "🔁 Надіслати віджет знову",
  "start.text":
    "💓 <b>Coinbeat</b> надсилає в чат живий віджет криптовалют: ціна, зміна, графік від години до року, капіталізація та обсяг. Віджет сам оновлюється кожні кілька секунд.\n\nНатисніть кнопку або надішліть /new, оберіть до чотирьох монет і валюту — і віджет прийде.",
  "start.button": "➕ Створити віджет",
  "help.text":
    "<b>Як користуватися Coinbeat</b>\n\n/new відкриває майстер: оберіть до чотирьох монет, потім валюту — і віджет прийде.\n\nШвидкі форми обходяться без майстра:\n• <code>/new btc</code> — біткоїн у вашій валюті\n• <code>/new btc eth eur</code> — монети, потім валюта: USD, EUR, RUB та інші\n• <code>/new eth/btc</code> — монета в BTC, ETH або USDT: валютою їх робить лише скісна риска\n• <code>/new btc:rub eth:rub</code> — пари, одна валюта на всі\n\nУ віджеті натисніть на монету, щоб перемкнутися на неї, і на період від 1г до 1р, щоб завантажити його графік. Проведіть пальцем по графіку — побачите ціну в будь-який момент.\n\n/language змінює мову бота й нових віджетів.",
  "about.text":
    "💓 <b>Coinbeat</b> {version} — бот із відкритим кодом від MairwunNx (Pavel Erokhin).\n\nЦіни та графіки надходять із Binance і OKX, капіталізація та обсяг — із CoinGecko, курси валют — із Binance і Банку Росії.\n\nВихідний код: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "Надішліть <code>/ban id_користувача причина</code>, причина необов’язкова",
  "moderation.unbanUsage": "Надішліть <code>/unban id_користувача</code>",
  "moderation.banned": "Користувача <code>{id}</code> заблоковано",
  "moderation.unbanned": "Користувача <code>{id}</code> розблоковано",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 Користувачі: {users} · сьогодні активні {usersDay} · за тиждень {usersWeek} · нових сьогодні {usersNew}\n🚫 Заблокували бота: {blocked} · забанені: {banned}\n🧩 Віджети: оновлюються {widgets} · усього {widgetsTotal}\n📤 Надсилання: сьогодні {sendsDay} · за тиждень {sendsWeek} · усього {sends} · через inline {sendsInline}\n⚠️ Помилки: сьогодні {errorsDay} · за тиждень {errorsWeek} · усього {errors}\n🪙 Топ монет: {coins}\n💱 Топ валют: {quotes}\n⌨️ Команди за тиждень: {commands}",
  "stats.none": "немає",
  "new.badToken": "Не розумію «{token}»: монета — це латинські літери й цифри, наприклад <code>btc</code>.",
  "new.notCurrency": "«{token}»: віджет показує ціни в {currencies}.",
  "new.mixedQuotes": "Віджет показує всі монети в одній валюті, а ви вказали {quotes}.",
  "new.tooMany": "У віджеті вміщується не більше чотирьох монет.",
  "new.noCoins": "Вкажіть хоча б одну монету, крім валюти.",
  "new.noData": "{symbol} не торгується ні на Binance, ні на OKX.",
  "new.notAllowed":
    "Telegram ще не відкрив віджети для ботів: поки вони працюють лише на тестовому сервері Telegram. Спробуйте знову, коли Telegram їх увімкне.",
  "new.noRights":
    "У цій групі мені не можна надсилати віджети. Адмін може це дозволити: дайте мені право надсилати стікери й GIF.",
  "new.usage":
    "Наприклад:\n<code>/new btc</code> — біткоїн у вашій валюті\n<code>/new btc eth eur</code> — біткоїн та ефір у євро\n<code>/new eth/btc</code> — ефір у біткоїнах\nПросто /new відкриває майстер.",
  "wizard.coins":
    "<b>Що показувати?</b> Оберіть до чотирьох монет або надішліть тікер, наприклад <code>pepe</code>. Віджет покаже їх у тому порядку, в якому ви обрали.\n\n{chosen}",
  "wizard.none": "Монети не обрано",
  "wizard.next": "Далі · {count}/{max}",
  "wizard.quote": "<b>У якій валюті?</b>\n\n{coins}",
  "wizard.back": "← Назад",
  "wizard.send": "✅ Надіслати",
  "wizard.empty": "Оберіть хоча б одну монету",
  "wizard.expired": "Майстер застарів, надішліть /new",
  "wizard.sent": "✅ {coins} у {quote}",
  "share.button": "📤 Надіслати в чат",
  "inline.description": "Живий віджет у {quote}",
  "inline.create": "➕ Створити цей віджет у боті",
  "widget.low": "Мін",
  "widget.high": "Макс",
  "widget.marketCap": "Капіт.",
  "widget.volume": "Обсяг 24г",
  "widget.loading": "Лічимо сатоші|Будимо майнерів|Ловимо свічки|Питаємо китів",
  "widget.noData": "Даних немає",
  "widget.period.h": "1г",
  "widget.period.d": "24г",
  "widget.period.w": "7д",
  "widget.period.m": "30д",
  "widget.period.y": "1р",
};
