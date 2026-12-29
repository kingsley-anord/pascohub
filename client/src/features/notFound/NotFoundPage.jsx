import { FileQuestion } from 'lucide-react';
import { Link } from 'react-router';

import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';

/** S-09. Also shown by the paper page when a paper is missing or hidden. */
export function NotFoundPage() {
  return (
    <>
      <title>Not found | PascoBooks</title>
      <h1 className="sr-only">Not found</h1>
      <EmptyState
        icon={FileQuestion}
        title="We can't find that page or paper"
        description="It may have been removed, or the link may be wrong."
        action={
          <Button asChild>
            <Link to="/">Back to Home</Link>
          </Button>
        }
      />
    </>
  );
}
