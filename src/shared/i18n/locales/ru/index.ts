import type { Catalog } from "#shared/i18n/catalog-type.ts";

export const ru: Catalog = {
  "profile.name": "Coinbeat",
  "profile.short":
    "Живые курсы криптовалют и графики прямо в чате: BTC, ETH, GRAM (TON) и другие — в той валюте, которую вы выберете.",
  "profile.description":
    "Coinbeat присылает в чат живой виджет: цена, изменение и график от часа до года, которые обновляются каждые несколько секунд.\n\nВыберите до 4 монет и валюту — доллар, евро, рубль или даже биткоин — и нажмите /new.",
  "command.new": "Создать живой крипто-виджет",
  "command.language": "Сменить язык бота и виджетов",
  "command.help": "Как пользоваться Coinbeat",
  "command.about": "О проекте и авторе",
  "access.banned": "Доступ к Coinbeat для вас ограничен",
  "error.generic": "Что-то пошло не так. Попробуйте ещё раз через минуту",
  "count.coins": { one: "{count} монета", few: "{count} монеты", many: "{count} монет", other: "{count} монеты" },
  "language.label": "🇷🇺 Русский",
  "language.choose": "Выберите язык бота и новых виджетов. Уже отправленные виджеты сохранят свой.",
  "language.chosen":
    "Теперь Coinbeat говорит по-русски. Новые виджеты придут на русском, отправленные сохранят свой язык.",
  "language.adminsOnly": "Язык чата меняют только его администраторы",
  "language.resend": "🔁 Отправить виджет заново",
  "start.text":
    "💓 <b>Coinbeat</b> присылает в чат живой виджет криптовалют: цена, изменение, график от часа до года, капитализация и объём. Виджет сам обновляется каждые несколько секунд.\n\nНажмите кнопку или отправьте /new, выберите до четырёх монет и валюту — и виджет придёт.",
  "start.button": "➕ Создать виджет",
  "help.text":
    "<b>Как пользоваться Coinbeat</b>\n\n/new открывает мастер: выберите до четырёх монет, затем валюту — и виджет придёт.\n\nБыстрые формы обходятся без мастера:\n• <code>/new btc</code> — биткоин в вашей валюте\n• <code>/new btc eth eur</code> — монеты, затем валюта: RUB, USD, EUR и другие\n• <code>/new eth/btc</code> — монета в BTC, ETH или USDT: валютой их делает только косая черта\n• <code>/new btc:rub eth:rub</code> — пары, одна валюта на все\n\nВ виджете нажмите на монету, чтобы переключиться на неё, и на период от 1ч до 1г, чтобы загрузить его график. Проведите пальцем по графику — увидите цену в любой момент.\n\n/language меняет язык бота и новых виджетов.",
  "about.text":
    "💓 <b>Coinbeat</b> {version} — бот с открытым кодом от MairwunNx (Павел Ерохин).\n\nЦены и графики приходят с Binance и OKX, капитализация и объём — с CoinGecko, курсы валют — с Binance и из Банка России.\n\nИсходный код: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "Отправьте <code>/ban id_пользователя причина</code>, причина необязательна",
  "moderation.unbanUsage": "Отправьте <code>/unban id_пользователя</code>",
  "moderation.banned": "Пользователь <code>{id}</code> заблокирован",
  "moderation.unbanned": "Пользователь <code>{id}</code> разблокирован",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 Пользователи: {users} · сегодня активны {usersDay} · за неделю {usersWeek} · новых сегодня {usersNew}\n🚫 Заблокировали бота: {blocked} · забанены: {banned}\n🧩 Виджеты: обновляются {widgets} · всего {widgetsTotal}\n📤 Отправки: сегодня {sendsDay} · за неделю {sendsWeek} · всего {sends} · через inline {sendsInline}\n⚠️ Ошибки: сегодня {errorsDay} · за неделю {errorsWeek} · всего {errors}\n🪙 Топ монет: {coins}\n💱 Топ валют: {quotes}\n⌨️ Команды за неделю: {commands}",
  "stats.none": "нет",
  "new.badToken": "Не понимаю «{token}»: монета — это латинские буквы и цифры, например <code>btc</code>.",
  "new.notCurrency": "«{token}»: виджет показывает цены в {currencies}.",
  "new.mixedQuotes": "Виджет показывает все монеты в одной валюте, а вы указали {quotes}.",
  "new.tooMany": "В виджете помещается не больше четырёх монет.",
  "new.noCoins": "Укажите хотя бы одну монету, кроме валюты.",
  "new.noData": "{symbol} не торгуется ни на Binance, ни на OKX.",
  "new.notAllowed":
    "Telegram пока не открыл виджеты для ботов: сейчас они работают только на тестовом сервере Telegram. Попробуйте снова, когда Telegram их включит.",
  "new.noRights":
    "В этой группе мне нельзя отправлять виджеты. Админ может это разрешить: дайте мне право отправлять стикеры и GIF.",
  "new.usage":
    "Например:\n<code>/new btc</code> — биткоин в вашей валюте\n<code>/new btc eth eur</code> — биткоин и эфир в евро\n<code>/new eth/btc</code> — эфир в биткоинах\nПросто /new открывает мастер.",
  "wizard.coins":
    "<b>Что показывать?</b> Выберите до четырёх монет или пришлите тикер, например <code>pepe</code>. Виджет покажет их в том порядке, в котором вы выбрали.\n\n{chosen}",
  "wizard.none": "Монеты не выбраны",
  "wizard.next": "Далее · {count}/{max}",
  "wizard.quote": "<b>В какой валюте?</b>\n\n{coins}",
  "wizard.back": "← Назад",
  "wizard.send": "✅ Отправить",
  "wizard.empty": "Выберите хотя бы одну монету",
  "wizard.expired": "Мастер устарел, отправьте /new",
  "wizard.sent": "✅ {coins} в {quote}",
  "share.button": "📤 Отправить в чат",
  "inline.description": "Живой виджет в {quote}",
  "inline.create": "➕ Создать этот виджет в боте",
  "widget.low": "Мин",
  "widget.high": "Макс",
  "widget.marketCap": "Капитализация",
  "widget.volume": "Объём 24ч",
  "widget.loading": "Считаем сатоши|Будим майнеров|Ловим свечи|Спрашиваем китов",
  "widget.noData": "Нет данных",
  "widget.period.h": "1ч",
  "widget.period.d": "24ч",
  "widget.period.w": "7д",
  "widget.period.m": "30д",
  "widget.period.y": "1г",
};
