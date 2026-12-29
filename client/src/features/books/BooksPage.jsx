import { ExternalLink } from 'lucide-react';

import { PageHeader } from '@/components/PageHeader';
import { Card, CardTitle } from '@/components/ui/card';

import { LIBRARIES, SUBJECTS } from './libraries';

/** S-11: links to free, legal textbook libraries, by subject. All of it comes from libraries.js. */
export default function BooksPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Free textbooks"
        description="Libraries where you can read textbooks legally and for free. Each link opens the library's own website in a new tab."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {SUBJECTS.map(({ name, links }) => (
          <LinkGroup key={name} title={name}>
            {links.map(({ library, part, url }) => (
              <LibraryLink key={url} url={url} subject={name}>
                {LIBRARIES[library].name}
                {part && `: ${part}`}
              </LibraryLink>
            ))}
          </LinkGroup>
        ))}
        <LinkGroup title="Every subject" className="md:col-span-2">
          {Object.values(LIBRARIES).map(({ name, about, url }) => (
            <LibraryLink key={url} url={url} about={about}>
              {name}
            </LibraryLink>
          ))}
        </LinkGroup>
      </div>
      <p className="text-sm text-gray-600">
        PascoBooks doesn&apos;t keep any of these books or run these websites.
      </p>
    </div>
  );
}

function LinkGroup({ title, className, children }) {
  return (
    <Card className={className}>
      <CardTitle className="px-4 pt-4 pb-2">{title}</CardTitle>
      <ul className="divide-y border-t">{children}</ul>
    </Card>
  );
}

/** One row. `subject` is for screen readers, which can list links without the title above them. */
function LibraryLink({ url, subject, about, children }) {
  return (
    <li className="group">
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="flex min-h-12 items-center gap-3 px-4 py-2 group-last:rounded-b-lg hover:bg-gray-100 focus-visible:-outline-offset-2"
      >
        <span className="min-w-0 flex-1">
          <span className="font-semibold text-brand">{children}</span>
          {subject && <span className="sr-only">, {subject}</span>}
          {about && <span className="block text-sm text-gray-600">{about}</span>}
        </span>
        <ExternalLink className="size-5 shrink-0 text-gray-500" aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </li>
  );
}
