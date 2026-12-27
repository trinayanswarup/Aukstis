-- Made from data/units.json by "npm run units:seed". Don't edit by hand.
-- Floors that already exist are left alone, so running this twice is safe.

insert into public.units
select * from jsonb_populate_recordset(null::public.units, $units$
[
  { "floor": 1, "bedrooms": 4, "bathrooms": 2, "area_m2": 138, "terrace_m2": 40, "price_eur": 462000, "status": "available", "description": "The largest terrace in the building, at the height of the treetops. Four bedrooms sit along the quiet north side." },
  { "floor": 2, "bedrooms": 4, "bathrooms": 2, "area_m2": 138, "terrace_m2": 14, "price_eur": 478000, "status": "available", "description": "A family layout with the kitchen in the middle and the bedrooms on both sides. Morning sun in the kitchen." },
  { "floor": 3, "bedrooms": 3, "bathrooms": 2, "area_m2": 138, "terrace_m2": 14, "price_eur": 489000, "status": "available", "description": "One bedroom fewer than the floor below, and a living room that runs the full width of the south side." },
  { "floor": 4, "bedrooms": 3, "bathrooms": 2, "area_m2": 138, "terrace_m2": 14, "price_eur": 505000, "status": "reserved", "description": "The top of the wide part of the tower. The river comes into view from the living room." },
  { "floor": 5, "bedrooms": 3, "bathrooms": 2, "area_m2": 112, "terrace_m2": 26, "price_eur": 498000, "status": "available", "description": "The tower steps in here, so this floor gets the roof of the one below as a terrace." },
  { "floor": 6, "bedrooms": 3, "bathrooms": 2, "area_m2": 112, "terrace_m2": 10, "price_eur": 476000, "status": "available", "description": "Three bedrooms in a compact plan. The terrace opens from both the kitchen and the living room." },
  { "floor": 7, "bedrooms": 2, "bathrooms": 2, "area_m2": 112, "terrace_m2": 10, "price_eur": 484000, "status": "reserved", "description": "Two large bedrooms, each with its own bathroom, and a separate study corner." },
  { "floor": 8, "bedrooms": 2, "bathrooms": 2, "area_m2": 112, "terrace_m2": 10, "price_eur": 497000, "status": "available", "description": "The same plan as the seventh floor, with a clearer line to the Old Town roofs." },
  { "floor": 9, "bedrooms": 2, "bathrooms": 1, "area_m2": 86, "terrace_m2": 26, "price_eur": 472000, "status": "available", "description": "The second step in the tower, with a wide terrace and windows on all four sides." },
  { "floor": 10, "bedrooms": 2, "bathrooms": 1, "area_m2": 86, "terrace_m2": 8, "price_eur": 451000, "status": "reserved", "description": "Two bedrooms facing east, and an open kitchen facing the river." },
  { "floor": 11, "bedrooms": 1, "bathrooms": 1, "area_m2": 86, "terrace_m2": 8, "price_eur": 459000, "status": "available", "description": "One bedroom and one very large living space. Good for someone who works from home." },
  { "floor": 12, "bedrooms": 1, "bathrooms": 1, "area_m2": 86, "terrace_m2": 8, "price_eur": 540000, "status": "available", "description": "The top floor. Higher ceilings than the rest of the building, and nobody above you." }
]
$units$)
on conflict (floor) do nothing;
