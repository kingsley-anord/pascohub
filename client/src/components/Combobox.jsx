import { Check, LoaderCircle, Search } from 'lucide-react';
import { useId, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/**
 * A text box with a list to pick from. The parent filters `items`; this handles the list and the keyboard
 * (up and down move, Enter picks, Escape closes). SchoolPicker and CourseAutocomplete are built on it.
 * `isSearch` gives it the look of a big, round search box.
 */
export function Combobox({
  text,
  onTextChange,
  items,
  onPick,
  getKey,
  renderItem,
  isPicked = false,
  isSearch = false,
  isLoading = false,
  error = null,
  onRetry,
  emptyMessage,
  onBlur,
  ...inputProps
}) {
  const listId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const hasContent = text.trim() !== '' || items.length > 0 || error !== null || (isLoading && !isSearch);
  const isListShown = isOpen && !isPicked && hasContent;
  const active = Math.min(activeIndex, items.length - 1);
  const hasOptions = isListShown && !isLoading && !error && items.length > 0;
  const optionId = (index) => `${listId}-${index}`;

  function pick(item) {
    onPick(item);
    setIsOpen(false);
    setActiveIndex(0);
  }

  function move(event, step) {
    event.preventDefault();
    if (!isOpen) {
      setIsOpen(true);
    } else if (hasOptions) {
      const next = (active + step + items.length) % items.length;
      setActiveIndex(next);
      document.getElementById(optionId(next))?.scrollIntoView({ block: 'nearest' });
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown') move(event, 1);
    else if (event.key === 'ArrowUp') move(event, -1);
    else if (event.key === 'Enter' && isListShown) {
      event.preventDefault(); // don't send the form while the list is open
      if (hasOptions) pick(items[active]);
    } else if (event.key === 'Escape' && isListShown) {
      event.stopPropagation(); // close the list, not a dialog around it
      setIsOpen(false);
    }
  }

  return (
    <div className="relative">
      <Input
        {...inputProps}
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={isListShown}
        aria-controls={listId}
        aria-activedescendant={hasOptions ? optionId(active) : undefined}
        className={isSearch ? 'h-14 rounded-full pr-5 pl-13 shadow-md' : 'pr-10'}
        value={text}
        onChange={(event) => {
          onTextChange(event.target.value);
          setIsOpen(true);
          setActiveIndex(0);
        }}
        onFocus={() => setIsOpen(true)}
        onClick={(event) => {
          setIsOpen(true);
          // So typing replaces what was picked. Empty: a fast tap after another counts as a double-click, and Chrome
          // then takes no typing until the cursor is put back.
          if (isPicked || text === '') event.target.select();
        }}
        onBlur={(event) => {
          setIsOpen(false);
          onBlur?.(event);
        }}
        onKeyDown={handleKeyDown}
      />
      <span
        className={cn('pointer-events-none absolute', isSearch ? 'top-4 left-5 text-brand' : 'top-3 right-3')}
      >
        {isSearch ? (
          <Search className="size-6" aria-hidden="true" />
        ) : (
          isPicked && <Check className="size-5 text-success" aria-hidden="true" />
        )}
      </span>

      {/* Keeps focus in the text box, so a tap on the list is not a blur. */}
      <div
        onMouseDown={(event) => event.preventDefault()}
        className={cn(
          'absolute inset-x-0 top-full z-20 mt-1 max-h-80 overflow-y-auto rounded-md border bg-popover p-1 shadow-md',
          !isListShown && 'hidden',
        )}
      >
        <ul id={listId} role="listbox" aria-label="Suggestions">
          {hasOptions &&
            items.map((item, index) => (
              <li
                key={getKey(item)}
                id={optionId(index)}
                role="option"
                aria-selected={index === active}
                onClick={() => pick(item)}
                onMouseMove={() => setActiveIndex(index)}
                className={cn(
                  'flex min-h-11 cursor-pointer items-center rounded-sm px-3 py-2',
                  index === active && 'bg-primary-soft',
                )}
              >
                {renderItem(item)}
              </li>
            ))}
        </ul>
        <div role="status">
          {isLoading && (
            <p className="flex items-center gap-2 px-3 py-2 text-gray-600">
              <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
              Loading
            </p>
          )}
          {error && (
            <div className="flex flex-col items-start gap-2 px-3 py-2">
              <p className="text-error">{error.message}</p>
              <Button variant="outline" onClick={onRetry}>
                Try again
              </Button>
            </div>
          )}
          {!isLoading && !error && items.length === 0 && (
            <p className="px-3 py-2 text-gray-600">{emptyMessage}</p>
          )}
        </div>
      </div>
    </div>
  );
}
