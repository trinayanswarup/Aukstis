# Aukštis

A website for an apartment tower in Vilnius. Visitors pick a floor, look at the
apartment and request a booking.

**The building is fictional.** The apartments, prices and descriptions are
invented, and nothing here is for sale.

**This project is AI-assisted.** Most of the code, the placeholder images, the
realistic room pictures and the texts were made with the help of AI.

Built with Next.js, TypeScript, Tailwind and Supabase. It is meant to run on the
free plans of Supabase and Vercel.

## Run it on your computer

You need Node.js 22 or newer. You don't need a Supabase account.

1. `npm install`
2. Copy `.env.example` to a new file called `.env.local`.
3. `npm run db:local` starts a temporary database. Leave it running.
4. In a second terminal, `npm run dev`, then open http://localhost:3000.

On Windows, keep the project in a folder with a short path, such as
`C:\projects\aukstis`. The temporary database fails to start in very long paths.

## Commands

| Command                  | What it does                                                |
| ------------------------ | ----------------------------------------------------------- |
| `npm test`               | Runs all tests, including double booking on a real Postgres |
| `npm run check`          | Checks types and code style                                 |
| `npm run units:pull`     | Updates the backup copy from the database                   |
| `npm run units:seed`     | Rebuilds `supabase/seed.sql` from `data/units.json`         |
| `npm run check:supabase` | Tests your real Supabase project as a visitor               |

## Where things are

| File                     | What it is                                              |
| ------------------------ | ------------------------------------------------------- |
| `lib/filterUnits.ts`     | The filter logic                                        |
| `lib/images.ts`          | The list of all images                                  |
| `lib/floorShapes.ts`     | The clickable outline of each floor                     |
| `lib/planLayouts.ts`     | Rooms, doors, windows and furniture of each floor plan  |
| `components/FloorView.tsx` | The page of one floor: plan, rooms, buttons, panel     |
| `components/phone`       | The light version for phones: tower, photos and booking |
| `components/ScreenSwitch.tsx` | Chooses between the phone version and the full site |
| `components/plan3d`      | Draws the floor plans as a 3D model                     |
| `lib/walkPath.ts`        | The way from one room to the next, through the doors    |
| `components/rooms`       | The realistic rooms, and walking from one to the next   |
| `lib/roomPhotos.ts`      | Which layouts have realistic pictures of the rooms      |
| `lib/planRooms.ts`       | The clickable rooms on the flat floor plan images       |
| `lib/getUnits.ts`        | Reads the units, or the saved copy if that fails        |
| `app/actions.ts`         | Saves a booking                                         |
| `supabase/schema.sql`    | Tables, access rules and the booking function           |
| `supabase/updates`       | Changes for a database that already exists              |
| `data/units.json`        | Starting data and backup copy of the units              |

## How booking works

- The first request reserves the apartment at once. A `unique` rule in the
  database makes a second booking for the same floor impossible.
- Each email address can book one floor. A second `unique` rule enforces this.
- Visitors can't read, change or delete bookings. They can only call the
  `book_unit` function, which answers "booked", "taken" or "email_used".
- To cancel, delete the row from `bookings` in the Supabase dashboard. The
  apartment becomes available again by itself.
- If the database can't be reached, the site shows the saved copy, says that
  availability is unknown and turns booking off.
- Email addresses aren't verified, so someone could still invent addresses to
  book more floors. The form also shows whether an address already has a booking.
  That is fine for a demo but not for a real building.

## Use your own images

1. Put your files in `public/images` and change the paths in `lib/images.ts`.
   The tower image should be 16:9, for example 1920 × 1080.
2. Redraw the outlines in `lib/floorShapes.ts`. Each floor is a list of "x,y"
   points measured in a 1920 × 1080 image.
3. The 3D floor plans are not images. To change one, edit its rooms,
   doors, windows and furniture in `lib/planLayouts.ts`. All sizes are in metres.
   `view` is where a visitor stands in the realistic picture of a room, and the spot
   they look at first.
4. The floor plan and room images show while the 3D model loads, and in browsers
   that can't show 3D. To always show them, for example when you have your own
   photos, set `show3D` to `false` in `lib/images.ts`.
5. If you replace a floor plan image, make it 1430 × 850 and update the room
   positions in `lib/planRooms.ts`.

6. For realistic pictures of a layout, you need two pictures of each room, by day
   and at night: a 360 degree strip of 6144 × 2634 (`kitchen-day-360.webp`), and
   a normal one for browsers that can't show 3D (`kitchen-day.webp`). The middle of
   the strip is the direction of `view` in `lib/planLayouts.ts`. Put them in a folder such as
   `public/images/rooms/2-bedroom` and add the layout to `lib/roomPhotos.ts`.

## Photos

The realistic pictures of the tower and the rooms are not photos of a real building.
They were made from our own drawing and 3D rooms with Nano Banana Pro on Higgsfield.

The view from the windows is a photo of Vilnius by
[David Iliff (Diliff)](https://commons.wikimedia.org/wiki/File:Vilnius_Old_Town_Skyline_at_dusk,_Lithuania_-_Diliff.jpg) ([CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)).
It was made smaller, mirrored, made a little sharper at night and turned into a sunny
day with AI. The room pictures are therefore also CC BY-SA 3.0. His licence asks for
credit near the pictures: that is `components/PhotoCredit.tsx`, so keep it on the
floor pages.

The wood, stone, tiles and linen are from [Poly Haven](https://polyhaven.com) (CC0).

## Put it online

**Supabase**

1. Create a free project at https://supabase.com.
2. Open the SQL Editor. Paste in all of `supabase/schema.sql` and run it. Then do
   the same with `supabase/seed.sql`.
3. Click **Connect** and copy the project URL and the **publishable** key into
   `.env.local`. Never use the secret key in this project.
4. Run `npm run check:supabase`. Every line should say PASS. Then delete the test
   booking from the `bookings` table.

**Vercel**

1. Push the project to a GitHub repository.
2. At https://vercel.com, choose **Add New > Project** and import the repository.
3. Under **Environment Variables**, add `SUPABASE_URL` and
   `SUPABASE_PUBLISHABLE_KEY` with the values from `.env.local`.
4. Click **Deploy**.

Supabase pauses free projects after a week without activity. The site then shows
the saved copy until you restore the project from the Supabase dashboard.
