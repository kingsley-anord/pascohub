import { BookOpen, ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

/** The way to the Free textbooks page (S-11). It is not in the navigation. */
export function BooksCard() {
  return (
    <Link
      to="/books"
      className="mx-auto flex w-full max-w-2xl items-center gap-3 rounded-lg border bg-card p-3 shadow-xs transition-colors hover:border-brand"
    >
      <span className="grid size-11 shrink-0 place-content-center rounded-full bg-primary-soft text-brand">
        <BookOpen className="size-6" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-gray-900">Free textbooks</span>
        <span className="block text-sm text-gray-600">Free and legal, by subject</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-gray-500" aria-hidden="true" />
    </Link>
  );
}
