import type { Catalog } from "#shared/i18n/catalog-type.ts";

export const ru: Catalog = {
  "access.banned": "Доступ к Coinbeat для вас ограничен",
  "error.generic": "Что-то пошло не так. Попробуйте ещё раз через минуту",
  "count.coins": { one: "{count} монета", few: "{count} монеты", many: "{count} монет", other: "{count} монеты" },
  "language.label": "🇷🇺 Русский",
  "language.choose": "Выберите язык бота и новых виджетов. Уже отправленные виджеты сохранят свой.",
  "language.chosen":
    "Теперь Coinbeat говорит по-русски. Новые виджеты придут на русском, отправленные сохранят свой язык.",
  "language.adminsOnly": "Язык чата меняют только его администраторы",
  "start.text":
    "💓 <b>Coinbeat</b> присылает в чат живой виджет криптовалют: цена, изменение, график от часа до года, капитализация и объём. Виджет сам обновляется каждые несколько секунд.\n\nНажмите кнопку или отправьте /new, выберите до четырёх монет и валюту — и виджет придёт.",
  "start.button": "➕ Создать виджет",
  "help.text":
    "<b>Как пользоваться Coinbeat</b>\n\n/new открывает мастер: выберите до четырёх монет, затем валюту — и виджет придёт.\n\nБыстрые формы обходятся без мастера:\n• <code>/new btc eth rub</code> — монеты, затем валюта\n• <code>/new btc/rub</code> или <code>/new btc:rub eth:rub</code> — пары в одной валюте\n\nВ виджете нажмите на монету, чтобы переключиться на неё, и на период от 1ч до 1г, чтобы загрузить его график. Проведите пальцем по графику — увидите цену в любой момент.\n\n/language меняет язык бота и новых виджетов.",
  "about.text":
    "💓 <b>Coinbeat</b> {version} — бот с открытым кодом от MairwunNx (Павел Ерохин).\n\nЦены и графики приходят с Binance и OKX, капитализация и объём — с CoinGecko, курсы валют — с Binance и из Банка России.\n\nИсходный код: https://github.com/MairwunNx/coinbeat",
  "moderation.banUsage": "Отправьте <code>/ban id_пользователя причина</code>, причина необязательна",
  "moderation.unbanUsage": "Отправьте <code>/unban id_пользователя</code>",
  "moderation.banned": "Пользователь <code>{id}</code> заблокирован",
  "moderation.unbanned": "Пользователь <code>{id}</code> разблокирован",
  "stats.text":
    "📊 <b>Coinbeat</b> {version}\n\n👥 Пользователи: {users} · сегодня активны {usersDay} · за неделю {usersWeek} · новых сегодня {usersNew}\n🚫 Заблокировали бота: {blocked} · забанены: {banned}\n🧩 Активные виджеты: {widgets}\n📤 Отправки: сегодня {sendsDay} · за неделю {sendsWeek} · всего {sends}\n⚠️ Ошибки: сегодня {errorsDay} · за неделю {errorsWeek}\n🪙 Топ монет: {coins}\n💱 Топ валют: {quotes}\n⌨️ Команды за неделю: {commands}",
  "stats.none": "нет",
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
