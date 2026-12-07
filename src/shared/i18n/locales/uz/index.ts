import type { Catalog } from "#shared/i18n/catalog-type.ts";

export const uz: Catalog = {
  "profile.name": "Coinbeat",
  "profile.short":
    "Kripto kurslari va grafiklar chatda jonli vidjet sifatida: BTC, ETH, GRAM (TON) va boshqalar, siz tanlagan valyutada.",
  "profile.description":
    "Coinbeat chatga jonli vidjet yuboradi: narx, uning o‘zgarishi va 1 soatdan 1 yilgacha grafik, har bir necha soniyada yangilanadi.\n\n4 tagacha tanga va valyutani tanlang (dollar, yevro, rubl yoki hatto bitkoin), so‘ng /new ni bosing.",
  "command.new": "Jonli kripto vidjet yaratish",
  "command.language": "Bot va vidjetlar tilini o‘zgartirish",
  "command.help": "Coinbeat’dan qanday foydalanish",
  "command.about": "Loyiha va muallif haqida",
  "access.banned": "Coinbeat’dan foydalanish siz uchun cheklangan",
  "error.generic": "Nimadir xato ketdi. Bir daqiqadan soʻng qayta urinib koʻring",
  "count.coins": {
    one: "{count} ta tanga",
    other: "{count} ta tanga",
  },
  "language.label": "🇺🇿 Oʻzbekcha",
  "language.choose": "Bot va yangi vidjetlar tilini tanlang. Yuborilgan vidjetlar oʻz tilini saqlaydi.",
  "language.chosen":
    "Coinbeat endi oʻzbekcha gapiradi. Yangi vidjetlar oʻzbekcha keladi, yuborilganlari oʻz tilini saqlaydi.",
  "language.adminsOnly": "Chat tilini faqat uning adminlari oʻzgartira oladi",
  "language.resend": "🔁 Vidjetni qayta yuborish",
  "start.text":
    "💓 <b>Coinbeat</b> chatga jonli kripto vidjet yuboradi: narx, oʻzgarish, bir soatdan bir yilgacha grafik, kapitalizatsiya va hajm. Vidjet har bir necha soniyada oʻzi yangilanadi.\n\nTugmani bosing yoki /new yuboring, toʻrttagacha tanga va valyutani tanlang — vidjet keladi.",
  "start.button": "➕ Vidjet yaratish",
  "help.text":
    "<b>Coinbeat’dan qanday foydalanish</b>\n\n/new yordamchini ochadi: toʻrttagacha tanga, keyin valyutani tanlang — vidjet keladi.\n\nTezkor shakllar yordamchisiz ishlaydi:\n• <code>/new btc</code> — sizning valyutangizda bitkoin\n• <code>/new btc eth eur</code> — avval tangalar, keyin valyuta: USD, EUR, RUB va boshqalar\n• <code>/new eth/btc</code> — BTC, ETH yoki USDT’dagi tanga: ularni valyutaga faqat qiya chiziq aylantiradi\n• <code>/new btc:rub eth:rub</code> — juftliklar, hammasiga bitta valyuta\n\nVidjetda tangaga oʻtish uchun uni bosing, grafigini yuklash uchun davrni (1H–1Y) bosing. Istalgan paytdagi narxni koʻrish uchun barmogʻingizni grafik boʻylab yurgizing.\n\n/language bot va yangi vidjetlar tilini oʻzgartiradi.",
  "about.text":
    "💓 <b>Coinbeat</b> {version} — MairwunNx (Pavel Erokhin) yaratgan ochiq kodli bot.\n\nNarxlar va grafiklar Binance va OKX’dan, kapitalizatsiya va hajm CoinGecko’dan, valyuta kurslari Binance va Rossiya Bankidan olinadi.\n\nManba kodi: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "<code>/ban foydalanuvchi_id sabab</code> yuboring, sabab ixtiyoriy",
  "moderation.unbanUsage": "<code>/unban foydalanuvchi_id</code> yuboring",
  "moderation.banned": "<code>{id}</code> foydalanuvchisi bloklandi",
  "moderation.unbanned": "<code>{id}</code> foydalanuvchisi blokdan chiqarildi",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 Foydalanuvchilar: {users} · bugun faol {usersDay} · shu hafta {usersWeek} · bugun yangi {usersNew}\n🚫 Botni bloklaganlar: {blocked} · ban qilinganlar: {banned}\n🧩 Vidjetlar: yangilanmoqda {widgets} · jami {widgetsTotal}\n📤 Yuborishlar: bugun {sendsDay} · shu hafta {sendsWeek} · jami {sends} · inline orqali {sendsInline}\n⚠️ Xatolar: bugun {errorsDay} · shu hafta {errorsWeek} · jami {errors}\n🪙 Top tangalar: {coins}\n💱 Top valyutalar: {quotes}\n⌨️ Shu haftadagi buyruqlar: {commands}",
  "stats.none": "yoʻq",
  "new.badToken": "«{token}» tushunarsiz: tanga — lotin harflari va raqamlar, masalan <code>btc</code>.",
  "new.notCurrency": "«{token}»: vidjet valyutalari — {currencies}.",
  "new.mixedQuotes":
    "Vidjet barcha tangalarni bitta valyutada koʻrsatadi, siz esa bir nechtasini koʻrsatdingiz: {quotes}.",
  "new.tooMany": "Vidjetga koʻpi bilan toʻrtta tanga sigʻadi.",
  "new.noCoins": "Valyutadan tashqari kamida bitta tanga koʻrsating.",
  "new.noData": "{symbol} na Binance’da, na OKX’da savdoda yoʻq.",
  "new.notAllowed":
    "Telegram hali botlar uchun vidjetlarni ochmadi: hozircha ular faqat Telegram’ning test serverida ishlaydi. Telegram ularni yoqqanidan keyin qayta urinib koʻring.",
  "new.noRights":
    "Bu guruhda menga vidjet yuborish mumkin emas. Admin ruxsat berishi mumkin: menga stiker va GIF yuborish huquqini bering.",
  "new.usage":
    "Masalan:\n<code>/new btc</code> — sizning valyutangizda bitkoin\n<code>/new btc eth eur</code> — yevroda bitkoin va efir\n<code>/new eth/btc</code> — bitkoinda efir\nShunchaki /new yordamchini ochadi.",
  "wizard.coins":
    "<b>Nimani koʻrsatamiz?</b> Toʻrttagacha tanga tanlang yoki tiker yuboring, masalan <code>pepe</code>. Vidjet ularni siz tanlagan tartibda koʻrsatadi.\n\n{chosen}",
  "wizard.none": "Hali tanga tanlanmagan",
  "wizard.next": "Keyingi · {count}/{max}",
  "wizard.quote": "<b>Qaysi valyutada?</b>\n\n{coins}",
  "wizard.back": "← Orqaga",
  "wizard.send": "✅ Yuborish",
  "wizard.empty": "Kamida bitta tanga tanlang",
  "wizard.expired": "Yordamchi eskirdi, /new yuboring",
  "wizard.sent": "✅ {coins}, valyuta: {quote}",
  "share.button": "📤 Chatga yuborish",
  "inline.description": "Jonli vidjet, valyuta: {quote}",
  "inline.create": "➕ Bu vidjetni botda yaratish",
  "widget.low": "Min",
  "widget.high": "Maks",
  "widget.marketCap": "Kapitalizatsiya",
  "widget.volume": "Hajm 24H",
  "widget.loading": "Satoshi sanaymiz|Maynerni uygʻotamiz|Sham ovlaymiz|Kitdan soʻraymiz",
  "widget.noData": "Maʼlumot yoʻq",
  "widget.period.h": "1H",
  "widget.period.d": "24H",
  "widget.period.w": "7D",
  "widget.period.m": "30D",
  "widget.period.y": "1Y",
};
