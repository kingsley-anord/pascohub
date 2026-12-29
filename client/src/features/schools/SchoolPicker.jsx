import { useState } from 'react';

import { Combobox } from '@/components/Combobox';
import { Field } from '@/components/Field';
import { useRequest } from '@/lib/useRequest';

import { getSchools } from './api';
import { rankSchools } from './rankSchools';
import { SchoolBadge } from './SchoolBadge';
import { describeSchool, pickWellKnown } from './wellKnownSchools';

/**
 * Picks one school from the list: 20 well-known ones before anyone types, then every school that matches. `value` is a School or null; `onChange` gets a School or null.
 * Typed text alone is never a value (FR-SCH-08): leaving the box without picking shows a message, unless
 * `isRequired` is false. `isSearch` is the big search box on Home, with its label for screen readers only.
 */
export function SchoolPicker({ value, onChange, label = 'School', error, isRequired = true, isSearch = false, onBlur, ...props }) {
  const [text, setText] = useState('');
  const [hasLeft, setHasLeft] = useState(false);
  const { data, error: loadError, isLoading, retry } = useRequest('schools', getSchools);

  const schools = data?.items ?? [];
  const isUntouched = text.trim() === '' && !isSearch; // Home has its own shortcuts under the box
  const isUnpicked = isRequired && hasLeft && !value && text.trim() !== '';

  return (
    <Field label={label} isLabelHidden={isSearch} error={error ?? (isUnpicked ? 'Pick a school from the list.' : undefined)}>
      {(control) => (
        <Combobox
          {...control}
          {...props}
          placeholder={isSearch ? 'Find your school' : 'Tap or type a name'}
          isSearch={isSearch}
          text={value ? describeSchool(value) : text}
          onTextChange={(next) => {
            const isDeleting = value && describeSchool(value).startsWith(next);
            setText(isDeleting ? '' : next); // one press on delete clears a picked school and shows the list
            setHasLeft(false);
            if (value) onChange(null);
          }}
          items={isUntouched ? pickWellKnown(schools) : rankSchools(schools, text)}
          onPick={(school) => {
            onChange(school);
            setText('');
          }}
          getKey={(school) => school.id}
          renderItem={(school) => <SchoolOption school={school} />}
          isPicked={Boolean(value)}
          isLoading={isLoading}
          error={loadError}
          onRetry={retry}
          emptyMessage="No school matches. Check the spelling, or try its short name."
          onBlur={(event) => {
            setHasLeft(true);
            onBlur?.(event);
          }}
        />
      )}
    </Field>
  );
}

function SchoolOption({ school }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <SchoolBadge school={school} />
      <span className="min-w-0">{describeSchool(school)}</span>
    </span>
  );
}
