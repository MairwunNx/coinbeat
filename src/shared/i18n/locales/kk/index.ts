import type { Catalog } from "#shared/i18n/catalog-type.ts";

export const kk: Catalog = {
  "profile.name": "Coinbeat",
  "profile.short":
    "Крипто бағамдары мен графиктер чатта тірі виджет ретінде: BTC, ETH, GRAM (TON) және басқалар, сіз таңдаған валютада.",
  "profile.description":
    "Coinbeat чатқа тірі виджет жібереді: баға, оның өзгерісі және 1 сағаттан 1 жылға дейінгі график, әр бірнеше секунд сайын жаңарады.\n\n4 монетаға дейін және валютаны таңдаңыз (доллар, еуро, рубль, тіпті биткоин), содан кейін /new басыңыз.",
  "command.new": "Тірі крипто виджет жасау",
  "command.language": "Бот пен виджеттер тілін өзгерту",
  "command.help": "Coinbeat-ты қалай қолдану керек",
  "command.about": "Жоба және автор туралы",
  "access.banned": "Coinbeat-қа кіру сізге шектелген",
  "error.generic": "Бірдеңе дұрыс болмады. Бір минуттан кейін қайталап көріңіз",
  "count.coins": {
    one: "{count} монета",
    other: "{count} монета",
  },
  "language.label": "🇰🇿 Қазақша",
  "language.choose": "Бот пен жаңа виджеттердің тілін таңдаңыз. Жіберілген виджеттер өз тілін сақтайды.",
  "language.chosen": "Coinbeat енді қазақша сөйлейді. Жаңа виджеттер қазақша келеді, жіберілгендері өз тілін сақтайды.",
  "language.adminsOnly": "Чат тілін тек оның әкімшілері өзгерте алады",
  "language.resend": "🔁 Виджетті қайта жіберу",
  "start.text":
    "💓 <b>Coinbeat</b> чатқа тірі крипто виджет жібереді: баға, өзгеріс, сағаттан жылға дейінгі график, капитализация және көлем. Виджет әр бірнеше секунд сайын өзі жаңарады.\n\nБатырманы басыңыз немесе /new жіберіңіз, төрт монетаға дейін және валютаны таңдаңыз — виджет келеді.",
  "start.button": "➕ Виджет жасау",
  "help.text":
    "<b>Coinbeat-ты қалай қолдану керек</b>\n\n/new шеберді ашады: төрт монетаға дейін, содан кейін валютаны таңдаңыз — виджет келеді.\n\nЖылдам формалар шеберсіз жұмыс істейді:\n• <code>/new btc</code> — сіздің валютаңыздағы биткоин\n• <code>/new btc eth eur</code> — алдымен монеталар, сосын валюта: USD, EUR, RUB және басқалар\n• <code>/new eth/btc</code> — BTC, ETH немесе USDT бағасындағы монета: оларды валютаға тек қиғаш сызық айналдырады\n• <code>/new btc:rub eth:rub</code> — жұптар, барлығына бір валюта\n\nВиджетте монетаға ауысу үшін оны басыңыз, графигін жүктеу үшін кезеңді (1H–1Y) басыңыз. Кез келген сәттегі бағаны көру үшін саусақты график бойымен жүргізіңіз.\n\n/language бот пен жаңа виджеттердің тілін өзгертеді.",
  "about.text":
    "💓 <b>Coinbeat</b> {version} — MairwunNx (Pavel Erokhin) жасаған ашық кодты бот.\n\nБағалар мен графиктер Binance және OKX-тен, капитализация мен көлем CoinGecko-дан, валюта бағамдары Binance мен Ресей Банкінен келеді.\n\nБастапқы код: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "<code>/ban пайдаланушы_id себеп</code> жіберіңіз, себеп міндетті емес",
  "moderation.unbanUsage": "<code>/unban пайдаланушы_id</code> жіберіңіз",
  "moderation.banned": "<code>{id}</code> пайдаланушысы бұғатталды",
  "moderation.unbanned": "<code>{id}</code> пайдаланушысы бұғаттан шығарылды",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 Пайдаланушылар: {users} · бүгін белсенді {usersDay} · осы аптада {usersWeek} · бүгін жаңа {usersNew}\n🚫 Ботты бұғаттағандар: {blocked} · тыйым салынғандар: {banned}\n🧩 Виджеттер: жаңаруда {widgets} · барлығы {widgetsTotal}\n📤 Жіберулер: бүгін {sendsDay} · осы аптада {sendsWeek} · барлығы {sends} · inline арқылы {sendsInline}\n⚠️ Қателер: бүгін {errorsDay} · осы аптада {errorsWeek} · барлығы {errors}\n🪙 Үздік монеталар: {coins}\n💱 Үздік валюталар: {quotes}\n⌨️ Осы аптадағы командалар: {commands}",
  "stats.none": "жоқ",
  "new.badToken": "«{token}» түсініксіз: монета — латын әріптері мен цифрлар, мысалы <code>btc</code>.",
  "new.notCurrency": "«{token}»: виджет валюталары — {currencies}.",
  "new.mixedQuotes": "Виджет барлық монетаны бір валютада көрсетеді, ал сіз бірнеше валюта көрсеттіңіз: {quotes}.",
  "new.tooMany": "Виджетке ең көбі төрт монета сыяды.",
  "new.noCoins": "Валютадан бөлек кемінде бір монета көрсетіңіз.",
  "new.noData": "{symbol} Binance-те де, OKX-те де саудаланбайды.",
  "new.notAllowed":
    "Telegram боттар үшін виджеттерді әлі ашқан жоқ: әзірге олар тек Telegram-ның тест серверінде жұмыс істейді. Telegram оларды қосқанда қайталап көріңіз.",
  "new.noRights":
    "Бұл топта маған виджет жіберуге болмайды. Әкімші рұқсат бере алады: маған стикер мен GIF жіберу құқығын беріңіз.",
  "new.usage":
    "Мысалы:\n<code>/new btc</code> — сіздің валютаңыздағы биткоин\n<code>/new btc eth eur</code> — еуродағы биткоин мен эфир\n<code>/new eth/btc</code> — биткоиндегі эфир\nЖай /new шеберді ашады.",
  "wizard.coins":
    "<b>Не көрсетеміз?</b> Төрт монетаға дейін таңдаңыз немесе тикер жіберіңіз, мысалы <code>pepe</code>. Виджет оларды сіз таңдаған ретпен көрсетеді.\n\n{chosen}",
  "wizard.none": "Монета әлі таңдалмаған",
  "wizard.next": "Әрі қарай · {count}/{max}",
  "wizard.quote": "<b>Қай валютада?</b>\n\n{coins}",
  "wizard.back": "← Артқа",
  "wizard.send": "✅ Жіберу",
  "wizard.empty": "Кемінде бір монета таңдаңыз",
  "wizard.expired": "Шебердің мерзімі өтті, /new жіберіңіз",
  "wizard.sent": "✅ {coins}, валюта: {quote}",
  "share.button": "📤 Чатқа жіберу",
  "inline.description": "Тірі виджет, валюта: {quote}",
  "inline.create": "➕ Бұл виджетті ботта жасау",
  "widget.low": "Мин",
  "widget.high": "Макс",
  "widget.marketCap": "Капит.",
  "widget.volume": "Көлем 24H",
  "widget.loading": "Сатоши санаймыз|Майнер оятамыз|Шам аулаймыз|Киттен сұраймыз",
  "widget.noData": "Дерек жоқ",
  "widget.period.h": "1H",
  "widget.period.d": "24H",
  "widget.period.w": "7D",
  "widget.period.m": "30D",
  "widget.period.y": "1Y",
};
