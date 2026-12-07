import type { Catalog } from "#shared/i18n/catalog-type.ts";

export const fa: Catalog = {
  "profile.name": "Coinbeat",
  "profile.short":
    "نرخ لحظه‌ای ارزهای دیجیتال و نمودار به‌صورت ویجت در همان چت: BTC، ETH، GRAM (TON) و بیشتر، به ارز دلخواه شما.",
  "profile.description":
    "Coinbeat یک ویجت زنده به چت می‌فرستد: قیمت، تغییر آن و نموداری از ۱ ساعت تا ۱ سال که هر چند ثانیه به‌روز می‌شود.\n\nحداکثر ۴ کوین و یک ارز انتخاب کنید (دلار، یورو، روبل یا حتی بیت‌کوین) و /new را بزنید.",
  "command.new": "ساخت ویجت زنده‌ی رمزارز",
  "command.language": "تغییر زبان ربات و ویجت‌ها",
  "command.help": "راهنمای استفاده از Coinbeat",
  "command.about": "درباره‌ی پروژه و سازنده",
  "access.banned": "دسترسی شما به Coinbeat محدود شده است",
  "error.generic": "مشکلی پیش آمد. یک دقیقه دیگر دوباره امتحان کنید",
  "count.coins": { one: "{count} کوین", other: "{count} کوین" },
  "language.label": "🇮🇷 فارسی",
  "language.choose": "زبان ربات و ویجت‌های جدید را انتخاب کنید. ویجت‌هایی که قبلاً فرستاده‌اید زبان خودشان را نگه می‌دارند.",
  "language.chosen":
    "Coinbeat حالا فارسی حرف می‌زند. ویجت‌های جدید به فارسی می‌آیند و ویجت‌های فرستاده‌شده زبان خودشان را نگه می‌دارند.",
  "language.adminsOnly": "فقط مدیران چت می‌توانند زبان آن را تغییر دهند",
  "language.resend": "🔁 ارسال دوباره‌ی ویجت",
  "start.text":
    "💓 <b>Coinbeat</b> یک ویجت زنده‌ی رمزارز به چت می‌فرستد: قیمت، تغییر، نموداری از ۱ ساعت تا ۱ سال، ارزش بازار و حجم معاملات. ویجت هر چند ثانیه خودش به‌روز می‌شود.\n\nدکمه را بزنید یا /new را بفرستید، حداکثر ۴ کوین و یک ارز انتخاب کنید تا ویجت برسد.",
  "start.button": "➕ ساخت ویجت",
  "help.text":
    "<b>راهنمای استفاده از Coinbeat</b>\n\n/new دستیار ساخت را باز می‌کند: حداکثر ۴ کوین و سپس یک ارز انتخاب کنید تا ویجت برسد.\n\nشکل‌های سریع بدون دستیار کار می‌کنند:\n• <code>/new btc</code> – بیت‌کوین به ارز شما\n• <code>/new btc eth eur</code> – اول کوین‌ها، بعد ارز: USD، EUR، RUB و غیره\n• <code>/new eth/btc</code> – یک کوین به BTC، ETH یا USDT: فقط اسلش آن‌ها را ارز قیمت‌گذاری می‌کند\n• <code>/new btc:rub eth:rub</code> – جفت‌ها، یک ارز برای همه\n\nدر ویجت، روی یک کوین بزنید تا به آن بروید و روی یک بازه از ۱ ساعت تا ۱ سال تا نمودارش بارگذاری شود. انگشت‌تان را روی نمودار بکشید تا قیمت هر لحظه را ببینید.\n\n/language زبان ربات و ویجت‌های جدید را تغییر می‌دهد.",
  "about.text":
    "💓 <b>Coinbeat</b> {version} رباتی متن‌باز از MairwunNx (Pavel Erokhin) است.\n\nقیمت‌ها و نمودارها از Binance و OKX می‌آیند، ارزش بازار و حجم از CoinGecko و نرخ ارزها از Binance و بانک مرکزی روسیه.\n\nکد منبع: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "<code>/ban user_id reason</code> را بفرستید، دلیل اختیاری است",
  "moderation.unbanUsage": "<code>/unban user_id</code> را بفرستید",
  "moderation.banned": "کاربر <code>{id}</code> مسدود شد",
  "moderation.unbanned": "کاربر <code>{id}</code> رفع مسدودی شد",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 کاربران: {users} · فعال امروز {usersDay} · این هفته {usersWeek} · جدید امروز {usersNew}\n🚫 ربات را مسدود کرده‌اند: {blocked} · محروم‌شده: {banned}\n🧩 ویجت‌ها: در حال به‌روزرسانی {widgets} · مجموع {widgetsTotal}\n📤 ارسال‌ها: امروز {sendsDay} · این هفته {sendsWeek} · مجموع {sends} · از طریق inline {sendsInline}\n⚠️ خطاها: امروز {errorsDay} · این هفته {errorsWeek} · مجموع {errors}\n🪙 کوین‌های برتر: {coins}\n💱 ارزهای برتر: {quotes}\n⌨️ دستورهای این هفته: {commands}",
  "stats.none": "هیچ",
  "new.badToken": "«{token}» را متوجه نمی‌شوم: نام کوین از حروف لاتین و رقم تشکیل می‌شود، مثل <code>btc</code>.",
  "new.notCurrency": "«{token}»: ویجت قیمت‌ها را به {currencies} نشان می‌دهد.",
  "new.mixedQuotes": "ویجت همه‌ی کوین‌ها را به یک ارز نشان می‌دهد، اما شما {quotes} را نوشته‌اید.",
  "new.tooMany": "هر ویجت حداکثر ۴ کوین جا می‌دهد.",
  "new.noCoins": "به‌جز ارز، دست‌کم یک کوین بنویسید.",
  "new.noData": "{symbol} نه در Binance معامله می‌شود و نه در OKX.",
  "new.notAllowed":
    "تلگرام هنوز ویجت‌ها را برای ربات‌ها باز نکرده است: فعلاً فقط روی سرور آزمایشی تلگرام کار می‌کنند. وقتی تلگرام آن‌ها را فعال کرد، دوباره امتحان کنید.",
  "new.noRights": "این گروه اجازه نمی‌دهد ویجت بفرستم. یک مدیر می‌تواند اجازه بدهد: به من حق ارسال استیکر و GIF بدهید.",
  "new.usage":
    "برای مثال:\n<code>/new btc</code> – بیت‌کوین به ارز شما\n<code>/new btc eth eur</code> – بیت‌کوین و اتریوم به یورو\n<code>/new eth/btc</code> – اتریوم به بیت‌کوین\n/new به‌تنهایی دستیار را باز می‌کند.",
  "wizard.coins":
    "<b>چه چیزی نشان داده شود؟</b> حداکثر ۴ کوین انتخاب کنید یا نمادش را بفرستید، مثل <code>pepe</code>. ویجت آن‌ها را به همان ترتیبی که انتخاب کرده‌اید نشان می‌دهد.\n\n{chosen}",
  "wizard.none": "هنوز کوینی انتخاب نشده",
  "wizard.next": "بعدی · {count}/{max}",
  "wizard.quote": "<b>به چه ارزی؟</b>\n\n{coins}",
  "wizard.back": "→ بازگشت",
  "wizard.send": "✅ ارسال",
  "wizard.empty": "دست‌کم یک کوین انتخاب کنید",
  "wizard.expired": "این دستیار منقضی شده، /new را بفرستید",
  "wizard.sent": "✅ {coins} به {quote}",
  "share.button": "📤 ارسال به گفتگو",
  "inline.description": "ویجت زنده به {quote}",
  "inline.create": "➕ ساخت این ویجت در ربات",
  "widget.low": "کف",
  "widget.high": "سقف",
  "widget.marketCap": "ارزش بازار",
  "widget.volume": "حجم ۲۴س",
  "widget.loading": "شمارش ساتوشی|بیداری ماینر|شکار کندل|پرسش از نهنگ",
  "widget.noData": "داده‌ای نیست",
  "widget.period.h": "۱س",
  "widget.period.d": "۲۴س",
  "widget.period.w": "۷ر",
  "widget.period.m": "۳۰ر",
  "widget.period.y": "۱سال",
};
