import { EyeOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';

import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toLogin } from '@/features/auth/nextPath';
import { useCurrentUser } from '@/lib/auth';
import { EXAM_TYPE_LABELS, SEMESTER_LABELS } from '@/lib/labels';

import { recordView } from './api';
import { DeleteButton } from './DeleteButton';
import { PaperFiles } from './PaperFiles';
import { ReportButton } from './ReportButton';
import { VoteButton } from './VoteButton';

const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/** `paper` is a PaperDetail. `onHidden` runs when this viewer's report hides it. */
export function PaperDetails({ paper, onHidden }) {
  const { viewer, course, school, uploader } = paper;
  const user = useCurrentUser();
  const viewCount = useViewCount(paper);
  const isHidden = paper.status === 'HIDDEN';
  const canReact = !isHidden && !viewer?.isOwner;
  const canDelete = viewer?.isOwner || user?.role === 'ADMIN';

  return (
    <article className="grid items-start gap-6 lg:grid-cols-3">
      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-6 lg:order-last">
        <PageHeader title={course.code} description={course.title} />
        {isHidden && (
          <p className="flex items-start gap-2 rounded-md border border-warning bg-white p-3 text-warning">
            <EyeOff className="size-5 shrink-0" aria-hidden="true" />
            This paper is hidden after reports. Only its uploader and admins can see it.
          </p>
        )}
        <Card className="p-4">
          <dl className="flex flex-col gap-2">
            <Detail label="School">{school.shortName ? `${school.name} (${school.shortName})` : school.name}</Detail>
            <Detail label="Year">{paper.year}</Detail>
            <Detail label="Semester">{SEMESTER_LABELS[paper.semester]}</Detail>
            <Detail label="Exam type">{EXAM_TYPE_LABELS[paper.examType]}</Detail>
            {paper.level && <Detail label="Level">{paper.level}</Detail>}
            {paper.lecturer && <Detail label="Lecturer">{paper.lecturer}</Detail>}
            <Detail label="Uploader">
              <Link to={`/u/${uploader.nickname}`} className="font-semibold text-primary underline underline-offset-4">
                {uploader.nickname}
              </Link>
            </Detail>
            <Detail label="Uploaded">{formatDate(paper.createdAt)}</Detail>
            <Detail label="Views">{viewCount.toLocaleString('en-GB')}</Detail>
            {!canReact && <Detail label="Upvotes">{paper.voteCount.toLocaleString('en-GB')}</Detail>}
          </dl>
        </Card>
        {canReact && <VoteButton paper={paper} />}
        {!viewer && <LogInLine />}
        {(canReact || canDelete) && (
          <div className="flex flex-wrap gap-2">
            {canReact && <ReportButton paper={paper} onHidden={onHidden} />}
            {canDelete && <DeleteButton paper={paper} />}
          </div>
        )}
      </div>
      <div className="min-w-0 lg:col-span-2">
        <PaperFiles paper={paper} />
      </div>
    </article>
  );
}

function Detail({ label, children }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <dt className="text-gray-600">{label}</dt>
      <dd className="col-span-2 min-w-0 break-words">{children}</dd>
    </div>
  );
}

function LogInLine() {
  const location = useLocation();
  return (
    <p className="text-gray-600">
      <Button asChild variant="link" className="h-auto px-0">
        <Link to={toLogin(location)}>Log in</Link>
      </Button>{' '}
      so your views give the uploader stars.
    </p>
  );
}

/** Tells the API once that a signed-in person opened the paper, and shows the new count (FR-STAR-01). */
function useViewCount({ id, status, viewer, viewCount }) {
  const [count, setCount] = useState(viewCount);
  const hasTold = useRef(false);
  const canCount = viewer !== null && !viewer.isOwner && status === 'ACTIVE';

  useEffect(() => {
    if (!canCount || hasTold.current) return;
    hasTold.current = true;
    recordView(id).then(
      (result) => setCount(result.viewCount),
      () => {}, // the paper is on the screen, so a view that isn't counted is not worth a message
    );
  }, [id, canCount]);

  return count;
}
