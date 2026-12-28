import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Joins class names; when two Tailwind classes clash, the last one wins. */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
