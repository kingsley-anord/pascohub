import { School } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';

import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getSchools } from '@/features/schools/api';
import { SchoolPicker } from '@/features/schools/SchoolPicker';
import { useRequest } from '@/lib/useRequest';

import { searchPapers } from './api';
import { SearchFilters } from './SearchFilters';
import { readFilters, writeFilters } from './searchParams';
import { SearchResults } from './SearchResults';

/** S-02. The page address holds every filter, so a search can be shared and Back works. */
export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const papers = useRequest(filters.school ? `papers:${JSON.stringify(filters)}` : null, () => searchPapers(filters));

  const pickSchool = (school) => {
    if (school) setParams(writeFilters({ school: school.slug })); // courses belong to one school, so start afresh
  };

  if (!filters.school) return <PickSchool onPick={pickSchool} />;
  if (papers.error?.code === 'NOT_FOUND') {
    return <PickSchool onPick={pickSchool} problem="We can't find that school. Pick it from the list." />;
  }

  /** Any new filter starts again at page 1. */
  const changeFilters = (changes, options) =>
    setParams(writeFilters({ ...filters, page: 1, ...changes }), { preventScrollReset: true, ...options });

  return (
    <div className="flex flex-col gap-6">
      <SchoolHeader key={filters.school} slug={filters.school} papers={papers.data?.items} onPick={pickSchool} />
      <SearchFilters
        key={`filters:${filters.school}`}
        filters={filters}
        papers={papers.data?.items}
        onChange={changeFilters}
      />
      <SearchResults
        filters={filters}
        request={papers}
        onChange={changeFilters}
        onPageChange={(page) => setParams(writeFilters({ ...filters, page }))}
      />
    </div>
  );
}

function PickSchool({ onPick, problem }) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Search" description="Find past papers by school, course, year and semester." />
      <Card className="p-4 md:p-6">
        <SchoolPicker value={null} onChange={onPick} error={problem} />
      </Card>
      <EmptyState icon={School} title="Pick a school first" description="Its papers will show here." />
    </div>
  );
}

/** The chosen school, and a way to change it. */
function SchoolHeader({ slug, papers, onPick }) {
  const [isChanging, setIsChanging] = useState(false);
  const { data, isLoading } = useRequest('schools', getSchools);
  // The papers name their school too, so the page still works when the list of schools didn't load.
  const school = data?.items.find((row) => row.slug === slug) ?? papers?.[0]?.school;

  if (!school && isLoading) {
    return (
      <div role="status" aria-label="Loading the school" className="flex flex-col gap-2">
        <Skeleton className="h-8 w-full max-w-md" />
        <Skeleton className="h-6 w-40" />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={school?.name ?? 'Search results'}
        description={school?.shortName ? `${school.shortName} past papers` : 'Past papers'}
        action={
          <Button
            variant="outline"
            className="self-start md:self-auto"
            aria-expanded={isChanging}
            onClick={() => setIsChanging(!isChanging)}
          >
            {isChanging ? 'Keep this school' : 'Change school'}
          </Button>
        }
      />
      {isChanging && (
        <Card className="p-4 md:p-6">
          <SchoolPicker
            label="New school"
            autoFocus
            value={null}
            onChange={(next) => {
              if (next) setIsChanging(false); // also when it is the same school
              onPick(next);
            }}
          />
        </Card>
      )}
    </div>
  );
}
