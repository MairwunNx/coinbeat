import type { Catalog } from "#shared/i18n/catalog-type.ts";

export const tr: Catalog = {
  "profile.name": "Coinbeat",
  "profile.short":
    "Canlı kripto kurları ve grafikler, sohbetinde widget olarak: BTC, ETH, GRAM (TON) ve fazlası, seçtiğin para biriminde.",
  "profile.description":
    "Coinbeat sohbetine canlı bir widget gönderir: fiyat, değişimi ve 1 saatten 1 yıla kadar bir grafik, birkaç saniyede bir güncellenir.\n\nEn fazla 4 coin ve bir para birimi seç (dolar, euro, ruble, hatta bitcoin), sonra /new komutuna dokun.",
  "command.new": "Canlı kripto widget'ı oluştur",
  "command.language": "Bot ve widget dilini değiştir",
  "command.help": "Coinbeat nasıl kullanılır",
  "command.about": "Proje ve yazarı hakkında",
  "access.banned": "Coinbeat'e erişimin kısıtlandı",
  "error.generic": "Bir şeyler ters gitti. Bir dakika sonra tekrar dene",
  "count.coins": { one: "{count} coin", other: "{count} coin" },
  "language.label": "🇹🇷 Türkçe",
  "language.choose": "Botun ve yeni widget'ların dilini seç. Gönderdiğin widget'lar kendi dillerinde kalır.",
  "language.chosen":
    "Coinbeat artık Türkçe konuşuyor. Yeni widget'lar Türkçe gelir, gönderdiklerin kendi dillerinde kalır.",
  "language.adminsOnly": "Sohbetin dilini yalnızca yöneticileri değiştirebilir",
  "language.resend": "🔁 Widget'ı yeniden gönder",
  "start.text":
    "💓 <b>Coinbeat</b> sohbete canlı bir kripto widget'ı gönderir: fiyat, değişim, 1 saatten 1 yıla kadar grafik, piyasa değeri ve hacim. Widget birkaç saniyede bir kendini günceller.\n\nDüğmeye dokun ya da /new gönder, en fazla dört coin ve bir para birimi seç – widget gelsin.",
  "start.button": "➕ Widget oluştur",
  "help.text":
    "<b>Coinbeat nasıl kullanılır</b>\n\n/new bir sihirbaz açar: en fazla dört coin, ardından bir para birimi seç – widget gelir.\n\nHızlı biçimler sihirbazı atlar:\n• <code>/new btc</code> – senin para biriminde Bitcoin\n• <code>/new btc eth eur</code> – önce coinler, sonra para birimi: TRY, USD, EUR ve diğerleri\n• <code>/new eth/btc</code> – BTC, ETH veya USDT cinsinden bir coin: bunları para birimi yapan yalnızca eğik çizgidir\n• <code>/new btc:rub eth:rub</code> – çiftler, hepsi için tek para birimi\n\nWidget'ta bir coine dokunarak ona geç, 1S ile 1Y arasındaki bir döneme dokunarak grafiğini yükle. Herhangi bir andaki fiyatı görmek için parmağını grafik üzerinde kaydır.\n\n/language botun ve yeni widget'ların dilini değiştirir.",
  "about.text":
    "💓 <b>Coinbeat</b> {version}, MairwunNx (Pavel Erokhin) tarafından geliştirilen açık kaynaklı bir bottur.\n\nFiyatlar ve grafikler Binance ile OKX'ten, piyasa değeri ve hacim CoinGecko'dan, döviz kurları Binance'ten ve Rusya Merkez Bankası'ndan gelir.\n\nKaynak kodu: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "<code>/ban kullanıcı_id sebep</code> gönder, sebep isteğe bağlı",
  "moderation.unbanUsage": "<code>/unban kullanıcı_id</code> gönder",
  "moderation.banned": "<code>{id}</code> kullanıcısı engellendi",
  "moderation.unbanned": "<code>{id}</code> kullanıcısının engeli kaldırıldı",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 Kullanıcılar: {users} · bugün aktif {usersDay} · bu hafta {usersWeek} · bugün yeni {usersNew}\n🚫 Botu engelleyen: {blocked} · yasaklı: {banned}\n🧩 Widget'lar: güncellenen {widgets} · toplam {widgetsTotal}\n📤 Gönderimler: bugün {sendsDay} · bu hafta {sendsWeek} · toplam {sends} · inline ile {sendsInline}\n⚠️ Hatalar: bugün {errorsDay} · bu hafta {errorsWeek} · toplam {errors}\n🪙 En çok coinler: {coins}\n💱 En çok para birimleri: {quotes}\n⌨️ Bu haftaki komutlar: {commands}",
  "stats.none": "yok",
  "new.badToken": "“{token}” anlaşılmadı: coin adı harf ve rakamlardan oluşur, örneğin <code>btc</code>.",
  "new.notCurrency": "“{token}”: widget fiyatları {currencies} cinsinden gösterir.",
  "new.mixedQuotes": "Widget tüm coinleri tek para biriminde gösterir, sen ise {quotes} yazdın.",
  "new.tooMany": "Bir widget en fazla dört coin alır.",
  "new.noCoins": "Para birimi dışında en az bir coin yaz.",
  "new.noData": "{symbol} ne Binance'te ne de OKX'te işlem görüyor.",
  "new.notAllowed":
    "Telegram widget'ları botlara henüz açmadı: şimdilik yalnızca Telegram'ın test sunucusunda çalışıyorlar. Telegram onları açınca tekrar dene.",
  "new.noRights":
    "Bu grup widget göndermeme izin vermiyor. Bir yönetici izin verebilir: bana çıkartma ve GIF gönderme yetkisi ver.",
  "new.usage":
    "Örneğin:\n<code>/new btc</code> – senin para biriminde Bitcoin\n<code>/new btc eth eur</code> – euro cinsinden Bitcoin ve Ether\n<code>/new eth/btc</code> – bitcoin cinsinden Ether\nYalnızca /new sihirbazı açar.",
  "wizard.coins":
    "<b>Ne gösterilsin?</b> En fazla dört coine dokun ya da <code>pepe</code> gibi bir sembol gönder. Widget onları seçtiğin sırayla gösterir.\n\n{chosen}",
  "wizard.none": "Henüz coin yok",
  "wizard.next": "İleri · {count}/{max}",
  "wizard.quote": "<b>Hangi para biriminde?</b>\n\n{coins}",
  "wizard.back": "← Geri",
  "wizard.send": "✅ Gönder",
  "wizard.empty": "En az bir coin seç",
  "wizard.expired": "Bu sihirbazın süresi doldu, /new gönder",
  "wizard.sent": "✅ {coins}, {quote} cinsinden",
  "share.button": "📤 Bir sohbete gönder",
  "inline.description": "{quote} cinsinden canlı widget",
  "inline.create": "➕ Bu widget'ı botta oluştur",
  "widget.low": "Min",
  "widget.high": "Maks",
  "widget.marketCap": "Piyasa değeri",
  "widget.volume": "Hacim 24S",
  "widget.loading": "Sat sayılıyor|Madenci uyanıyor|Mum toplanıyor|Balinaya soruluyor",
  "widget.noData": "Veri yok",
  "widget.period.h": "1S",
  "widget.period.d": "24S",
  "widget.period.w": "7G",
  "widget.period.m": "30G",
  "widget.period.y": "1Y",
};
