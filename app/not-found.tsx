import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex h-dvh flex-col items-start justify-center gap-4 px-16">
      <h1 className="text-5xl font-semibold">There is no such floor</h1>
      <p className="text-xl">Aukštis has floors 1 to 12.</p>
      <Link href="/" className="text-xl underline underline-offset-4 hover:text-amber">
        Back to the building
      </Link>
    </main>
  );
}
