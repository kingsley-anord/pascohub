import { ArrowRight, FileText } from 'lucide-react';
import { Link } from 'react-router';

import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { PaperPicture } from '@/components/PaperPicture';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { searchPapers } from '@/features/search/api';
import { showCourseTitle } from '@/lib/courseTitle';
import { SEMESTER_LABELS } from '@/lib/labels';
import { useRequest } from '@/lib/useRequest';

const IN_GRID = 6;
const GRID = 'grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4';
const CARD = 'relative overflow-hidden shadow-xs transition-colors hover:border-brand has-focus-visible:border-brand';
const WHOLE_CARD_LINK = 'after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring';

/** The newest paper as a big card, then the next ones. Its own request, so a failure here leaves the search alone. */
export function LatestPapers() {
  const { data, error, isLoading, retry } = useRequest('latest-papers', () => searchPapers({ sort: 'newest' }));
  if (isLoading) return <LatestPapersSkeleton />;
  if (error) return <ErrorState error={error} onRetry={retry} />;

  const [newest, ...others] = data.items;
  if (!newest) return <EmptyState icon={FileText} title="No papers yet" description="New uploads will show here." />;
  return (
    <>
      <FeaturedPaper paper={newest} />
      {others.length > 0 && (
        <section aria-labelledby="latest-papers" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 id="latest-papers" className="text-lg font-semibold">
              Latest papers
            </h2>
            <Button asChild variant="link" className="px-1 no-underline">
              <Link to="/search">View all</Link>
            </Button>
          </div>
          <ul className={GRID}>
            {others.slice(0, IN_GRID).map((paper) => (
              <li key={paper.id}>
                <PaperTile paper={paper} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

const whenOf = ({ year, semester }) => `${year}, ${SEMESTER_LABELS[semester]}`;

function FeaturedPaper({ paper }) {
  return (
    <section aria-label="Newest paper">
      <Card className={`${CARD} md:flex`}>
        <PaperPicture paper={paper} className="h-52 w-full rounded-none border-0 border-b md:h-72 md:w-1/2 md:border-r md:border-b-0" />
        <div className="flex flex-1 items-end gap-3 p-4 md:p-8">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-600">Newest paper</p>
            <h2 className="text-2xl font-bold text-brand">
              <Link to={`/papers/${paper.id}`} className={WHOLE_CARD_LINK}>
                {paper.course.code}
              </Link>
            </h2>
            <p className="line-clamp-2 text-lg text-gray-900">{showCourseTitle(paper.course.title)}</p>
            <p className="mt-1 text-sm font-medium text-gray-700">{paper.school.name}</p>
            <p className="text-sm text-gray-600">{whenOf(paper)}</p>
          </div>
          {/* The whole card is the link, so this only shows that it opens. */}
          <span className="grid size-12 shrink-0 place-content-center rounded-full bg-primary text-white">
            <ArrowRight className="size-6" aria-hidden="true" />
          </span>
        </div>
      </Card>
    </section>
  );
}

function PaperTile({ paper }) {
  return (
    <Card className={`${CARD} flex h-full flex-col`}>
      <PaperPicture paper={paper} className="h-28 w-full rounded-none border-0 border-b md:h-40" />
      <div className="p-3">
        <h3 className="font-bold text-brand">
          <Link to={`/papers/${paper.id}`} className={WHOLE_CARD_LINK}>
            {paper.course.code}
          </Link>
        </h3>
        <p className="line-clamp-2 text-gray-900">{showCourseTitle(paper.course.title)}</p>
        <p className="mt-1 line-clamp-2 text-sm font-medium text-gray-700">{paper.school.name}</p>
        <p className="mt-1 text-sm text-gray-600">{whenOf(paper)}</p>
      </div>
    </Card>
  );
}

function LatestPapersSkeleton() {
  return (
    <div role="status" aria-label="Loading papers" className="flex flex-col gap-8">
      <Skeleton className="h-84 rounded-lg md:h-72" />
      <div className={GRID}>
        {Array.from({ length: IN_GRID }, (_, index) => (
          <Skeleton key={index} className="h-64 rounded-lg" />
        ))}
      </div>
    </div>
  );
}
