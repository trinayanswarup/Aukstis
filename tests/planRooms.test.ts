import { expect, test } from "vitest";
import units from "@/data/units.json";
import { roomImages } from "@/lib/images";
import { planRooms } from "@/lib/planRooms";

test("every apartment has a plan with the right number of clickable bedrooms", () => {
  for (const unit of units) {
    const bedrooms = planRooms[unit.bedrooms].filter((room) => room.image === "Bedroom");
    expect(bedrooms).toHaveLength(unit.bedrooms);
  }
});

test("every room opens an image that exists", () => {
  const imageNames = roomImages.map((image) => image.name);
  for (const room of Object.values(planRooms).flat()) {
    expect(imageNames).toContain(room.image);
  }
});
