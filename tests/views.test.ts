import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import units from "@/data/units.json";
import { viewFrom } from "@/lib/views";

test("every floor has a view, and its photo exists", () => {
  for (const { floor } of units) {
    expect(existsSync(`public/images/3d/${viewFrom(floor).photo}.webp`)).toBe(true);
  }
});
