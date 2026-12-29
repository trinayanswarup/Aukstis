import { readFileSync } from "node:fs";
import type { Client } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, test } from "vitest";
import units from "@/data/units.json";
import { startLocalDatabase } from "@/scripts/local-database.mjs";

let database: Awaited<ReturnType<typeof startLocalDatabase>>;
let owner: Client;
let visitor: Client;

beforeAll(async () => {
  database = await startLocalDatabase();
  owner = await database.connect("postgres");
  visitor = await database.connect("anon");
}, 60_000);

afterAll(async () => {
  await owner?.end();
  await visitor?.end();
  await database?.stop();
});

// Deleting a booking also makes its unit available again.
beforeEach(async () => {
  await owner.query("delete from bookings");
});

async function book(client: Client, floor: number, email = "ona@example.com") {
  const result = await client.query(
    "select book_unit($1, 'Ona', $2, 'Hello') as answer",
    [floor, email],
  );
  return result.rows[0].answer;
}

async function statusOf(floor: number) {
  const result = await visitor.query("select status from units where floor = $1", [floor]);
  return result.rows[0].status;
}

describe("units", () => {
  test("a visitor can read all 12, and they match data/units.json", async () => {
    const result = await visitor.query("select * from units order by floor");
    expect(result.rows).toHaveLength(12);
    expect(result.rows).toEqual(units);
  });

  test("a visitor can't change them", async () => {
    await expect(visitor.query("update units set price_eur = 1")).rejects.toThrow("permission denied");
    await expect(visitor.query("delete from units")).rejects.toThrow("permission denied");
  });
});

describe("booking", () => {
  test("a booking is saved and the unit becomes reserved", async () => {
    expect(await book(visitor, 1)).toBe("booked");
    expect(await statusOf(1)).toBe("reserved");

    const saved = await owner.query("select floor, name, email, message from bookings");
    expect(saved.rows).toEqual([
      { floor: 1, name: "Ona", email: "ona@example.com", message: "Hello" },
    ]);
  });

  test("a second booking for the same unit is refused", async () => {
    expect(await book(visitor, 1)).toBe("booked");
    expect(await book(visitor, 1, "jonas@example.com")).toBe("taken");
  });

  test("20 people book at the same moment and exactly one succeeds", async () => {
    const people = await Promise.all(Array.from({ length: 20 }, () => database.connect("anon")));
    const answers = await Promise.all(people.map((person, i) => book(person, 1, `p${i}@example.com`)));
    await Promise.all(people.map((person) => person.end()));

    expect(answers.filter((answer) => answer === "booked")).toHaveLength(1);
    expect(answers.filter((answer) => answer === "taken")).toHaveLength(19);
    const saved = await owner.query("select * from bookings");
    expect(saved.rows).toHaveLength(1);
  });

  test("the second person waits while the first is still booking, then is refused", async () => {
    const second = await database.connect("anon");

    // The first booking has started but isn't final until "commit".
    await visitor.query("begin");
    expect(await book(visitor, 1)).toBe("booked");
    const secondAnswer = book(second, 1, "jonas@example.com");
    await waitUntilSomeoneIsBlocked();
    await visitor.query("commit");

    expect(await secondAnswer).toBe("taken");
    await second.end();
  });

  test("the unique rule refuses a second booking even without book_unit", async () => {
    const insert = "insert into bookings (floor, name, email) values (1, 'Ona', 'ona@example.com')";
    await owner.query(insert);
    await expect(owner.query(insert)).rejects.toThrow("bookings_floor_key");
  });

  test("a unit set back to available by mistake still can't be booked twice", async () => {
    await book(visitor, 1);
    await owner.query("update units set status = 'available' where floor = 1");
    expect(await book(visitor, 1, "jonas@example.com")).toBe("taken");
  });

  test("a reserved unit and a floor that doesn't exist can't be booked", async () => {
    expect(await statusOf(4)).toBe("reserved");
    expect(await book(visitor, 4)).toBe("taken");
    expect(await book(visitor, 13)).toBe("taken");
  });

  test("a wrong email is refused and the unit stays available", async () => {
    await expect(book(visitor, 1, "not-an-email")).rejects.toThrow("bookings_email_check");
    expect(await statusOf(1)).toBe("available");
  });

  test("deleting a booking makes the unit available again", async () => {
    await book(visitor, 1);
    await owner.query("delete from bookings where floor = 1");
    expect(await statusOf(1)).toBe("available");
  });
});

describe("one booking per email address", () => {
  test("a second floor with the same address is refused and stays available", async () => {
    expect(await book(visitor, 1)).toBe("booked");
    expect(await book(visitor, 2)).toBe("email_used");
    expect(await statusOf(2)).toBe("available");
  });

  test("capital letters don't get around it", async () => {
    await book(visitor, 1, "ona@example.com");
    expect(await book(visitor, 2, "ONA@Example.com")).toBe("email_used");
  });

  test("one address books 8 floors at the same moment and gets exactly one", async () => {
    const floors = [1, 2, 3, 5, 6, 8, 9, 11];
    const tabs = await Promise.all(floors.map(() => database.connect("anon")));
    const answers = await Promise.all(tabs.map((tab, i) => book(tab, floors[i])));
    await Promise.all(tabs.map((tab) => tab.end()));

    expect(answers.filter((answer) => answer === "booked")).toHaveLength(1);
    expect(answers.filter((answer) => answer === "email_used")).toHaveLength(7);
    const reserved = await owner.query(
      "select floor from units where status = 'reserved' and floor = any($1)", [floors]);
    const saved = await owner.query("select floor from bookings");
    expect(reserved.rows).toEqual(saved.rows);
    expect(saved.rows).toHaveLength(1);
  });

  test("the rule holds even without book_unit", async () => {
    await owner.query("insert into bookings (floor, name, email) values (1, 'Ona', 'ona@example.com')");
    await expect(
      owner.query("insert into bookings (floor, name, email) values (2, 'Ona', 'Ona@example.com')"),
    ).rejects.toThrow("bookings_email_key");
  });

  test("after deleting the booking, the address can book again", async () => {
    await book(visitor, 1);
    await owner.query("delete from bookings where floor = 1");
    expect(await book(visitor, 2)).toBe("booked");
  });

  test("the update file gives an older database the same rule", async () => {
    const source = "select prosrc from pg_proc where proname = 'book_unit'";
    const wanted = await owner.query(source);
    await owner.query(`
      drop index bookings_email_key;
      create or replace function book_unit(p_floor int, p_name text, p_email text, p_message text)
      returns text language sql security definer as $$ select 'old' $$;
    `);
    await owner.query(readFileSync("supabase/updates/one-booking-per-email.sql", "utf8"));

    expect((await owner.query(source)).rows).toEqual(wanted.rows);
    expect(await book(visitor, 1)).toBe("booked");
    expect(await book(visitor, 2)).toBe("email_used");
  });
});

describe("privacy", () => {
  test.each([
    ["read", "select * from bookings"],
    ["count", "select count(*) from bookings"],
    ["add", "insert into bookings (floor, name, email) values (2, 'A', 'a@example.com')"],
    ["change", "update bookings set name = 'A'"],
    ["delete", "delete from bookings"],
  ])("a visitor can't %s bookings", async (_action, query) => {
    await book(visitor, 1);
    await expect(visitor.query(query)).rejects.toThrow("permission denied for table bookings");
  });

  test("a refused booking says nothing about the person who booked", async () => {
    await book(visitor, 1, "secret@example.com");
    const result = await visitor.query("select * from book_unit(1, 'Jonas', 'jonas@example.com', '')");
    expect(result.rows).toEqual([{ book_unit: "taken" }]);
  });
});

async function waitUntilSomeoneIsBlocked() {
  await expect
    .poll(async () => {
      const waiting = await owner.query("select 1 from pg_stat_activity where wait_event_type = 'Lock'");
      return waiting.rows.length;
    })
    .toBe(1);
}
