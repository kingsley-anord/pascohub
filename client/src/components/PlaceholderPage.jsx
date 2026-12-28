import { Hammer } from 'lucide-react';

import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';

/** Stands in for a screen until its task is built. Delete this file when no page uses it. */
export function PlaceholderPage({ title, task, screen }) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={title} />
      <EmptyState
        icon={Hammer}
        title="This page is being built"
        description={`Task ${task}, screen ${screen} in docs/05-frontend.md.`}
      />
    </div>
  );
}
