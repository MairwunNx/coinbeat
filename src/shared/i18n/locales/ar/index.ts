import type { Catalog } from "#shared/i18n/catalog-type.ts";

export const ar: Catalog = {
  "profile.name": "Coinbeat",
  "profile.short":
    "أسعار العملات الرقمية والرسوم البيانية مباشرةً كأداة داخل محادثتك: BTC وETH وGRAM (TON) والمزيد، بالعملة التي تختارها.",
  "profile.description":
    "يرسل Coinbeat إلى محادثتك أداة حية: السعر وتغيّره ورسمًا بيانيًا من ساعة إلى سنة، يتحدّث كل بضع ثوانٍ.\n\nاختر حتى 4 عملات وعملة للتسعير (الدولار أو اليورو أو الروبل أو حتى البيتكوين)، ثم اضغط /new.",
  "command.new": "إنشاء أداة عملات رقمية مباشرة",
  "command.language": "تغيير لغة البوت والأدوات",
  "command.help": "كيفية استخدام Coinbeat",
  "command.about": "عن المشروع ومطوّره",
  "access.banned": "وصولك إلى Coinbeat مقيّد",
  "error.generic": "حدث خطأ ما. حاول مجددًا بعد دقيقة",
  "count.coins": {
    zero: "{count} عملة",
    one: "{count} عملة",
    two: "{count} عملتان",
    few: "{count} عملات",
    many: "{count} عملة",
    other: "{count} عملة",
  },
  "language.label": "🇸🇦 العربية",
  "language.choose": "اختر لغة البوت والأدوات الجديدة. الأدوات التي أرسلتها تحتفظ بلغتها.",
  "language.chosen": "يتحدث Coinbeat العربية الآن. تصل الأدوات الجديدة بالعربية، وتحتفظ الأدوات المرسلة بلغتها.",
  "language.adminsOnly": "لا يغيّر لغة المحادثة إلا مشرفوها",
  "language.resend": "🔁 أرسل الأداة مجددًا",
  "start.text":
    "💓 يرسل <b>Coinbeat</b> إلى المحادثة أداة حية للعملات الرقمية: السعر والتغيّر ورسمًا بيانيًا من ساعة إلى سنة والقيمة السوقية وحجم التداول. تتحدّث الأداة تلقائيًا كل بضع ثوانٍ.\n\nاضغط الزر أو أرسل /new، واختر حتى 4 عملات وعملة للتسعير، فتصلك الأداة.",
  "start.button": "➕ أنشئ أداة",
  "help.text":
    "<b>كيفية استخدام Coinbeat</b>\n\nيفتح /new معالجًا: اختر حتى 4 عملات، ثم عملة التسعير، فتصلك الأداة.\n\nالصيغ السريعة تتخطى المعالج:\n• <code>/new btc</code> – البيتكوين بعملتك\n• <code>/new btc eth eur</code> – العملات ثم عملة التسعير: USD وEUR وRUB وغيرها\n• <code>/new eth/btc</code> – عملة مسعّرة بـBTC أو ETH أو USDT: الشرطة المائلة وحدها تجعلها عملة التسعير\n• <code>/new btc:rub eth:rub</code> – أزواج بعملة واحدة للجميع\n\nفي الأداة، اضغط على عملة للانتقال إليها، وعلى فترة من ساعة إلى سنة لتحميل رسمها البياني. مرّر إصبعك على الرسم لترى السعر في أي لحظة.\n\nيغيّر /language لغة البوت والأدوات الجديدة.",
  "about.text":
    "💓 <b>Coinbeat</b> {version} بوت مفتوح المصدر من تطوير MairwunNx (Pavel Erokhin).\n\nتأتي الأسعار والرسوم البيانية من Binance وOKX، والقيمة السوقية وحجم التداول من CoinGecko، وأسعار الصرف من Binance وبنك روسيا.\n\nالشيفرة المصدرية: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "أرسل <code>/ban user_id reason</code>، والسبب اختياري",
  "moderation.unbanUsage": "أرسل <code>/unban user_id</code>",
  "moderation.banned": "تم حظر المستخدم <code>{id}</code>",
  "moderation.unbanned": "تم رفع الحظر عن المستخدم <code>{id}</code>",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 المستخدمون: {users} · نشطون اليوم {usersDay} · هذا الأسبوع {usersWeek} · جدد اليوم {usersNew}\n🚫 حظروا البوت: {blocked} · محظورون: {banned}\n🧩 الأدوات: قيد التحديث {widgets} · الإجمالي {widgetsTotal}\n📤 مرات الإرسال: اليوم {sendsDay} · هذا الأسبوع {sendsWeek} · الإجمالي {sends} · عبر inline {sendsInline}\n⚠️ الأخطاء: اليوم {errorsDay} · هذا الأسبوع {errorsWeek} · الإجمالي {errors}\n🪙 أبرز العملات: {coins}\n💱 أبرز عملات التسعير: {quotes}\n⌨️ أوامر هذا الأسبوع: {commands}",
  "stats.none": "لا شيء",
  "new.badToken": "لم أفهم «{token}»: رمز العملة حروف لاتينية وأرقام، مثل <code>btc</code>.",
  "new.notCurrency": "«{token}»: عملات التسعير المتاحة هي {currencies}.",
  "new.mixedQuotes": "تعرض الأداة كل العملات بعملة تسعير واحدة، وقد ذكرتَ {quotes}.",
  "new.tooMany": "تتسع الأداة لـ4 عملات على الأكثر.",
  "new.noCoins": "اذكر عملة واحدة على الأقل غير عملة التسعير.",
  "new.noData": "لا يتداول Binance ولا OKX العملة {symbol}.",
  "new.notAllowed":
    "لم يفتح Telegram الأدوات المصغّرة للبوتات بعد: حاليًا تعمل فقط على خادم Telegram التجريبي. حاول مرة أخرى عندما يفعّلها Telegram.",
  "new.noRights":
    "لا تسمح لي هذه المجموعة بإرسال الأدوات. يمكن للمشرف السماح بذلك: امنحني صلاحية إرسال الملصقات وصور GIF.",
  "new.usage":
    "مثلًا:\n<code>/new btc</code> – البيتكوين بعملتك\n<code>/new btc eth eur</code> – البيتكوين والإيثريوم باليورو\n<code>/new eth/btc</code> – الإيثريوم بالبيتكوين\n/new وحده يفتح المعالج.",
  "wizard.coins":
    "<b>ماذا تعرض؟</b> اختر حتى 4 عملات أو أرسل رمزًا، مثل <code>pepe</code>. تعرضها الأداة بالترتيب الذي تختاره.\n\n{chosen}",
  "wizard.none": "لم تُختر عملات بعد",
  "wizard.next": "التالي · {count}/{max}",
  "wizard.quote": "<b>بأي عملة؟</b>\n\n{coins}",
  "wizard.back": "→ رجوع",
  "wizard.send": "✅ إرسال",
  "wizard.empty": "اختر عملة واحدة على الأقل",
  "wizard.expired": "انتهت صلاحية المعالج، أرسل /new",
  "wizard.sent": "✅ {coins} بـ{quote}",
  "share.button": "📤 أرسل إلى محادثة",
  "inline.description": "أداة حية بعملة {quote}",
  "inline.create": "➕ أنشئ هذه الأداة في البوت",
  "widget.low": "أدنى",
  "widget.high": "أعلى",
  "widget.marketCap": "القيمة السوقية",
  "widget.volume": "حجم 24س",
  "widget.loading": "نعد الساتوشي|نوقظ المعدنين|نصطاد الشموع|نسأل الحيتان",
  "widget.noData": "لا بيانات",
  "widget.period.h": "1س",
  "widget.period.d": "24س",
  "widget.period.w": "7ي",
  "widget.period.m": "30ي",
  "widget.period.y": "1سنة",
};
