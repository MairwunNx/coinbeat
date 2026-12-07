import type { Catalog } from "#shared/i18n/catalog-type.ts";

export const id: Catalog = {
  "profile.name": "Coinbeat",
  "profile.short":
    "Kurs kripto dan grafik langsung berupa widget di obrolanmu: BTC, ETH, GRAM (TON) dan lainnya, dalam mata uang pilihanmu.",
  "profile.description":
    "Coinbeat mengirim widget langsung ke obrolanmu: harga, perubahannya, dan grafik dari 1 jam hingga 1 tahun, diperbarui setiap beberapa detik.\n\nPilih hingga 4 koin dan satu mata uang (dolar, euro, rubel, bahkan bitcoin), lalu ketuk /new.",
  "command.new": "Buat widget kripto langsung",
  "command.language": "Ganti bahasa bot dan widget",
  "command.help": "Cara memakai Coinbeat",
  "command.about": "Tentang proyek dan pembuatnya",
  "access.banned": "Akses ke Coinbeat dibatasi untukmu",
  "error.generic": "Ada yang salah. Coba lagi semenit lagi",
  "count.coins": { other: "{count} koin" },
  "language.label": "🇮🇩 Bahasa Indonesia",
  "language.choose": "Pilih bahasa bot dan widget baru. Widget yang sudah terkirim tetap memakai bahasanya.",
  "language.chosen":
    "Coinbeat kini berbahasa Indonesia. Widget baru datang dalam bahasa Indonesia, yang sudah kamu kirim tetap memakai bahasanya.",
  "language.adminsOnly": "Hanya admin obrolan yang bisa mengganti bahasanya",
  "language.resend": "🔁 Kirim ulang widget",
  "start.text":
    "💓 <b>Coinbeat</b> mengirim widget kripto langsung ke obrolan: harga, perubahan, grafik dari satu jam hingga satu tahun, kapitalisasi pasar, dan volume. Widget memperbarui dirinya setiap beberapa detik.\n\nKetuk tombol atau kirim /new, pilih hingga empat koin dan satu mata uang – widget pun datang.",
  "start.button": "➕ Buat widget",
  "help.text":
    "<b>Cara memakai Coinbeat</b>\n\n/new membuka panduan: pilih hingga empat koin, lalu mata uang – widget pun datang.\n\nFormat cepat melewati panduan:\n• <code>/new btc</code> – Bitcoin dalam mata uangmu\n• <code>/new btc eth eur</code> – koin, lalu mata uang: IDR, USD, EUR, dan lainnya\n• <code>/new eth/btc</code> – koin dalam BTC, ETH, atau USDT: hanya garis miring yang menjadikannya mata uang\n• <code>/new btc:rub eth:rub</code> – pasangan, satu mata uang untuk semua\n\nDi widget, ketuk koin untuk beralih ke sana dan periode dari 1J hingga 1T untuk memuat grafiknya. Geser jari di sepanjang grafik untuk melihat harga kapan saja.\n\n/language mengganti bahasa bot dan widget baru.",
  "about.text":
    "💓 <b>Coinbeat</b> {version} adalah bot sumber terbuka buatan MairwunNx (Pavel Erokhin).\n\nHarga dan grafik berasal dari Binance dan OKX, kapitalisasi pasar dan volume dari CoinGecko, kurs mata uang dari Binance dan Bank Sentral Rusia.\n\nKode sumber: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "Kirim <code>/ban id_pengguna alasan</code>, alasan boleh dikosongkan",
  "moderation.unbanUsage": "Kirim <code>/unban id_pengguna</code>",
  "moderation.banned": "Pengguna <code>{id}</code> diblokir",
  "moderation.unbanned": "Blokir pengguna <code>{id}</code> dicabut",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 Pengguna: {users} · aktif hari ini {usersDay} · minggu ini {usersWeek} · baru hari ini {usersNew}\n🚫 Memblokir bot: {blocked} · diblokir: {banned}\n🧩 Widget: diperbarui {widgets} · total {widgetsTotal}\n📤 Pengiriman: hari ini {sendsDay} · minggu ini {sendsWeek} · total {sends} · lewat inline {sendsInline}\n⚠️ Galat: hari ini {errorsDay} · minggu ini {errorsWeek} · total {errors}\n🪙 Koin teratas: {coins}\n💱 Mata uang teratas: {quotes}\n⌨️ Perintah minggu ini: {commands}",
  "stats.none": "tidak ada",
  "new.badToken": "Aku tidak paham “{token}”: nama koin terdiri dari huruf dan angka, misalnya <code>btc</code>.",
  "new.notCurrency": "“{token}”: widget menampilkan harga dalam {currencies}.",
  "new.mixedQuotes": "Widget menampilkan semua koin dalam satu mata uang, sedangkan kamu menyebut {quotes}.",
  "new.tooMany": "Satu widget memuat paling banyak empat koin.",
  "new.noCoins": "Sebutkan setidaknya satu koin selain mata uang.",
  "new.noData": "{symbol} tidak diperdagangkan di Binance maupun OKX.",
  "new.notAllowed":
    "Telegram belum membuka widget untuk bot: untuk sekarang widget hanya berjalan di server uji Telegram. Coba lagi setelah Telegram mengaktifkannya.",
  "new.noRights":
    "Grup ini tidak mengizinkanku mengirim widget. Admin bisa mengizinkannya: beri aku izin mengirim stiker dan GIF.",
  "new.usage":
    "Contoh:\n<code>/new btc</code> – Bitcoin dalam mata uangmu\n<code>/new btc eth eur</code> – Bitcoin dan Ether dalam euro\n<code>/new eth/btc</code> – Ether dalam bitcoin\n/new saja membuka panduan.",
  "wizard.coins":
    "<b>Apa yang ditampilkan?</b> Ketuk hingga empat koin atau kirim ticker, misalnya <code>pepe</code>. Widget menampilkannya sesuai urutan pilihanmu.\n\n{chosen}",
  "wizard.none": "Belum ada koin",
  "wizard.next": "Lanjut · {count}/{max}",
  "wizard.quote": "<b>Dalam mata uang apa?</b>\n\n{coins}",
  "wizard.back": "← Kembali",
  "wizard.send": "✅ Kirim",
  "wizard.empty": "Pilih setidaknya satu koin",
  "wizard.expired": "Panduan ini sudah kedaluwarsa, kirim /new",
  "wizard.sent": "✅ {coins} dalam {quote}",
  "share.button": "📤 Kirim ke obrolan",
  "inline.description": "Widget langsung dalam {quote}",
  "inline.create": "➕ Buat widget ini di bot",
  "widget.low": "Min",
  "widget.high": "Maks",
  "widget.marketCap": "Kap. pasar",
  "widget.volume": "Volume 24J",
  "widget.loading": "Hitung sats|Bangunkan miner|Tangkap lilin|Tanya paus",
  "widget.noData": "Tak ada data",
  "widget.period.h": "1J",
  "widget.period.d": "24J",
  "widget.period.w": "7H",
  "widget.period.m": "30H",
  "widget.period.y": "1T",
};
