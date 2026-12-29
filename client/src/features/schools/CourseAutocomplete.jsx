import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Combobox } from '@/components/Combobox';
import { Field } from '@/components/Field';
import { showCourseTitle } from '@/lib/courseTitle';
import { useRequest } from '@/lib/useRequest';

import { getCourses } from './api';
import { readTypedCourse, withNewCourse } from './courseItems';

const TYPING_PAUSE_MS = 250;

/**
 * Picks a course at one school by code or title. `value` is a Course or null.
 * With `allowNew` (upload), an unknown code can be added too: onChange gets { code, title: '', isNew: true } and the
 * form needs a title; the box shows only the code. A code that was typed but not picked counts as soon as the person leaves the field.
 * Give it key={school?.slug}, so changing school starts it afresh.
 */
export function CourseAutocomplete({
  schoolSlug,
  value,
  onChange,
  allowNew = false,
  label = 'Course',
  error,
  onBlur,
  ...props
}) {
  const [text, setText] = useState('');
  const query = useDebounced(text.trim(), TYPING_PAUSE_MS);
  const {
    data,
    error: loadError,
    isLoading,
    retry,
  } = useRequest(schoolSlug ? `courses:${schoolSlug}:${query}` : null, () => getCourses(schoolSlug, query));

  const courses = data?.items ?? [];
  const items = allowNew && data ? withNewCourse(courses, query) : courses;

  function handleBlur(event) {
    const typed = allowNew && schoolSlug && !value ? readTypedCourse(courses, text) : null;
    if (typed) onChange(typed);
    onBlur?.(event);
  }

  return (
    <Field
      label={label}
      hint={allowNew ? 'Type any code, with or without spaces. If it is not listed, you can add it.' : undefined}
      error={error}
    >
      {(control) => (
        <Combobox
          {...control}
          {...props}
          disabled={!schoolSlug}
          placeholder={schoolSlug ? (allowNew ? 'Like CSC 201' : 'Code or title, like CSC201') : 'Pick a school first'}
          text={value ? (allowNew ? value.code : describeCourse(value)) : text}
          onTextChange={(next) => {
            setText(next);
            if (value) onChange(null);
          }}
          items={items}
          onPick={(course) => {
            onChange(course);
            setText('');
          }}
          getKey={(course) => course.code}
          renderItem={(course) => <CourseOption course={course} />}
          isPicked={Boolean(value)}
          isLoading={isLoading || query !== text.trim()}
          error={loadError}
          onRetry={retry}
          emptyMessage={
            allowNew ? 'Type the full code to add it: 4 to 12 letters and digits.' : 'No course matches at this school.'
          }
          onBlur={handleBlur}
        />
      )}
    </Field>
  );
}

function describeCourse({ code, title }) {
  return `${code} ${showCourseTitle(title)}`;
}

function CourseOption({ course }) {
  if (course.isNew) {
    return (
      <span className="flex items-center gap-2 font-semibold text-brand">
        <Plus className="size-5 shrink-0" aria-hidden="true" />
        Add {course.code} as a new course
      </span>
    );
  }
  return (
    <span>
      <span className="font-semibold">{course.code}</span>{' '}
      <span className="text-gray-600">{showCourseTitle(course.title)}</span>
    </span>
  );
}

function useDebounced(value, delay) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}
