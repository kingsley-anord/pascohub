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

import { BooksCard } from './BooksCard';
import { HomeTop } from './HomeTop';
import { LatestPapers } from './LatestPapers';
import { SchoolShortcuts } from './SchoolShortcuts';

/** S-01: pick a school to see its papers, or open one of the newest from any school. */
export default function HomePage() {
  return (
    <>
      <title>PascoBooks: past questions and free textbooks</title>
      <HomeTop />
      <div className="page-width flex flex-col gap-8 pb-6 md:py-8">
        {/* On phones the search box sits half over the edge of the navy top. */}
        <div className="relative mx-auto -mt-7 flex w-full max-w-2xl flex-col gap-6 md:mt-0 md:py-6 md:text-center">
          <Headline />
          <SchoolSearch />
          <SchoolShortcuts />
        </div>
        <BooksCard />
        <LatestPapers />
      </div>
    </>
  );
}

/** Wide screens only. Phones have HomeTop. */
function Headline() {
  const { status, user } = useSession();
  return (
    <div className="max-md:hidden">
      {status === 'restoring' ? (
        <Skeleton className="mx-auto h-6 w-32" />
      ) : (
        <p className="font-medium wrap-break-word text-gray-600">{user ? `Hi, ${user.nickname}` : 'Welcome'}</p>
      )}
      <h1 className="mt-1 text-4xl font-bold tracking-tight">
        Find your <span className="block text-brand">past papers</span>
      </h1>
    </div>
  );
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
