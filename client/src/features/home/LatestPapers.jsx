import { FileText, Upload } from 'lucide-react';
import { Link } from 'react-router';

import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { PaperList } from '@/components/PaperList';
import { Button } from '@/components/ui/button';
import { searchPapers } from '@/features/search/api';
import { useRequest } from '@/lib/useRequest';

const SHOWN = 6;

/** The newest papers from every school. Has its own request, so a failure here leaves the school picker alone. */
export function LatestPapers() {
  const { data, error, isLoading, retry } = useRequest('latest-papers', () => searchPapers({ sort: 'newest' }));
  return (
    <section aria-labelledby="latest-papers" className="flex flex-col gap-4">
      <h2 id="latest-papers" className="text-lg font-semibold">
        Latest papers
      </h2>
      {isLoading && <PaperList isLoading showSchool />}
      {error && <ErrorState error={error} onRetry={retry} />}
      {data?.items.length === 0 && <NoPapers />}
      {data?.items.length > 0 && <PaperList papers={data.items.slice(0, SHOWN)} showSchool />}
    </section>
  );
}

function NoPapers() {
  return (
    <EmptyState
      icon={FileText}
      title="Be the first to upload"
      description="No papers have been shared yet."
      action={
        <Button asChild>
          <Link to="/upload">
            <Upload aria-hidden="true" />
            Upload a paper
          </Link>
        </Button>
      }
    />
  );
}
