import { FileText } from 'lucide-react';

import { cn } from '@/lib/utils';

/** The first page of a paper, or a PDF badge. Give it a size with `className`. Decoration: the text beside it says the same. */
export function PaperPicture({ paper, className }) {
  const frame = cn('shrink-0 rounded-sm border', className);
  if (paper.fileKind === 'PDF' || !paper.thumbUrl) {
    return (
      <div className={cn('grid place-content-center justify-items-center gap-1 bg-gray-50 text-gray-600', frame)}>
        <FileText className="size-8" aria-hidden="true" />
        <span className="text-sm font-semibold">PDF</span>
      </div>
    );
  }
  return <img src={paper.thumbUrl} alt="" loading="lazy" className={cn('bg-white object-cover object-top', frame)} />;
}
