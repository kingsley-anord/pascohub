import { PageHeader } from '@/components/PageHeader';
import { Card } from '@/components/ui/card';

const STEPS = [
  { title: 'Find your school', text: 'Search for it on Home, then pick your course, year and semester.' },
  { title: 'Open a paper', text: 'Read it on your phone or computer. If it helped, log in and upvote it.' },
  { title: 'Share your own', text: 'Create a free account and upload photos or a PDF. You earn stars when others use it.' },
];

/** S-12: what the app is, how to use it and the rule for uploads. No names or contact details of the team. */
export default function AboutPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <PageHeader
        title="About"
        description="Past questions and free textbooks for tertiary students in Ghana."
      />
      <section aria-labelledby="how" className="flex flex-col gap-3">
        <h2 id="how" className="text-lg font-semibold">
          How to use it
        </h2>
        <Card>
          <ol className="divide-y">
            {STEPS.map(({ title, text }, index) => (
              <li key={title} className="flex gap-3 p-4">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-content-center rounded-full bg-primary font-semibold text-white"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-gray-600">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
        <p className="text-gray-600">For textbooks, open &quot;Free textbooks&quot; on Home.</p>
      </section>
      <section aria-labelledby="rule" className="flex flex-col gap-1">
        <h2 id="rule" className="text-lg font-semibold">
          Upload only what you may share
        </h2>
        <p>Upload only papers you are allowed to share. Cover any names or index numbers first.</p>
      </section>
      <section aria-labelledby="who" className="flex flex-col gap-1">
        <h2 id="who" className="text-lg font-semibold">
          Who makes it
        </h2>
        <p>PascoBooks is a student team project.</p>
      </section>
    </div>
  );
}
