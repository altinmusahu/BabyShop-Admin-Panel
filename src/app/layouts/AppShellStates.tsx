/**
 * Shown before the translations are loaded, so the text is fixed French: the first paint while
 * messages load, and a crash of the whole app (no layout, no translations to rely on).
 */
export function AppLoading() {
  return (
    <div role="status" className="grid min-h-dvh place-items-center">
      <span className="sr-only">Chargement…</span>
      <span
        aria-hidden="true"
        className="size-10 animate-spin rounded-full border-4 border-line border-t-deep"
      />
    </div>
  );
}

export function AppCrash() {
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <div
        role="alert"
        className="flex max-w-md flex-col items-center gap-4 rounded-card bg-white p-8 text-center ring-2 ring-line ring-inset"
      >
        <h1 className="text-heading">Le back-office n’a pas pu démarrer.</h1>
        <p>Rechargez la page. Si cela se reproduit, prévenez l’équipe technique.</p>
        <button
          type="button"
          onClick={() => {
            window.location.reload();
          }}
          className="min-h-12 cursor-pointer rounded-full bg-deep px-6 font-display font-semibold text-white"
        >
          Recharger
        </button>
      </div>
    </main>
  );
}
