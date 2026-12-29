import { Check } from 'lucide-react';
import { DropdownMenu as MenuPrimitive } from 'radix-ui';

import { cn } from '@/lib/utils';

const DropdownMenu = MenuPrimitive.Root;
const DropdownMenuTrigger = MenuPrimitive.Trigger;

const ROW =
  'flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-3 py-2 outline-none select-none data-highlighted:bg-primary-soft [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-brand';

function DropdownMenuContent({ className, ...props }) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content
        sideOffset={8}
        collisionPadding={16}
        className={cn(
          'z-50 max-h-(--radix-dropdown-menu-content-available-height) w-60 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-lg data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0',
          className,
        )}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}

function DropdownMenuLabel({ className, ...props }) {
  return <MenuPrimitive.Label className={cn('px-3 py-2 font-semibold wrap-break-word', className)} {...props} />;
}

/** One row. `asChild` makes a Link of it. `onSelect` runs on a tap, Enter or Space, and the menu closes. */
function DropdownMenuItem({ className, ...props }) {
  return <MenuPrimitive.Item className={cn(ROW, className)} {...props} />;
}

/** Rows of which one is chosen: give it `value`, `onValueChange` and an `aria-label`. */
const DropdownMenuRadioGroup = MenuPrimitive.RadioGroup;

/** One of those rows, with a tick when it is the chosen one. The menu stays open, so people see what they chose. */
function DropdownMenuRadioItem({ className, children, ...props }) {
  return (
    <MenuPrimitive.RadioItem className={cn(ROW, className)} onSelect={(event) => event.preventDefault()} {...props}>
      {children}
      <MenuPrimitive.ItemIndicator className="ml-auto">
        <Check aria-hidden="true" />
      </MenuPrimitive.ItemIndicator>
    </MenuPrimitive.RadioItem>
  );
}

function DropdownMenuSeparator({ className, ...props }) {
  return <MenuPrimitive.Separator className={cn('-mx-1 my-1 h-px bg-gray-200', className)} {...props} />;
}

export {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
};
