import { School } from 'lucide-react';
import { useNavigate } from 'react-router';

import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getSchools } from '@/features/schools/api';
import { SchoolPicker } from '@/features/schools/SchoolPicker';
import { useRequest } from '@/lib/useRequest';

import { HomeTop } from './HomeTop';
import { LatestPapers } from './LatestPapers';
import { PopularSchools } from './PopularSchools';

/** S-01: pick a school to see its papers, or open one of the newest from any school. */
export default function HomePage() {
  return (
    <>
      <title>PascoHub: past exam questions</title>
      <HomeTop />
      <div className="page-width flex flex-col gap-8 pb-6 md:pb-8">
        {/* The search sits over the edge of the top section. */}
        <div className="relative mx-auto -mt-16 flex w-full max-w-2xl flex-col gap-4">
          <SchoolSearch />
          <PopularSchools />
        </div>
        <LatestPapers />
      </div>
    </>
  );
}

/** Picking a school opens its papers (S-02). The picker shares this list, so it is loaded once. */
function SchoolSearch() {
  const navigate = useNavigate();
  const { data, error, isLoading, retry } = useRequest('schools', getSchools);

  if (isLoading) return <SchoolSearchSkeleton />;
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
    <Card className="rounded-2xl p-4 shadow-md md:p-6">
      <SchoolPicker
        label="Find your school"
        value={null}
        isRequired={false} // its message would push the papers down under a tap, which then misses
        onChange={(school) => {
          if (school) navigate(`/search?school=${encodeURIComponent(school.slug)}`);
        }}
      />
    </Card>
  );
}

function SchoolSearchSkeleton() {
  return (
    <Card role="status" aria-label="Loading the schools" className="flex flex-col gap-2 rounded-2xl p-4 shadow-md md:p-6">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-11" />
    </Card>
  );
}
