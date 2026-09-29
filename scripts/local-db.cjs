// Starts a local Postgres cluster without Docker (used because Docker Desktop
// isn't available in this dev environment). Keeps running until killed.
const EmbeddedPostgres = require("embedded-postgres").default ?? require("embedded-postgres");
const fs = require("fs");
const path = require("path");

const databaseDir = path.join(__dirname, "..", ".pgdata");
const pg = new EmbeddedPostgres({
  databaseDir,
  user: "tzampas",
  password: "tzampas",
  port: 5432,
  persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
});

async function main() {
  // initdb refuses a non-empty dir, so only initialise on first run.
  if (!fs.existsSync(path.join(databaseDir, "PG_VERSION"))) await pg.initialise();
  await pg.start();
  try {
    await pg.createDatabase("tzampas");
  } catch {
    // already exists, fine
  }
  console.log("Postgres ready on port 5432 (db: tzampas)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

process.on("SIGINT", async () => {
  await pg.stop();
  process.exit(0);
});
process.on("SIGTERM", async () => {
  await pg.stop();
  process.exit(0);
});
