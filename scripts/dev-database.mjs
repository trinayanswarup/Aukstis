// Lets you run the site without a Supabase account: npm run db:local
//
// It starts the temporary database and answers the only two requests the site
// makes, in the same way Supabase does. Every booking is gone when you stop it.
import { createServer } from "node:http";
import { startLocalDatabase } from "./local-database.mjs";

const PORT = 54321;
const database = await startLocalDatabase();
const visitor = await database.connect("anon");
const owner = await database.connect("postgres");

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  const action = `${request.method} ${pathname}`;
  let answer;
  let status = 200;
  try {
    if (action === "GET /rest/v1/units") {
      answer = (await visitor.query("select * from units order by floor")).rows;
    } else if (action === "POST /rest/v1/rpc/book_unit") {
      const body = JSON.parse(Buffer.concat(await request.toArray()).toString());
      const result = await visitor.query("select book_unit($1, $2, $3, $4) as answer", [
        body.p_floor,
        body.p_name,
        body.p_email,
        body.p_message,
      ]);
      answer = result.rows[0].answer;
      const saved = await owner.query("select floor, name, email, message from bookings");
      console.log(`Booking request for floor ${body.p_floor}: ${answer}. Saved bookings:`);
      console.table(saved.rows);
    } else {
      status = 404;
      answer = { message: "Not found" };
    }
  } catch (error) {
    status = 400;
    answer = { code: error.code, message: error.message };
  }
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(answer));
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Local database is ready at http://127.0.0.1:${PORT}. Press Ctrl+C to stop.`);
});

process.on("SIGINT", async () => {
  server.close();
  await visitor.end();
  await owner.end();
  await database.stop();
  process.exit();
});
