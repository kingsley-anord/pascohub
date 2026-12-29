import { useParams } from 'react-router';

import { ErrorState } from '@/components/ErrorState';
import { LoadingStar } from '@/components/LoadingStar';
import { PageHeader } from '@/components/PageHeader';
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

  if (isLoading) return <LoadingStar message="Opening the paper" className="min-h-dvh pt-24" />;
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
