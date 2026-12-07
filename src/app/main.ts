// Coinbeat's entry point: read the environment, migrate the database, build the widgets, serve /health, refresh
// shared widgets, read updates.
import { buildWidgets } from "#entities/widget/index.ts";
import { EDIT_INTERVAL_MS } from "#features/widget-refresh/index.ts";
import { version } from "#package.json";
import { ConfigError, parseConfig } from "#shared/config/index.ts";
import { migrate, openDatabase } from "#shared/db/index.ts";
import { createLog, describeError } from "#shared/log/index.ts";
import { createContainer } from "./container.ts";
import { startHttp } from "./http.ts";
import { MIGRATIONS } from "./migrations/index.ts";
import { repeat } from "./repeat.ts";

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
const server = startHttp(config.port, config.version);
log.info("http.ready", { port: server.port ?? config.port });

const refreshWidgets = container.resolve("refreshWidgetsAction");
const refreshing = repeat(
  "widgets.refresh",
  EDIT_INTERVAL_MS,
  async () => {
    const started = Date.now();
    const round = await refreshWidgets();
    log.debug("widgets.refreshed", { ...round, ms: Date.now() - started });
  },
  log,
);

const polling = container.resolve("polling");
const shutdown = (signal: string) => {
  log.info("stopping", { signal });
  polling.stop();
};
process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

try {
  await polling.start(container.resolve("handleUpdate"));
} catch (error) {
  log.error("polling.stopped", { error: describeError(error) });
  process.exitCode = 1;
} finally {
  await refreshing.stop();
  container.resolve("binance").close();
  container.resolve("okx").close();
  await server.stop();
  await db.sql.close();
  log.info("stopped");
}
