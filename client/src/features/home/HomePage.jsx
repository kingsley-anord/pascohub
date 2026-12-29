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

import { LatestPapers } from './LatestPapers';
import { PaperStack } from './PaperStack';

/** S-01: pick a school to see its papers, or open one of the newest from any school. */
export default function HomePage() {
  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <title>PascoHub: past exam questions</title>
      <section className="grid items-center gap-8 rounded-lg border bg-primary-soft p-4 md:p-8 lg:grid-cols-5 lg:p-12">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-3">
          <div>
            <h1 className="text-2xl font-bold text-primary">PascoHub</h1>
            <p className="mt-1 max-w-prose text-lg text-gray-800">
              Find and share past exam questions from Ghanaian tertiary schools.
            </p>
          </div>
          <SchoolSearch />
        </div>
        <PaperStack className="hidden lg:col-span-2 lg:block" />
      </section>
      <LatestPapers />
    </div>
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
    <Card className="p-4 md:p-6">
      <SchoolPicker
        label="Find your school"
        value={null}
        isRequired={false} // its message would push the papers down under a tap, which then misses
        onChange={(school) => {
          if (school) navigate(`/search?school=${encodeURIComponent(school.slug)}`);
        }}
      />
      <p className="mt-2 text-sm text-gray-600">Pick it from the list to see its papers. No account needed.</p>
    </Card>
  );
}

function SchoolSearchSkeleton() {
  return (
    <Card role="status" aria-label="Loading the schools" className="flex flex-col gap-2 p-4 md:p-6">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-11" />
      <Skeleton className="h-4 w-full max-w-sm" />
    </Card>
  );
}
