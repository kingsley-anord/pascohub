import { ThumbsUp } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { toLogin } from '@/features/auth/nextPath';
import { cn } from '@/lib/utils';

import { toggleVote } from './api';

/** Upvotes, or takes the upvote back (FR-STAR-04). Guests are asked to log in. */
export function VoteButton({ paper }) {
  const location = useLocation();
  const [vote, setVote] = useState({ voted: paper.viewer?.hasVoted ?? false, voteCount: paper.voteCount });
  const [isSending, setIsSending] = useState(false);
  const { voted, voteCount } = vote;

  const content = (
    <>
      <ThumbsUp className={cn(voted && 'fill-current')} aria-hidden="true" />
      {voted ? 'Upvoted' : 'Upvote'}
      <span className="tabular-nums">{voteCount.toLocaleString('en-GB')}</span>
      <span className="sr-only">{voteCount === 1 ? 'upvote' : 'upvotes'}</span>
    </>
  );

  if (!paper.viewer) {
    return (
      <Button asChild size="lg">
        <Link to={toLogin(location)}>{content}</Link>
      </Button>
    );
  }

  async function press() {
    if (isSending) return;
    setIsSending(true);
    try {
      setVote(await toggleVote(paper.id));
    } catch (error) {
      toast.error(error.message);
    }
    setIsSending(false);
  }

  return (
    <Button
      size="lg"
      variant={voted ? 'secondary' : 'default'}
      onClick={press}
    >
      {content}
    </Button>
  );
}
