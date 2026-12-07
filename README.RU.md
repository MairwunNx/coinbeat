# 💓 Coinbeat

<p align="center">
  <a href="https://github.com/MairwunNx/coinbeat/actions/workflows/ci.yml"><img alt="Сборка" src="https://img.shields.io/github/actions/workflow/status/MairwunNx/coinbeat/ci.yml?branch=master&label=build"></a>
  <a href="https://github.com/MairwunNx/coinbeat/releases/latest"><img alt="Релиз" src="https://img.shields.io/github/v/release/MairwunNx/coinbeat"></a>
  <img alt="Bun 1.4" src="https://img.shields.io/badge/Bun-1.4-000000?logo=bun&logoColor=white">
  <img alt="TypeScript 7" src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white">
  <img alt="17 языков" src="https://img.shields.io/badge/languages-17-blue">
  <a href="https://github.com/MairwunNx/coinbeat/blob/master/LICENSE"><img alt="Лицензия" src="https://img.shields.io/github/license/MairwunNx/coinbeat"></a>
</p>

💓 **Coinbeat** присылает в чат Telegram живой виджет: цена, изменение, график от часа до года, капитализация и объём. Виджет сам обновляется каждые несколько секунд — вы следите за рынком, не выходя из чата.

[English version](README.md)

<p align="center"><img alt="Три виджета Coinbeat на английском, русском и немецком тикают живыми ценами, переключают монеты и периоды и показывают цену под пальцем на графике" src="docs/images/hero.gif" width="900"></p>

## Что умеет

- 💓 **Цены движутся сами.** Бот правит виджет каждые пять секунд, пока рынок движется. Нажимать «обновить» не нужно.
- 🪙 **До четырёх монет в одном виджете.** Вкладки переключают их: Bitcoin, Ethereum, Gram, Solana или любая монета, которая торгуется на Binance или OKX.
- 📈 **Графики от часа до года.** 1ч, 24ч, 7д, 30д и 1г, у каждого — минимум и максимум.
- 👆 **Цена в любой момент.** Проведите пальцем по графику — виджет покажет цену и время под ним.
- 💱 **Ваша валюта.** Двенадцать фиатных валют, от доллара до рупии, а ещё BTC, ETH и USDT. Бот выбирает валюту по языку: рубли для русского, гривны для украинского, евро для немецкого. График в рублях берёт курс каждого дня, а не сегодняшний.
- 🌍 **17 языков.** Английский, русский, украинский, испанский, немецкий, французский, итальянский, польский, португальский, турецкий, индонезийский, узбекский, казахский, хинди, китайский, персидский и арабский — в боте и в виджете.
- 🌗 **Тема вашего Telegram.** Виджет берёт цвета из чата, светлого или тёмного.

## Использование

1. Откройте [@CoinbeatBot](https://t.me/CoinbeatBot) и отправьте `/new`.
2. Выберите до четырёх монет, нажмите «Далее» и выберите валюту.
3. Нажмите «Отправить» — виджет придёт и будет жить.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/widget-dark.png">
    <img alt="Виджет Coinbeat с биткоином в долларах: цена, изменение за сутки, график, вкладки периодов, минимум, максимум, капитализация и объём" src="docs/images/widget-light.png" width="364">
  </picture>
</p>

Быстрые формы обходятся без мастера:

| Отправляете | Получаете |
|---|---|
| `/new btc` | Биткоин в вашей валюте |
| `/new btc eth eur` | Биткоин и эфир в евро |
| `/new eth/btc` | Эфир в биткоинах: BTC, ETH и USDT становятся валютой только после косой черты |
| `/new btc:rub eth:rub` | Пары, одна валюта на все |

Ссылка делает то же в одно касание: [биткоин в долларах](https://t.me/CoinbeatBot?start=new_btc_usd), [биткоин и эфир в евро](https://t.me/CoinbeatBot?start=new_btc_eth_eur), [Gram в рублях](https://t.me/CoinbeatBot?start=new_gram_rub). `/language` меняет язык бота и новых виджетов.

> [!NOTE]
> Пока Telegram показывает виджеты только в личном чате с ботом, и пересылать их нельзя. Группы и inline-режим появятся в Coinbeat, когда Telegram их откроет.

### Свой бот

Coinbeat — один Docker-образ, и ему хватает 256 МБ памяти.

1. Создайте бота у [@BotFather](https://t.me/BotFather) и скопируйте токен.
2. Сохраните [`compose.yaml`](compose.yaml) с [новейшей версией](https://github.com/MairwunNx/coinbeat/releases) и положите `TELEGRAM_BOT_TOKEN=<токен>` в `.env` рядом с ним. Короткий вариант:

   ```yaml
   services:
     coinbeat:
       image: ghcr.io/mairwunnx/coinbeat:0.1.0
       restart: unless-stopped
       environment:
         TELEGRAM_BOT_TOKEN: ${TELEGRAM_BOT_TOKEN}
         TELEGRAM_ADMIN_IDS: "123456789"
       volumes:
         - coinbeat-data:/data
       mem_limit: 256m
   volumes:
     coinbeat-data:
   ```

3. Запустите `docker compose up -d`. Бот хранит данные в SQLite на томе. Для Postgres раскомментируйте строки с пометкой «Postgres» в `compose.yaml`.

| Переменная | По умолчанию | Что делает |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | обязательна | Токен, который BotFather выдал вашему боту |
| `TELEGRAM_ADMIN_IDS` | нет | Id пользователей Telegram через запятую, которым доступны `/stats`, `/ban` и `/unban` |
| `DATABASE_URL` | `sqlite:///data/coinbeat.db` | `sqlite://…`, `postgres://…` или `mysql://…` |
| `TELEGRAM_WEBHOOK_URL` | нет | Адрес https, куда Telegram присылает апдейты. Без него бот забирает их сам (long polling) |
| `TELEGRAM_WEBHOOK_SECRET` | нет | Обязателен с вебхуком: Telegram присылает его с каждым апдейтом |
| `TELEGRAM_API_URL` | `https://api.telegram.org` | Свой сервер Bot API |
| `TELEGRAM_TEST_SERVER` | `false` | `true` запускает бота в тестовой среде Telegram, где виджеты работают ещё и в группах, inline-режиме и пересылках |
| `PORT` | `8080` | Порт `/health`, `/metrics` и вебхука |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn` или `error` |

## Источники

| Источник | Протокол | Зачем |
|---|---|---|
| [Binance](https://developers.binance.com/docs/binance-spot-api-docs) | WebSocket (`@miniTicker`, одно соединение на все монеты) и REST (`/api/v3/klines`, `/api/v3/ticker/price`) | Живые цены и свечи для графиков, курсы EUR, TRY, BRL, IDR и KZT |
| [OKX](https://www.okx.com/docs-v5/en/) | WebSocket (`tickers`) и REST (`/api/v5/market/candles`) | Монеты, которых нет на Binance |
| [CoinGecko](https://docs.coingecko.com/reference/coins-markets) | REST (`/coins/markets`, раз в пять минут) | Капитализация и объём за 24 часа по всему рынку |
| [Банк России](https://www.cbr.ru/development/SXML/) | REST: XML `XML_dynamic.asp` для истории, JSON-зеркало [cbr-xml-daily.ru](https://www.cbr-xml-daily.ru/) для сегодняшнего курса | Курсы RUB, UAH, UZS, INR, CNY и GBP. График берёт курс дня каждой точки |

USDT считается за доллар. Цена в BTC или ETH — частное двух цен в USDT, точка за точкой. Ключи API ни одному источнику не нужны.

## Разработка

```sh
git clone --recurse-submodules https://github.com/MairwunNx/coinbeat
bun install
bun run check   # Biome, tsc, лимит длины файлов
bun test
TELEGRAM_BOT_TOKEN=<токен> DATABASE_URL=sqlite://data/coinbeat.db bun start
```

`bun run preview` показывает виджет в браузере без Telegram. Архитектура и все скрипты описаны в [CLAUDE.md](CLAUDE.md).

## Связанные проекты

- **[Feature-Action Architecture](https://github.com/MairwunNx/Feature-Action-Architecture)** — архитектура, по которой написан код Coinbeat.
- **[Allay AI](https://allay.chat)** — ИИ-помощник для серверов Minecraft, который отвечает игрокам по их настоящей игре.
- **[ctxray](https://github.com/MairwunNx/ctxray)** — рентген для ИИ-харнессов: что Claude Code, Codex или Cursor загружают в модель, с проверкой в CI.

> 🫡 Made by Pavel Erokhin (Павел Ерохин), aka mairwunnx.
