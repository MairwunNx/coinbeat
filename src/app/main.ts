// Coinbeat's entry point: read the environment, migrate the database, build the widgets, serve /health and
// /metrics, refresh shared widgets, write batches, read updates by long polling or webhook.
import { buildWidgets } from "#entities/widget/index.ts";
import { EDIT_INTERVAL_MS } from "#features/widget-refresh/index.ts";
import { version } from "#package.json";
import { ConfigError, parseConfig } from "#shared/config/index.ts";
import { migrate, openDatabase } from "#shared/db/index.ts";
import { createLog, describeError } from "#shared/log/index.ts";
import { type Update, updateType } from "#shared/telegram/index.ts";
import { createContainer } from "./container.ts";
import { startHttp } from "./http.ts";
import { createMetrics } from "./metrics.ts";
import { MIGRATIONS } from "./migrations/index.ts";
import { repeat } from "./repeat.ts";
import { createWebhook } from "./webhook.ts";

// Users seen and events wait in memory this long before they go to the database in one batch.
const FLUSH_MS = 10_000;

const readConfig = () => {
  try {
    return parseConfig(Bun.env, version);
  } catch (error) {
    if (!(error instanceof ConfigError)) throw error;
    console.error(error.message);
    process.exit(1);
  }
};

const config = readConfig();
const log = createLog(config.logLevel);
log.info("starting", { version: config.version });

const db = await openDatabase(config.databaseUrl);
const applied = await migrate(db, MIGRATIONS);
log.info("database.ready", { dialect: db.dialect, migrations: applied.length });

const widgetBuilds = await buildWidgets();
log.info("widgets.built", { languages: widgetBuilds.size });

const container = createContainer(config, log, db, widgetBuilds);
const metrics = createMetrics();
const webhook = config.webhook && createWebhook(container.resolve("telegram"), config.webhook, log);
const server = startHttp(config.port, config.version, metrics, webhook);
log.info("http.ready", { port: server.port ?? config.port });

const refreshWidgets = container.resolve("refreshWidgetsAction");
const refreshing = repeat(
  "widgets.refresh",
  EDIT_INTERVAL_MS,
  async () => {
    const started = Date.now();
    const round = await refreshWidgets();
    metrics.count("coinbeat_widget_edits_total", {}, round.edited);
    log.debug("widgets.refreshed", { ...round, ms: Date.now() - started });
  },
  log,
);

const users = container.resolve("users");
const events = container.resolve("events");
const flush = async () => {
  const [seen, recorded] = await Promise.all([users.flush(), events.flush()]);
  if (seen + recorded > 0) log.debug("batches.written", { users: seen, events: recorded });
};
const flushing = repeat("batches.flush", FLUSH_MS, flush, log);

const handleUpdate = container.resolve("handleUpdate");
const handle = (update: Update) => {
  metrics.count("coinbeat_updates_total", { type: updateType(update) });
  return handleUpdate(update);
};
const updates = webhook ? webhook.updates : container.resolve("polling");
log.info("updates.mode", { mode: webhook ? "webhook" : "polling" });
const shutdown = (signal: string) => {
  log.info("stopping", { signal });
  updates.stop();
};
process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

try {
  await updates.start(handle);
} catch (error) {
  log.error("updates.stopped", { error: describeError(error) });
  process.exitCode = 1;
} finally {
  await refreshing.stop();
  await flushing.stop();
  await flush().catch((error: unknown) => log.error("batches.failed", { error: describeError(error) }));
  container.resolve("binance").close();
  container.resolve("okx").close();
  await server.stop();
  await db.sql.close();
  log.info("stopped");
}
