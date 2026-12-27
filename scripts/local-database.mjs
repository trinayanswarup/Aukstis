// Starts a temporary, real Postgres on this computer with our tables and units.
// The tests use it, and so does "npm run db:local".
import { mkdtempSync, readFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import EmbeddedPostgres from "embedded-postgres";
import pg from "pg";

// Copies how a new Supabase project looks before our own schema runs. Supabase
// gives visitors full access to new tables by default, so we do the same here.
const LIKE_SUPABASE = `
  create role anon nologin;
  create role authenticated nologin;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;
`;

function findFreePort() {
  return new Promise((resolve) => {
    const server = createServer().listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

export async function startLocalDatabase() {
  const port = await findFreePort();
  const postgres = new EmbeddedPostgres({
    databaseDir: mkdtempSync(join(tmpdir(), "aukstis-")),
    port,
    persistent: false,
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
    onLog: () => {},
    onError: () => {},
  });
  await postgres.initialise();
  await postgres.start();

  // role "postgres" is you, the owner. Role "anon" is a website visitor.
  async function connect(role) {
    const client = new pg.Client({
      host: "127.0.0.1",
      port,
      user: "postgres",
      password: "password",
    });
    await client.connect();
    await client.query(`set role ${role}`);
    return client;
  }

  const owner = await connect("postgres");
  await owner.query(LIKE_SUPABASE);
  await owner.query(readFileSync("supabase/schema.sql", "utf8"));
  await owner.query(readFileSync("supabase/seed.sql", "utf8"));
  await owner.end();

  return { connect, stop: () => postgres.stop() };
}
