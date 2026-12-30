import { useEffect, useState } from 'react';
import { FileSearch } from 'lucide-react';

import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { LoadingStar } from '@/components/LoadingStar';
import { Pagination } from '@/components/Pagination';
import { PaperList } from '@/components/PaperList';
import { Button } from '@/components/ui/button';

import { CourseGroups } from './CourseGroups';

/**
 * The papers found, with the sort switch and the pages. One school's papers are under their courses; the papers of every
 * school (whose cards name it) and the top ones are a plain list. `request` is what useRequest gives.
 */
export function SearchResults({ filters, request, onChange, onPageChange }) {
  const sorts = [
    ['newest', filters.school ? 'By course' : 'Newest'],
    ['top', 'Top'],
  ];
  const { data, error, isLoading, retry } = request;
  const [slowRequestKey, setSlowRequestKey] = useState(null);
  const requestKey = JSON.stringify(filters);

  useEffect(() => {
    if (!isLoading) return undefined;

    const timer = setTimeout(() => {
      setSlowRequestKey(requestKey);
    }, 5000);

    return () => clearTimeout(timer);
  }, [isLoading, requestKey]);

  const showSlowMessage = isLoading && slowRequestKey === requestKey;
  return (
    <section aria-label="Results" className="flex flex-col gap-4">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h2 aria-live="polite" className="text-lg font-semibold">
          {data ? countPapers(data.total) : 'Papers'}
        </h2>
        <div role="group" aria-label="Sort by" className="flex gap-1">
          {sorts.map(([sort, label]) => (
            <Button
              key={sort}
              variant={filters.sort === sort ? 'secondary' : 'ghost'}
              aria-pressed={filters.sort === sort}
              onClick={() => onChange({ sort })}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      {/* As tall as the screen, so the page doesn't jump while someone changes a filter. */}
      <LoadingStar
        message={
          isLoading
            ? showSlowMessage
              ? 'Waking up the server, this can take up to a minute.'
              : 'Loading papers'
            : null
        }
        className="min-h-dvh pt-10"
      />
      {error && <ErrorState error={error} onRetry={retry} />}
      {data && data.items.length === 0 && (
        <NoPapers filters={filters} total={data.total} onChange={onChange} onPageChange={onPageChange} />
      )}
      {data && data.items.length > 0 && (
        <>
          {filters.school && filters.sort !== 'top' ? (
            <CourseGroups papers={data.items} />
          ) : (
            <PaperList papers={data.items} isBrief={!filters.school} />
          )}
          <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPageChange={onPageChange} />
        </>
      )}
    </section>
  );
}

const countPapers = (total) => (total === 1 ? '1 paper' : `${total.toLocaleString('en-GB')} papers`);

function titleFor({ school, course }) {
  if (!school) return 'No papers yet';
  return `No papers yet for this ${course ? 'course' : 'school'}`;
}

function NoPapers({ filters, total, onChange, onPageChange }) {
  if (total > 0) {
    return (
      <EmptyState
        icon={FileSearch}
        title="This page has no papers"
        description="The list is shorter than that."
        action={<Button onClick={() => onPageChange(1)}>Go to the first page</Button>}
      />
    );
  }
  const isNarrowed = Boolean(filters.year || filters.semester);
  return (
    <EmptyState
      icon={FileSearch}
      title={isNarrowed ? 'No papers match these filters' : titleFor(filters)}
      description={isNarrowed ? 'Try any year and any semester.' : 'New uploads will show here.'}
      action={
        isNarrowed && (
          <Button variant="outline" onClick={() => onChange({ year: '', semester: '' })}>
            Any year and semester
          </Button>
        )
      }
    />
  );
}
