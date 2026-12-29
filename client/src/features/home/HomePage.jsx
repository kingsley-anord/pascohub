import { ChevronRight, School, Trophy, Upload } from 'lucide-react';
import { Link, useNavigate } from 'react-router';

import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useSession } from '@/features/auth/session';
import { getSchools } from '@/features/schools/api';
import { SchoolPicker } from '@/features/schools/SchoolPicker';
import { useRequest } from '@/lib/useRequest';

import { PaperStack } from './PaperStack';

/** S-01: pick a school to see its papers, or go on to Upload or the Leaderboard. */
export default function HomePage() {
  const { status } = useSession();
  return (
    <div className="flex flex-col gap-4 md:gap-6">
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
      <nav aria-label="More to do" className="grid gap-3 md:grid-cols-2 md:gap-6">
        <ActionLink
          to="/upload"
          icon={Upload}
          title={status === 'guest' ? 'Log in to upload' : 'Upload a paper'}
          description="Share a past question paper and earn stars."
        />
        <ActionLink
          to="/leaderboard"
          icon={Trophy}
          title="Leaderboard"
          description="See who has earned the most stars."
        />
      </nav>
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

function ActionLink({ to, icon: Icon, title, description }) {
  return (
    <Card className="relative flex items-center gap-4 p-4 transition-colors hover:border-primary has-focus-visible:border-primary md:p-6">
      <span className="grid size-12 shrink-0 place-content-center rounded-md bg-primary-soft text-primary">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <Link to={to} className="text-lg font-semibold text-gray-900 after:absolute after:inset-0 after:rounded-lg">
          {title}
        </Link>
        <p className="text-gray-600">{description}</p>
      </div>
      <ChevronRight className="size-5 shrink-0 text-gray-500" aria-hidden="true" />
    </Card>
  );
}
