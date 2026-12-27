import { expect, test } from "vitest";
import units from "@/data/units.json";
import { roomImages } from "@/lib/images";
import { planLayouts } from "@/lib/planLayouts";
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

test("the flat plans and the 3D layouts have the same rooms", () => {
  for (const [bedrooms, flatRooms] of Object.entries(planRooms)) {
    const rooms = planLayouts[Number(bedrooms)].rooms.filter((room) => room.image);
    expect(rooms.map((room) => room.name)).toEqual(flatRooms.map((room) => room.name));
  }
});
