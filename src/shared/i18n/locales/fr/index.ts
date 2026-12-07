import type { Catalog } from "#shared/i18n/catalog-type.ts";

export const fr: Catalog = {
  "profile.name": "Coinbeat",
  "profile.short":
    "Cours des cryptos et graphiques en direct, en widget dans votre chat : BTC, ETH, GRAM (TON) et plus, dans votre devise.",
  "profile.description":
    "Coinbeat envoie dans votre chat un widget en direct : le cours, sa variation et un graphique de 1 heure à 1 an, mis à jour toutes les quelques secondes.\n\nChoisissez jusqu’à 4 cryptos et une devise (dollar, euro, rouble ou même bitcoin), puis appuyez sur /new.",
  "command.new": "Créer un widget crypto en direct",
  "command.language": "Changer la langue du bot et des widgets",
  "command.help": "Comment utiliser Coinbeat",
  "command.about": "À propos du projet et de son auteur",
  "access.banned": "Votre accès à Coinbeat est restreint",
  "error.generic": "Une erreur s’est produite. Réessayez dans une minute",
  "count.coins": { one: "{count} crypto", many: "{count} de cryptos", other: "{count} cryptos" },
  "language.label": "🇫🇷 Français",
  "language.choose": "Choisissez la langue du bot et des nouveaux widgets. Les widgets déjà envoyés gardent la leur.",
  "language.chosen":
    "Coinbeat parle désormais français. Les nouveaux widgets arrivent en français, ceux déjà envoyés gardent leur langue.",
  "language.adminsOnly": "Seuls les admins du chat peuvent changer sa langue",
  "language.resend": "🔁 Renvoyer le widget",
  "start.text":
    "💓 <b>Coinbeat</b> envoie dans le chat un widget crypto en direct : cours, variation, graphique d’une heure à un an, capitalisation et volume. Il se met à jour tout seul toutes les quelques secondes.\n\nAppuyez sur le bouton ou envoyez /new, choisissez jusqu’à quatre cryptos et une devise, et le widget arrive.",
  "start.button": "➕ Créer un widget",
  "help.text":
    "<b>Comment utiliser Coinbeat</b>\n\n/new ouvre un assistant : choisissez jusqu’à quatre cryptos, puis une devise, et le widget arrive.\n\nLes formes rapides se passent de l’assistant :\n• <code>/new btc</code> – le bitcoin dans votre devise\n• <code>/new btc eth eur</code> – des cryptos, puis une devise : EUR, USD, RUB et d’autres\n• <code>/new eth/btc</code> – une crypto en BTC, ETH ou USDT : seule une barre oblique en fait la devise\n• <code>/new btc:rub eth:rub</code> – des paires, une devise pour toutes\n\nDans le widget, appuyez sur une crypto pour l’afficher et sur une période de 1h à 1a pour charger son graphique. Faites glisser un doigt sur le graphique pour voir le cours à tout moment.\n\n/language change la langue du bot et des nouveaux widgets.",
  "about.text":
    "💓 <b>Coinbeat</b> {version} est un bot open source de MairwunNx (Pavel Erokhin).\n\nLes cours et les graphiques viennent de Binance et d’OKX, la capitalisation et le volume de CoinGecko, les taux de change de Binance et de la Banque de Russie.\n\nCode source : https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "Envoyez <code>/ban user_id raison</code>, la raison est facultative",
  "moderation.unbanUsage": "Envoyez <code>/unban user_id</code>",
  "moderation.banned": "L’utilisateur <code>{id}</code> est banni",
  "moderation.unbanned": "L’utilisateur <code>{id}</code> n’est plus banni",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 Utilisateurs : {users} · actifs aujourd’hui {usersDay} · cette semaine {usersWeek} · nouveaux aujourd’hui {usersNew}\n🚫 Ont bloqué le bot : {blocked} · bannis : {banned}\n🧩 Widgets : actifs {widgets} · au total {widgetsTotal}\n📤 Envois : aujourd’hui {sendsDay} · cette semaine {sendsWeek} · au total {sends} · via inline {sendsInline}\n⚠️ Erreurs : aujourd’hui {errorsDay} · cette semaine {errorsWeek} · au total {errors}\n🪙 Top cryptos : {coins}\n💱 Top devises : {quotes}\n⌨️ Commandes cette semaine : {commands}",
  "stats.none": "aucune",
  "new.badToken":
    "Je ne comprends pas « {token} » : une crypto s’écrit en lettres et en chiffres, comme <code>btc</code>.",
  "new.notCurrency": "« {token} » : un widget affiche les cours en {currencies}.",
  "new.mixedQuotes":
    "Un widget affiche toutes les cryptos dans une seule devise, et vous en avez indiqué plusieurs : {quotes}.",
  "new.tooMany": "Un widget contient quatre cryptos au plus.",
  "new.noCoins": "Indiquez au moins une crypto en plus de la devise.",
  "new.noData": "Ni Binance ni OKX ne proposent {symbol}.",
  "new.notAllowed":
    "Telegram n'a pas encore ouvert les widgets aux bots : pour l'instant, ils ne marchent que sur le serveur de test de Telegram. Réessayez quand Telegram les activera.",
  "new.noRights":
    "Ce groupe ne me laisse pas envoyer de widgets. Un admin peut l’autoriser : donnez-moi le droit d’envoyer des stickers et des GIF.",
  "new.usage":
    "Par exemple :\n<code>/new btc</code> – le bitcoin dans votre devise\n<code>/new btc eth eur</code> – le bitcoin et l’ether en euros\n<code>/new eth/btc</code> – l’ether en bitcoins\n/new seul ouvre l’assistant.",
  "wizard.coins":
    "<b>Quoi afficher ?</b> Choisissez jusqu’à quatre cryptos ou envoyez un ticker, comme <code>pepe</code>. Le widget les affiche dans l’ordre de votre choix.\n\n{chosen}",
  "wizard.none": "Aucune crypto pour l’instant",
  "wizard.next": "Suivant · {count}/{max}",
  "wizard.quote": "<b>Dans quelle devise ?</b>\n\n{coins}",
  "wizard.back": "← Retour",
  "wizard.send": "✅ Envoyer",
  "wizard.empty": "Choisissez au moins une crypto",
  "wizard.expired": "Cet assistant a expiré, envoyez /new",
  "wizard.sent": "✅ {coins} en {quote}",
  "share.button": "📤 Envoyer dans un chat",
  "inline.description": "Widget en direct en {quote}",
  "inline.create": "➕ Créer ce widget dans le bot",
  "widget.low": "Bas",
  "widget.high": "Haut",
  "widget.marketCap": "Capi.",
  "widget.volume": "Volume 24h",
  "widget.loading": "Calcul des sats|Réveil des mineurs|Chasse aux bougies|Appel aux baleines",
  "widget.noData": "Pas de données",
  "widget.period.h": "1h",
  "widget.period.d": "24h",
  "widget.period.w": "7j",
  "widget.period.m": "30j",
  "widget.period.y": "1a",
};
