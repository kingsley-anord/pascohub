import { BookOpen, ThumbsUp } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { LoadingStar } from '@/components/LoadingStar';
import { PageHeader } from '@/components/PageHeader';
import { Pagination } from '@/components/Pagination';
import { PaperList } from '@/components/PaperList';
import { SlowServerNotice } from '@/components/SlowServerNotice';
import { StarCount } from '@/components/StarCount';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CourseAutocomplete } from '@/features/schools/CourseAutocomplete';
import { SchoolBadge } from '@/features/schools/SchoolBadge';
import { SchoolPicker } from '@/features/schools/SchoolPicker';
import { celebrateUpload } from '@/features/upload/celebrate';

import { SampleForm } from './SampleForm';
import { SAMPLE_PAPERS } from './samplePapers';

const COLOURS = [
  ['primary', 'bg-primary'],
  ['primary-dark', 'bg-primary-dark'],
  ['bar', 'bg-bar'],
  ['primary-soft', 'bg-primary-soft'],
  ['brand', 'bg-brand'],
  ['brand-strong', 'bg-brand-strong'],
  ['accent', 'bg-accent'],
  ['success', 'bg-success'],
  ['warning', 'bg-warning'],
  ['error', 'bg-error'],
  ['card', 'bg-card'],
  ['background', 'bg-background'],
  ['popover', 'bg-popover'],
  ['gray-50', 'bg-gray-50'],
  ['gray-100', 'bg-gray-100'],
  ['gray-200', 'bg-gray-200'],
  ['gray-300', 'bg-gray-300'],
  ['gray-400', 'bg-gray-400'],
  ['gray-500', 'bg-gray-500'],
  ['gray-600', 'bg-gray-600'],
  ['gray-700', 'bg-gray-700'],
  ['gray-800', 'bg-gray-800'],
  ['gray-900', 'bg-gray-900'],
];

function Section({ title, children }) {
  return (
    <section className="flex flex-col gap-4 border-t pt-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function UiPreviewPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Shared components"
        description="Use these on every screen. How to use each one: docs/COMPONENTS.md."
      />
      <Pickers />
      <Section title="Buttons">
        <Buttons />
      </Section>
      <Section title="Form">
        <SampleForm />
      </Section>
      <Section title="Paper cards">
        <PaperList papers={SAMPLE_PAPERS} />
        <PreviewPagination />
      </Section>
      <Section title="Loading">
        <LoadingStar message="Loading papers" />
        <LoadingStar message="Sending your files." share={0.45} isQuiet />
        <PaperList isLoading />
        <SlowServerNotice />
      </Section>
      <Section title="Empty">
        <EmptyState
          icon={BookOpen}
          title="No papers yet for this course"
          description="New uploads will show here."
          action={<Button>Pick another course</Button>}
        />
      </Section>
      <Section title="Error">
        <ErrorState
          error={{ message: 'Something went wrong on our side. Try again.' }}
          onRetry={() => toast.success('Trying again')}
        />
      </Section>
      <Section title="Card, dialog, menu and toasts">
        <Overlays />
      </Section>
      <Section title="Colours">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
          {COLOURS.map(([name, className]) => (
            <li key={name} className="text-sm">
              <div className={`h-12 rounded-md border ${className}`} />
              {name}
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Text sizes">
        <p className="text-4xl font-bold">text-4xl, the headline</p>
        <p className="text-2xl font-bold">text-2xl, page titles</p>
        <p className="text-lg font-semibold">text-lg, card titles</p>
        <p className="text-base">text-base, body text and inputs</p>
        <p className="text-sm">text-sm, labels and small notes</p>
      </Section>
    </div>
  );
}

const SAMPLE_SCHOOLS = [
  { name: 'University of Ghana', slug: 'university-of-ghana' },
  { name: 'KNUST', slug: 'kwame-nkrumah-university-of-science-and-technology' },
  { name: 'Sample College of Education', slug: 'sample-college-of-education' },
];

function Pickers() {
  const [school, setSchool] = useState(null);
  const [course, setCourse] = useState(null);
  return (
    <Section title="School badges, school and course pickers">
      <div className="flex gap-3">
        {SAMPLE_SCHOOLS.map((school) => (
          <SchoolBadge key={school.slug} school={school} />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <SchoolPicker
          value={school}
          onChange={(next) => {
            setSchool(next);
            setCourse(null);
          }}
        />
        <CourseAutocomplete
          key={school?.slug}
          schoolSlug={school?.slug}
          value={course}
          onChange={setCourse}
          allowNew
        />
      </div>
    </Section>
  );
}

function Buttons() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Default</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="link">Link</Button>
      <Button size="lg">Large</Button>
      <Button size="icon" variant="outline" aria-label="Upvote">
        <ThumbsUp aria-hidden="true" />
      </Button>
      <Button isLoading>Uploading</Button>
      <Button disabled>Disabled</Button>
    </div>
  );
}

function PreviewPagination() {
  const [page, setPage] = useState(1);
  return <Pagination page={page} pageSize={20} total={48} onPageChange={setPage} />;
}

function Overlays() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle as="h3">kofi_codes</CardTitle>
          <CardDescription>Joined January 2026</CardDescription>
        </CardHeader>
        <CardContent>
          <StarCount stars={1250} />
        </CardContent>
        <CardFooter>
          <Button variant="outline">See uploads</Button>
        </CardFooter>
      </Card>
      <div className="flex flex-wrap items-start gap-3">
        <Button variant="outline" onClick={celebrateUpload}>
          Upload success
        </Button>
        <Button
          variant="outline"
          onClick={() => toast.error('Upload failed', { description: 'Each file can be at most 10 MB.' })}
        >
          Error toast
        </Button>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="destructive">Delete paper</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete this paper?</DialogTitle>
              <DialogDescription>Its pages and upvotes go too. This can&apos;t be undone.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Keep it</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button variant="destructive">Delete</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>kofi_codes</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>First</DropdownMenuItem>
            <DropdownMenuItem>Second</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
