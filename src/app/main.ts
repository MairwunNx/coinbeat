// Coinbeat's entry point: read the environment, migrate the database, serve /health, read updates.
import { version } from "#package.json";
import { ConfigError, parseConfig } from "#shared/config/index.ts";
import { migrate, openDatabase } from "#shared/db/index.ts";
import { createLog, describeError } from "#shared/log/index.ts";
import { updateType } from "#shared/telegram/index.ts";
import { createContainer } from "./container.ts";
import { startHttp } from "./http.ts";
import { MIGRATIONS } from "./migrations/index.ts";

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

const container = createContainer(config, log, db);
const server = startHttp(config.port, config.version);
log.info("http.ready", { port: server.port ?? config.port });

const polling = container.resolve("polling");
const shutdown = (signal: string) => {
  log.info("stopping", { signal });
  polling.stop();
};
process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

try {
  await polling.start((update) => log.info("update", { type: updateType(update), id: update.update_id }));
} catch (error) {
  log.error("polling.stopped", { error: describeError(error) });
  process.exitCode = 1;
} finally {
  await server.stop();
  await db.sql.close();
  log.info("stopped");
}
