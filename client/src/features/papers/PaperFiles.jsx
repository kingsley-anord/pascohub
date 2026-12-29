import { FileText } from 'lucide-react';
import { useState } from 'react';

import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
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
          <PageImage url={file.url} alt={`${name}, page ${index + 1} of ${files.length}`} />
        </li>
      ))}
    </ol>
  );
}

/** Loads when it comes near the screen. Tapping it opens the full image. */
function PageImage({ url, alt }) {
  const [status, setStatus] = useState('loading');
  if (status === 'failed') {
    return <ErrorState error={{ message: "This page didn't load." }} onRetry={() => setStatus('loading')} />;
  }
  return (
    <a href={url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg border bg-white">
      <img
        src={url}
        alt={alt}
        loading="lazy"
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('failed')}
        // The space it keeps while loading stops every page from loading at once.
        className={cn('w-full', status === 'loading' && 'min-h-dvh animate-pulse bg-gray-200')}
      />
      <span className="sr-only">Opens the full image in a new tab</span>
    </a>
  );
}

/** Phones can't show a PDF inside a page, so they get only the button. */
function PdfFile({ url, name }) {
  return (
    <div className="flex flex-col gap-4">
      <Button asChild size="lg" variant="secondary">
        <a href={url} target="_blank" rel="noreferrer">
          <FileText aria-hidden="true" />
          Open PDF
        </a>
      </Button>
      <iframe
        src={url}
        title={`${name}, PDF`}
        loading="lazy"
        className="hidden h-dvh w-full rounded-lg border bg-white md:block"
      />
    </div>
  );
}
