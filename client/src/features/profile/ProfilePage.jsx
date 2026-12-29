import { FileText, LogOut, Share2, Upload, UserRound } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router';

import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import { PaperList } from '@/components/PaperList';
import { StarCount } from '@/components/StarCount';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { logOut } from '@/features/auth/logOut';
import { useSession } from '@/features/auth/session';
import { formatDate } from '@/lib/formatDate';
import { useRequest } from '@/lib/useRequest';

import { getProfile } from './api';
import { shareApp } from './shareApp';

const MAX_PAPERS = 50; // the API sends no more than the newest 50

/** S-07: anyone's stars and papers. On your own page there are also Share PascoHub and Log out buttons. */
export default function ProfilePage() {
  const nickname = useParams().nickname.toLowerCase(); // nicknames are saved in lowercase (D-024)
  const navigate = useNavigate();
  const { user } = useSession();
  const isOwn = user?.nickname === nickname;
  const { data, error, isLoading, retry } = useRequest(`profile:${nickname}`, () => getProfile(nickname));

  if (error?.code === 'NOT_FOUND') return <NoSuchPerson />;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={nickname}
        description={isOwn ? 'This is your profile. Everyone can see it.' : undefined}
        action={
          // These don't wait for the profile, so logging out works even when it can't load.
          isOwn && (
            <div className="flex flex-col gap-2 self-start md:self-auto">
              <Button onClick={shareApp}>
                <Share2 aria-hidden="true" />
                Share PascoHub
              </Button>
              <Button variant="outline" onClick={() => logOut(navigate)}>
                <LogOut aria-hidden="true" />
                Log out
              </Button>
            </div>
          )
        }
      />
      {isLoading && <ProfileSkeleton />}
      {error && <ErrorState error={error} onRetry={retry} />}
      {data && <Profile profile={data} isOwn={isOwn} />}
    </div>
  );
}

function Profile({ profile: { user, papers }, isOwn }) {
  return (
    <>
      <Card className="p-4 md:p-6">
        <dl className="flex flex-wrap items-end gap-x-8 gap-y-4 md:gap-x-12">
          <div>
            <dt className="text-sm text-gray-600">Stars</dt>
            <dd className="mt-1 text-2xl">
              <StarCount stars={user.stars} />
            </dd>
          </div>
          <div>
            <dt className="text-sm text-gray-600">Joined</dt>
            <dd className="mt-1 font-semibold">{formatDate(user.joinedAt)}</dd>
          </div>
        </dl>
      </Card>
      <section aria-labelledby="papers" className="flex flex-col gap-4">
        <h2 id="papers" className="text-lg font-semibold">
          {titleFor(papers.length)}
        </h2>
        {papers.length > 0 ? <PaperList papers={papers} /> : <NoUploads isOwn={isOwn} />}
      </section>
    </>
  );
}

function titleFor(count) {
  if (count === 0) return 'Papers';
  if (count >= MAX_PAPERS) return `Newest ${MAX_PAPERS} papers`;
  return count === 1 ? '1 paper' : `${count} papers`;
}

function NoUploads({ isOwn }) {
  return (
    <EmptyState
      icon={FileText}
      title="No uploads yet."
      description={isOwn ? 'Share a past question paper and earn stars.' : 'Papers they share will show here.'}
      action={
        isOwn && (
          <Button asChild>
            <Link to="/upload">
              <Upload aria-hidden="true" />
              Upload a paper
            </Link>
          </Button>
        )
      }
    />
  );
}

function NoSuchPerson() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Profile" />
      <EmptyState
        icon={UserRound}
        title="We can't find that person"
        description="Check the nickname in the link."
        action={
          <Button asChild>
            <Link to="/leaderboard">See the leaderboard</Link>
          </Button>
        }
      />
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <>
      <Card role="status" aria-label="Loading the profile" className="flex gap-12 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-8 w-20" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-8 w-36" />
        </div>
      </Card>
      <PaperList isLoading />
    </>
  );
}
