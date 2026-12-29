import { useState } from 'react';

import { Combobox } from '@/components/Combobox';
import { Field } from '@/components/Field';
import { useRequest } from '@/lib/useRequest';

import { getSchools } from './api';
import { rankSchools } from './rankSchools';

const labelOf = ({ name, shortName }) => (shortName ? `${name} (${shortName})` : name);

/**
 * Picks one school from the list. `value` is a School or null; `onChange` gets a School or null.
 * Typed text alone is never a value (FR-SCH-08): leaving the box without picking shows a message, unless
 * `isRequired` is false. `isSearch` is the big search box on Home, with its label for screen readers only.
 */
export function SchoolPicker({ value, onChange, label = 'School', error, isRequired = true, isSearch = false, onBlur, ...props }) {
  const [text, setText] = useState('');
  const [hasLeft, setHasLeft] = useState(false);
  const { data, error: loadError, isLoading, retry } = useRequest('schools', getSchools);

  const isUnpicked = isRequired && hasLeft && !value && text.trim() !== '';

  return (
    <Field label={label} isLabelHidden={isSearch} error={error ?? (isUnpicked ? 'Pick a school from the list.' : undefined)}>
      {(control) => (
        <Combobox
          {...control}
          {...props}
          placeholder={isSearch ? 'Find your school' : 'Type a name, like KNUST'}
          isSearch={isSearch}
          text={value ? labelOf(value) : text}
          onTextChange={(next) => {
            setText(next);
            setHasLeft(false);
            if (value) onChange(null);
          }}
          items={rankSchools(data?.items ?? [], text)}
          onPick={(school) => {
            onChange(school);
            setText('');
          }}
          getKey={(school) => school.id}
          renderItem={labelOf}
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
