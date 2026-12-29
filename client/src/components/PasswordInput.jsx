import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

import { Input } from '@/components/ui/input';

/** A password box with a button that shows or hides what was typed. Takes the same props as Input. */
export function PasswordInput(props) {
  const [isShown, setIsShown] = useState(false);
  const Icon = isShown ? EyeOff : Eye;
  return (
    <div className="relative">
      {/* Microsoft Edge adds its own button, so that one is hidden. */}
      <Input
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        {...props}
        type={isShown ? 'text' : 'password'}
        className="pr-12 [&::-ms-reveal]:hidden"
      />
      <button
        type="button"
        onClick={() => setIsShown(!isShown)}
        className="absolute inset-y-0 right-0 grid w-11 place-content-center rounded-md text-gray-600 hover:text-gray-900 focus-visible:-outline-offset-4 focus-visible:outline-ring"
      >
        <Icon className="size-5" aria-hidden="true" />
        <span className="sr-only">{isShown ? 'Hide password' : 'Show password'}</span>
      </button>
    </div>
  );
}
