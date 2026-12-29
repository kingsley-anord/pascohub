import { FileText } from 'lucide-react';
import { useEffect, useState } from 'react';

import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { LoadingStar } from '@/components/LoadingStar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** The paper itself: its photos in order, or its PDF (FR-PAP-02). */
export function PaperFiles({ paper }) {
  const { files, fileKind, course, year } = paper;
  const name = `${course.code} ${year}`;
  if (files.length === 0) return <EmptyState icon={FileText} title="This paper has no pages" />;
  if (fileKind === 'PDF') return <PdfFile url={files[0].url} name={name} />;
  return (
    <ol aria-label="Pages" className="flex flex-col gap-4">
      {files.map((file, index) => (
        <li key={file.id}>
          <PageImage url={file.url} name={name} number={index + 1} count={files.length} />
        </li>
      ))}
    </ol>
  );
}

/** Loads when it comes near the screen. Tapping it opens the full image. */
function PageImage({ url, name, number, count }) {
  const [status, setStatus] = useState('loading');
  const isLoading = status === 'loading';
  const page = `page ${number} of ${count}`;
  if (status === 'failed') {
    return <ErrorState error={{ message: "This page didn't load." }} onRetry={() => setStatus('loading')} />;
  }
  return (
    <div className="relative">
      <a href={url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg border bg-white">
        <img
          src={url}
          alt={`${name}, ${page}`}
          loading="lazy"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('failed')}
          // The space it keeps while loading stops every page from loading at once.
          className={cn('w-full', isLoading && 'min-h-dvh bg-card text-transparent')}
        />
        <span className="sr-only">Opens the full image in a new tab</span>
      </a>
      {/* Read out for the first page only, or a screen reader would hear ten at once. */}
      {isLoading && <LoadingStar message={`Opening ${page}`} isQuiet={number > 1} className={OVER} />}
    </div>
  );
}

const OVER = 'pointer-events-none absolute inset-x-4 top-24'; // near the top: a page is taller than the screen
const PDF_LIMIT_MS = 30_000;

/** Phones can't show a PDF inside a page, so they get only the button. */
function PdfFile({ url, name }) {
  // A browser without its own PDF viewer never says that it is done.
  const [isLoading, setIsLoading] = useState(() => navigator.pdfViewerEnabled !== false);
  useEffect(() => {
    // Not every browser says so when a PDF fails, and the star must not stay for ever.
    const timer = setTimeout(() => setIsLoading(false), PDF_LIMIT_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="flex flex-col gap-4">
      <Button asChild size="lg" variant="secondary">
        <a href={url} target="_blank" rel="noreferrer">
          <FileText aria-hidden="true" />
          Open PDF
        </a>
      </Button>
      <div className="relative hidden md:block">
        <iframe
          src={url}
          title={`${name}, PDF`}
          loading="lazy"
          onLoad={() => setIsLoading(false)}
          className={cn('h-dvh w-full rounded-lg border', isLoading ? 'bg-card' : 'bg-white')}
        />
        {isLoading && <LoadingStar message="Opening the PDF" className={OVER} />}
      </div>
    </div>
  );
}
