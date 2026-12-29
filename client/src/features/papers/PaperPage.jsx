import { useParams } from 'react-router';

import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import { Skeleton } from '@/components/ui/skeleton';
import { NotFoundPage } from '@/features/notFound/NotFoundPage';
import { useHasToken } from '@/lib/auth';
import { useRequest } from '@/lib/useRequest';

import { getPaper } from './api';
import { PaperDetails } from './PaperDetails';

export default function PaperPage() {
  const { id } = useParams();
  // Loads again when the person is signed out, because the answer depends on who asks.
  const key = `paper:${id}:${useHasToken() ? 'user' : 'guest'}`;
  const { data, error, isLoading, retry } = useRequest(key, () => getPaper(id));

  if (isLoading) return <PaperSkeleton />;
  if (error?.code === 'NOT_FOUND') return <NotFoundPage />;
  if (error) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Paper" />
        <ErrorState error={error} onRetry={retry} />
      </div>
    );
  }
  return <PaperDetails key={key} paper={data.paper} onHidden={retry} />;
}

function PaperSkeleton() {
  return (
    <div role="status" aria-label="Loading the paper" className="grid gap-6 lg:grid-cols-3">
      <div className="flex flex-col gap-3 lg:order-last">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
      <Skeleton className="h-dvh lg:col-span-2" />
    </div>
  );
}
