import { useEffect, useState } from 'react';

import { Combobox } from '@/components/Combobox';
import { Field } from '@/components/Field';
import { isValidCourseCode, normaliseCourseCode } from '@/lib/courseCode';
import { useRequest } from '@/lib/useRequest';

import { getCourses } from './api';

const TYPING_PAUSE_MS = 250;

/**
 * Picks a course at one school by code or title. `value` is a Course or null.
 * With `allowNew` (upload), an unknown code can be picked too: onChange gets
 * { code, title: '', isNew: true } and the form then asks for the title.
 * Give it key={school?.slug}, so changing school starts it afresh.
 */
export function CourseAutocomplete({
  schoolSlug,
  value,
  onChange,
  allowNew = false,
  label = 'Course',
  error,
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
  const newCode = normaliseCourseCode(query);
  const canAddNew =
    allowNew && data && isValidCourseCode(newCode) && !courses.some((course) => course.code === newCode);
  const items = canAddNew ? [...courses, { code: newCode, title: '', isNew: true }] : courses;

  return (
    <Field label={label} error={error}>
      {(control) => (
        <Combobox
          {...control}
          {...props}
          disabled={!schoolSlug}
          placeholder={schoolSlug ? 'Code or title, like CSC201' : 'Pick a school first'}
          text={value ? describeCourse(value) : text}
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
            allowNew ? 'No course matches. Type its full code to add it.' : 'No course matches at this school.'
          }
        />
      )}
    </Field>
  );
}

function describeCourse({ code, title }) {
  return title ? `${code} ${title}` : code;
}

function CourseOption({ course }) {
  return (
    <span>
      <span className="font-semibold">{course.code}</span>{' '}
      <span className="text-gray-600">{course.isNew ? 'New course' : course.title}</span>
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
