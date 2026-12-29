import { LoaderCircle } from 'lucide-react';

/** Shown for a moment while the first page's code loads. */
export function AppLoading() {
  return (
    <div role="status" className="grid min-h-dvh place-content-center text-brand">
      <LoaderCircle className="size-8 animate-spin" aria-hidden="true" />
      <span className="sr-only">Loading PascoBooks</span>
    </div>
  );
}
