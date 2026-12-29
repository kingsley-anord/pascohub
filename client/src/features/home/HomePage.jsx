import { School } from 'lucide-react';
import { useNavigate } from 'react-router';

import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useSession } from '@/features/auth/session';
import { getSchools } from '@/features/schools/api';
import { SchoolPicker } from '@/features/schools/SchoolPicker';
import { useRequest } from '@/lib/useRequest';

import { LatestPapers } from './LatestPapers';
import { SchoolShortcuts } from './SchoolShortcuts';

/** S-01: pick a school to see its papers, or open one of the newest from any school. */
export default function HomePage() {
  return (
    <div className="flex flex-col gap-8">
      <title>PascoHub: past exam questions</title>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 md:py-6 md:text-center">
        <div>
          <Greeting />
          <h1 className="mt-1 text-4xl font-bold tracking-tight">
            Find your <span className="block text-brand">past papers</span>
          </h1>
        </div>
        <SchoolSearch />
        <SchoolShortcuts />
      </div>
      <LatestPapers />
    </div>
  );
}

function Greeting() {
  const { status, user } = useSession();
  if (status === 'restoring') return <Skeleton className="h-6 w-32 md:mx-auto" />;
  return <p className="font-medium wrap-break-word text-gray-600">{user ? `Hi, ${user.nickname}` : 'Welcome'}</p>;
}

/** Picking a school opens its papers (S-02). The picker shares this list, so it is loaded once. */
function SchoolSearch() {
  const navigate = useNavigate();
  const { data, error, isLoading, retry } = useRequest('schools', getSchools);

  if (isLoading) {
    return (
      <div role="status" aria-label="Loading the schools">
        <Skeleton className="h-14 rounded-full" />
      </div>
    );
  }
  if (error) return <ErrorState error={error} onRetry={retry} />;
  if (data.items.length === 0) {
    return (
      <EmptyState
        icon={School}
        title="No schools to show yet"
        description="The list of schools came back empty. Try again in a moment."
        action={
          <Button variant="outline" onClick={retry}>
            Try again
          </Button>
        }
      />
    );
  }
  return (
    <div className="text-left">
      <SchoolPicker
        label="Find your school"
        isSearch
        value={null}
        isRequired={false} // its message would push the papers down under a tap, which then misses
        onChange={(school) => {
          if (school) navigate(`/search?school=${encodeURIComponent(school.slug)}`);
        }}
      />
    </div>
  );
}
