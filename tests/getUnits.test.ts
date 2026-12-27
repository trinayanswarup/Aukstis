import { createServer, type RequestListener, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import savedUnits from "@/data/units.json";
import { getUnits } from "@/lib/getUnits";

let server: Server | undefined;

// Starts a pretend Supabase that answers every request in the given way.
async function pretendDatabase(answer: RequestListener) {
  server = createServer(answer);
  await new Promise<void>((ready) => server!.listen(0, "127.0.0.1", ready));
  const { port } = server.address() as AddressInfo;
  vi.stubEnv("SUPABASE_URL", `http://127.0.0.1:${port}`);
}

function reply(status: number, body: unknown): RequestListener {
  return (_request, response) => {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify(body));
  };
}

beforeEach(() => {
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "test");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  server?.closeAllConnections();
  server?.close();
  server = undefined;
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const savedCopy = savedUnits.map((unit) => ({ ...unit, status: "unknown" }));

test("returns the units from the database when it works", async () => {
  const fromDatabase = savedUnits.map((unit) => ({ ...unit, price_eur: 1 }));
  await pretendDatabase(reply(200, fromDatabase));
  expect(await getUnits()).toEqual(fromDatabase);
});

test("uses the saved copy when the settings are missing", async () => {
  vi.stubEnv("SUPABASE_URL", "");
  expect(await getUnits()).toEqual(savedCopy);
});

test("uses the saved copy when the database is switched off", async () => {
  vi.stubEnv("SUPABASE_URL", "http://127.0.0.1:1");
  expect(await getUnits()).toEqual(savedCopy);
}, 10_000);

test("uses the saved copy when the database returns an error", async () => {
  await pretendDatabase(reply(500, { message: "broken" }));
  expect(await getUnits()).toEqual(savedCopy);
}, 10_000);

test("uses the saved copy when the units table is empty", async () => {
  await pretendDatabase(reply(200, []));
  expect(await getUnits()).toEqual(savedCopy);
});

test("stops waiting after about 2.5 seconds when the database never answers", async () => {
  await pretendDatabase(() => {});
  const start = Date.now();
  expect(await getUnits()).toEqual(savedCopy);
  expect(Date.now() - start).toBeLessThan(3500);
}, 10_000);
