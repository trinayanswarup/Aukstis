// Shown instead of the site when the window is narrower than 900px.
export default function SmallScreenMessage() {
  return (
    <main className="flex min-h-dvh flex-col justify-center gap-3 bg-pine px-8 text-white min-[900px]:hidden">
      <h1 className="text-4xl font-semibold">Aukštis</h1>
      <p className="max-w-xs text-lg">
        This site is best viewed on a computer. Please open it in a wider
        window.
      </p>
    </main>
  );
}
