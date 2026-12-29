import { ThumbsUp } from 'lucide-react';
import { Link } from 'react-router';

import { PaperPicture } from '@/components/PaperPicture';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EXAM_TYPE_LABELS, SEMESTER_LABELS } from '@/lib/labels';

/**
 * One paper in a list. `paper` is a PaperSummary from the data contract. `isBrief` is for lists of many schools: it
 * adds the school, and leaves out the exam type, the uploader and the upvotes.
 */
export function PaperCard({ paper, isBrief = false }) {
  const { school, course } = paper;
  return (
    <Card className="relative flex h-full gap-3 p-3 shadow-xs transition-colors hover:border-brand has-focus-visible:border-brand">
      <PaperPicture paper={paper} className="h-32 w-24" />
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="text-lg font-bold text-brand">
          <Link to={`/papers/${paper.id}`} className="after:absolute after:inset-0 after:rounded-lg">
            {course.code}
          </Link>
        </h3>
        <p className="truncate text-gray-900">{course.title}</p>
        {isBrief && <p className="mt-1 line-clamp-2 text-sm font-medium text-gray-700">{school.name}</p>}
        <p className="mt-1 text-sm text-gray-600">
          {paper.year}, {SEMESTER_LABELS[paper.semester]}
          {!isBrief && (
            <>
              <br />
              {EXAM_TYPE_LABELS[paper.examType]}
            </>
          )}
        </p>
        {!isBrief && <UploaderAndVotes paper={paper} />}
      </div>
    </Card>
  );
}

function UploaderAndVotes({ paper: { uploader, voteCount } }) {
  return (
    <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-sm text-gray-600">
      <span className="truncate">by {uploader.nickname}</span>
      <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
        <ThumbsUp className="size-4" aria-hidden="true" />
        {voteCount}
        <span className="sr-only">{voteCount === 1 ? 'upvote' : 'upvotes'}</span>
      </span>
    </div>
  );
}

export function PaperCardSkeleton({ isBrief = false }) {
  return (
    <Card className="flex gap-3 p-3">
      <Skeleton className="h-32 w-24 shrink-0 rounded-sm" />
      <div className="flex flex-1 flex-col gap-2 py-1">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-5 w-full" />
        {isBrief && <Skeleton className="h-9 w-full" />}
        <Skeleton className="h-4 w-32" />
        {!isBrief && <Skeleton className="mt-auto h-4 w-full" />}
      </div>
    </Card>
  );
}
