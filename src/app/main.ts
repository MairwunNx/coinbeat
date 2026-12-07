// Coinbeat's entry point. For now it only reports which version runs.
import { version } from "#package.json";

console.log(`coinbeat ${Bun.env["APP_VERSION"] ?? version}`);
