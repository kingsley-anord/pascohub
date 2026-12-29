import { useState } from 'react';

import { Field } from '@/components/Field';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CourseAutocomplete } from '@/features/schools/CourseAutocomplete';
import { SEMESTER_LABELS } from '@/lib/labels';

import { getYears } from './searchParams';

const ANY = 'any'; // Radix doesn't allow an empty value in the list

/** Course, year and semester. `papers` are the results, which give the title of a course that came from a link. */
export function SearchFilters({ filters, papers, onChange }) {
  return (
    <Card className="grid grid-cols-5 items-start gap-4 p-4 md:p-6">
      <div className="col-span-5 min-w-0 md:col-span-3">
        <CourseFilter filters={filters} papers={papers} onChange={onChange} />
      </div>
      <FilterSelect
        className="col-span-2 md:col-span-1"
        label="Year"
        value={filters.year}
        options={getYears().map((year) => [year, year])}
        onChange={(year) => onChange({ year })}
      />
      <FilterSelect
        className="col-span-3 md:col-span-1"
        label="Semester"
        value={filters.semester}
        options={Object.entries(SEMESTER_LABELS)}
        onChange={(semester) => onChange({ semester })}
      />
    </Card>
  );
}

function CourseFilter({ filters, papers, onChange }) {
  const [picked, setPicked] = useState(null);
  // The address changes a moment after a key press. Without this, fast typing over a course loses letters.
  const [isTyping, setIsTyping] = useState(false);
  const [isUnpicked, setIsUnpicked] = useState(false);
  const code = isTyping ? '' : filters.course;
  const title = picked?.code === code ? picked.title : (papers?.[0]?.course.title ?? '');

  return (
    <CourseAutocomplete
      schoolSlug={filters.school}
      value={code ? { code, title } : null}
      onChange={(course) => {
        if (course) setPicked(course);
        setIsTyping(course === null);
        setIsUnpicked(false);
        // Typing over a course takes it away. That is not a step to come Back to.
        onChange({ course: course?.code ?? '' }, { replace: course === null });
      }}
      onBlur={(event) => {
        setIsTyping(false);
        setIsUnpicked(!code && event.target.value.trim() !== '');
      }}
      error={isUnpicked && !code ? 'Pick a course from the list, or empty the box to see every course.' : undefined}
    />
  );
}

function FilterSelect({ className, label, value, options, onChange }) {
  return (
    <div className={className}>
      <Field label={label}>
        {(control) => (
          <Select value={value || ANY} onValueChange={(next) => onChange(next === ANY ? '' : next)}>
            <SelectTrigger {...control}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>Any</SelectItem>
              {options.map(([code, text]) => (
                <SelectItem key={code} value={code}>
                  {text}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </Field>
    </div>
  );
}
