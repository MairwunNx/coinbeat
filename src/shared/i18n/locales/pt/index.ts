import type { Catalog } from "#shared/i18n/catalog-type.ts";

export const pt: Catalog = {
  "profile.name": "Coinbeat",
  "profile.short":
    "Cotações de cripto e gráficos ao vivo, como widget no seu chat: BTC, ETH, GRAM (TON) e mais, na moeda que você escolher.",
  "profile.description":
    "O Coinbeat envia ao seu chat um widget ao vivo: o preço, a variação e um gráfico de 1 hora a 1 ano, atualizado a cada poucos segundos.\n\nEscolha até 4 moedas e uma divisa (dólar, euro, rublo ou até bitcoin) e toque em /new.",
  "command.new": "Criar um widget cripto ao vivo",
  "command.language": "Mudar o idioma do bot e dos widgets",
  "command.help": "Como usar o Coinbeat",
  "command.about": "Sobre o projeto e o autor",
  "access.banned": "Seu acesso ao Coinbeat está restrito",
  "error.generic": "Algo deu errado. Tente de novo em um minuto",
  "count.coins": { one: "{count} moeda", many: "{count} moedas", other: "{count} moedas" },
  "language.label": "🇧🇷 Português",
  "language.choose": "Escolha o idioma do bot e dos novos widgets. Os widgets já enviados mantêm o deles.",
  "language.chosen":
    "Agora o Coinbeat fala português. Os novos widgets chegam em português, os que você já enviou mantêm o idioma.",
  "language.adminsOnly": "Só os administradores do chat podem mudar o idioma dele",
  "language.resend": "🔁 Enviar o widget de novo",
  "start.text":
    "💓 O <b>Coinbeat</b> envia ao chat um widget cripto ao vivo: preço, variação, um gráfico de uma hora a um ano, capitalização de mercado e volume. Ele se atualiza sozinho a cada poucos segundos.\n\nToque no botão ou envie /new, escolha até quatro moedas e uma divisa, e o widget chega.",
  "start.button": "➕ Criar um widget",
  "help.text":
    "<b>Como usar o Coinbeat</b>\n\n/new abre um assistente: escolha até quatro moedas, depois uma divisa, e o widget chega.\n\nAs formas rápidas dispensam o assistente:\n• <code>/new btc</code> – bitcoin na sua divisa\n• <code>/new btc eth eur</code> – moedas e depois uma divisa: USD, EUR, RUB e outras\n• <code>/new eth/btc</code> – uma moeda em BTC, ETH ou USDT: só a barra faz delas a divisa\n• <code>/new btc:rub eth:rub</code> – pares, uma divisa para todos\n\nNo widget, toque em uma moeda para mudar para ela e em um período de 1H a 1A para carregar o gráfico. Deslize o dedo pelo gráfico para ver o preço em qualquer momento.\n\n/language muda o idioma do bot e dos novos widgets.",
  "about.text":
    "💓 O <b>Coinbeat</b> {version} é um bot de código aberto de MairwunNx (Pavel Erokhin).\n\nPreços e gráficos vêm da Binance e da OKX, capitalização e volume da CoinGecko, câmbio da Binance e do Banco da Rússia.\n\nCódigo-fonte: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "Envie <code>/ban id_usuario motivo</code>, o motivo é opcional",
  "moderation.unbanUsage": "Envie <code>/unban id_usuario</code>",
  "moderation.banned": "Usuário <code>{id}</code> banido",
  "moderation.unbanned": "Usuário <code>{id}</code> desbanido",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 Usuários: {users} · ativos hoje {usersDay} · nesta semana {usersWeek} · novos hoje {usersNew}\n🚫 Bloquearam o bot: {blocked} · banidos: {banned}\n🧩 Widgets: atualizando {widgets} · no total {widgetsTotal}\n📤 Envios: hoje {sendsDay} · nesta semana {sendsWeek} · no total {sends} · via inline {sendsInline}\n⚠️ Erros: hoje {errorsDay} · nesta semana {errorsWeek} · no total {errors}\n🪙 Moedas mais usadas: {coins}\n💱 Divisas mais usadas: {quotes}\n⌨️ Comandos nesta semana: {commands}",
  "stats.none": "nenhum",
  "new.badToken": "Não entendi “{token}”: uma moeda tem letras e números, como <code>btc</code>.",
  "new.notCurrency": "“{token}”: um widget cota em {currencies}.",
  "new.mixedQuotes": "Um widget mostra todas as moedas em uma só divisa, e você indicou {quotes}.",
  "new.tooMany": "Um widget comporta no máximo quatro moedas.",
  "new.noCoins": "Indique pelo menos uma moeda além da divisa.",
  "new.noData": "Nem a Binance nem a OKX negociam {symbol}.",
  "new.notAllowed":
    "O Telegram ainda não liberou os widgets para bots: por enquanto eles só funcionam no servidor de testes do Telegram. Tente de novo quando o Telegram ativá-los.",
  "new.noRights":
    "Este grupo não me deixa enviar widgets. Um admin pode permitir: me dê a permissão de enviar figurinhas e GIFs.",
  "new.usage":
    "Por exemplo:\n<code>/new btc</code> – bitcoin na sua divisa\n<code>/new btc eth eur</code> – bitcoin e ether em euros\n<code>/new eth/btc</code> – ether em bitcoins\nSó /new abre o assistente.",
  "wizard.coins":
    "<b>O que mostrar?</b> Toque em até quatro moedas ou envie um ticker, como <code>pepe</code>. O widget mostra as moedas na ordem em que você escolher.\n\n{chosen}",
  "wizard.none": "Nenhuma moeda ainda",
  "wizard.next": "Avançar · {count}/{max}",
  "wizard.quote": "<b>Em qual divisa?</b>\n\n{coins}",
  "wizard.back": "← Voltar",
  "wizard.send": "✅ Enviar",
  "wizard.empty": "Escolha pelo menos uma moeda",
  "wizard.expired": "Este assistente expirou, envie /new",
  "wizard.sent": "✅ {coins} em {quote}",
  "share.button": "📤 Enviar para um chat",
  "inline.description": "Widget ao vivo em {quote}",
  "inline.create": "➕ Criar este widget no bot",
  "widget.low": "Mín",
  "widget.high": "Máx",
  "widget.marketCap": "Cap. merc.",
  "widget.volume": "Vol. 24h",
  "widget.loading": "Contando sats|Acordando mineradores|Pegando velas|Chamando baleias",
  "widget.noData": "Sem dados",
  "widget.period.h": "1H",
  "widget.period.d": "24H",
  "widget.period.w": "7D",
  "widget.period.m": "30D",
  "widget.period.y": "1A",
};
