import type { Catalog } from "#shared/i18n/catalog-type.ts";

export const es: Catalog = {
  "profile.name": "Coinbeat",
  "profile.short":
    "Cotizaciones cripto y gráficos en vivo, como widget en tu chat: BTC, ETH, GRAM (TON) y más, en la moneda que elijas.",
  "profile.description":
    "Coinbeat envía a tu chat un widget en vivo: el precio, su variación y un gráfico de 1 hora a 1 año, actualizado cada pocos segundos.\n\nElige hasta 4 monedas y una divisa (dólar, euro, rublo o incluso bitcoin) y pulsa /new.",
  "command.new": "Crear un widget cripto en vivo",
  "command.language": "Cambiar el idioma del bot y los widgets",
  "command.help": "Cómo usar Coinbeat",
  "command.about": "Sobre el proyecto y su autor",
  "access.banned": "Tu acceso a Coinbeat está restringido",
  "error.generic": "Algo salió mal. Inténtalo de nuevo en un minuto",
  "count.coins": { one: "{count} moneda", many: "{count} monedas", other: "{count} monedas" },
  "language.label": "🇪🇸 Español",
  "language.choose": "Elige el idioma del bot y de los widgets nuevos. Los widgets ya enviados conservan el suyo.",
  "language.chosen":
    "Coinbeat ya habla español. Los widgets nuevos llegarán en español, los que enviaste conservan su idioma.",
  "language.adminsOnly": "Solo los administradores del chat pueden cambiar su idioma",
  "language.resend": "🔁 Enviar el widget de nuevo",
  "start.text":
    "💓 <b>Coinbeat</b> envía al chat un widget cripto en vivo: precio, variación, un gráfico de una hora a un año, capitalización y volumen. Se actualiza solo cada pocos segundos.\n\nPulsa el botón o envía /new, elige hasta cuatro monedas y una divisa, y el widget llegará.",
  "start.button": "➕ Crear un widget",
  "help.text":
    "<b>Cómo usar Coinbeat</b>\n\n/new abre un asistente: elige hasta cuatro monedas, luego una divisa, y el widget llegará.\n\nLas formas rápidas se saltan el asistente:\n• <code>/new btc</code> – bitcoin en tu divisa\n• <code>/new btc eth eur</code> – monedas y luego una divisa: USD, EUR, RUB y otras\n• <code>/new eth/btc</code> – una moneda en BTC, ETH o USDT: solo la barra las convierte en divisa\n• <code>/new btc:rub eth:rub</code> – pares, una sola divisa para todos\n\nEn el widget, toca una moneda para cambiar a ella y un periodo de 1H a 1A para cargar su gráfico. Desliza el dedo por el gráfico para ver el precio en cualquier momento.\n\n/language cambia el idioma del bot y de los widgets nuevos.",
  "about.text":
    "💓 <b>Coinbeat</b> {version} es un bot de código abierto de MairwunNx (Pavel Erokhin).\n\nLos precios y gráficos vienen de Binance y OKX, la capitalización y el volumen de CoinGecko, los tipos de cambio de Binance y del Banco de Rusia.\n\nCódigo fuente: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "Envía <code>/ban id_usuario motivo</code>, el motivo es opcional",
  "moderation.unbanUsage": "Envía <code>/unban id_usuario</code>",
  "moderation.banned": "Usuario <code>{id}</code> bloqueado",
  "moderation.unbanned": "Usuario <code>{id}</code> desbloqueado",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 Usuarios: {users} · activos hoy {usersDay} · esta semana {usersWeek} · nuevos hoy {usersNew}\n🚫 Bloquearon el bot: {blocked} · baneados: {banned}\n🧩 Widgets: actualizándose {widgets} · en total {widgetsTotal}\n📤 Envíos: hoy {sendsDay} · esta semana {sendsWeek} · en total {sends} · por inline {sendsInline}\n⚠️ Errores: hoy {errorsDay} · esta semana {errorsWeek} · en total {errors}\n🪙 Monedas top: {coins}\n💱 Divisas top: {quotes}\n⌨️ Comandos esta semana: {commands}",
  "stats.none": "ninguno",
  "new.badToken": "No entiendo «{token}»: una moneda son letras y cifras, como <code>btc</code>.",
  "new.notCurrency": "«{token}»: un widget cotiza en {currencies}.",
  "new.mixedQuotes": "Un widget muestra todas las monedas en una sola divisa, y has indicado {quotes}.",
  "new.tooMany": "Un widget admite como máximo cuatro monedas.",
  "new.noCoins": "Indica al menos una moneda además de la divisa.",
  "new.noData": "Ni Binance ni OKX cotizan {symbol}.",
  "new.notAllowed":
    "Telegram aún no ha abierto los widgets a los bots: por ahora solo funcionan en el servidor de pruebas de Telegram. Vuelve a intentarlo cuando Telegram los active.",
  "new.noRights":
    "Este grupo no me deja enviar widgets. Un admin puede permitirlo: dame el permiso de enviar stickers y GIF.",
  "new.usage":
    "Por ejemplo:\n<code>/new btc</code> – bitcoin en tu divisa\n<code>/new btc eth eur</code> – bitcoin y ether en euros\n<code>/new eth/btc</code> – ether en bitcoins\n/new a secas abre el asistente.",
  "wizard.coins":
    "<b>¿Qué mostrar?</b> Toca hasta cuatro monedas o envía un ticker, como <code>pepe</code>. El widget las muestra en el orden en que las elijas.\n\n{chosen}",
  "wizard.none": "Aún no hay monedas",
  "wizard.next": "Siguiente · {count}/{max}",
  "wizard.quote": "<b>¿En qué divisa?</b>\n\n{coins}",
  "wizard.back": "← Atrás",
  "wizard.send": "✅ Enviar",
  "wizard.empty": "Elige al menos una moneda",
  "wizard.expired": "Este asistente ha caducado, envía /new",
  "wizard.sent": "✅ {coins} en {quote}",
  "share.button": "📤 Enviar a un chat",
  "inline.description": "Widget en vivo en {quote}",
  "inline.create": "➕ Crea este widget en el bot",
  "widget.low": "Mín",
  "widget.high": "Máx",
  "widget.marketCap": "Cap. merc.",
  "widget.volume": "Vol. 24h",
  "widget.loading": "Contando sats|Despertando mineros|Cazando velas|Llamando ballenas",
  "widget.noData": "Sin datos",
  "widget.period.h": "1H",
  "widget.period.d": "24H",
  "widget.period.w": "7D",
  "widget.period.m": "30D",
  "widget.period.y": "1A",
};
