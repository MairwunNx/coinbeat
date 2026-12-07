// A manual check of the widget in Telegram: sends a widget into a chat the way /new will. The bot, started with the
// same database, keeps it alive: it edits the data every 5 seconds and answers the period tabs.
//
//   DATABASE_URL=sqlite://data/coinbeat.db bun run send-widget <chat id> <language> <quote> <coin…>
//   DATABASE_URL=sqlite://data/coinbeat.db bun run send-widget 362695653 ru RUB btc eth ton
import { createContainer } from "#app/container.ts";
import { MIGRATIONS } from "#app/migrations/index.ts";
import { normalizeSymbol } from "#entities/market/index.ts";
import { buildWidgets } from "#entities/widget/index.ts";
import { MAX_COINS } from "#shared/codec/index.ts";
import { parseConfig } from "#shared/config/index.ts";
import { migrate, openDatabase } from "#shared/db/index.ts";
import { LANGUAGES, type Language } from "#shared/i18n/index.ts";
import { createLog } from "#shared/log/index.ts";

const [chat = "", lang = "", quote = "", ...inputs] = Bun.argv.slice(2);
const chatId = Number(chat);
const coins = inputs.map((input) => normalizeSymbol(input) ?? input.toUpperCase());
if (!Number.isSafeInteger(chatId) || !LANGUAGES.includes(lang as Language) || !quote || coins.length === 0) {
  console.error("Usage: bun run send-widget <chat id> <language> <quote> <coin…>");
  process.exit(1);
}
if (coins.length > MAX_COINS) {
  console.error(`A widget shows at most ${MAX_COINS} coins`);
  process.exit(1);
}

const config = parseConfig(Bun.env, "dev");
const log = createLog(config.logLevel);
const db = await openDatabase(config.databaseUrl);
await migrate(db, MIGRATIONS);
const container = createContainer(config, log, db, await buildWidgets());
try {
  const send = container.resolve("sendWidgetAction");
  const sent = await send({ chatId, userId: chatId, coins, quote: quote.toUpperCase(), lang: lang as Language });
  console.log(`Sent widget ${sent.widgetId} as message ${sent.messageId}`);
} finally {
  container.resolve("binance").close();
  container.resolve("okx").close();
  await db.sql.close();
}
