import { FileText } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

/**
 * The first page of a paper, over a box with an icon that shows until the page has loaded, and stays if it can't.
 * Give it a size with `className`. Decoration: the text beside it says the same.
 */
export function PaperPicture({ paper: { fileKind, thumbUrl }, className }) {
  const [status, setStatus] = useState('loading');
  return (
    <div className={cn('relative shrink-0 overflow-hidden rounded-sm border bg-gray-50 text-gray-600', className)}>
      <div className="grid size-full place-content-center justify-items-center gap-1">
        <FileText className="size-8" aria-hidden="true" />
        {fileKind === 'PDF' && <span className="text-sm font-semibold">PDF</span>}
      </div>
      {thumbUrl && status !== 'failed' && (
        <img
          src={thumbUrl}
          alt=""
          loading="lazy"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('failed')}
          className={cn('absolute inset-0 size-full object-cover object-top', status === 'loaded' && 'bg-white')}
        />
      )}
    </div>
  );
}
