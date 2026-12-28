import { CircleAlert, CircleCheck } from 'lucide-react';
import { Toaster as Sonner } from 'sonner';

/** Mounted once, in the Layout. Anywhere else: import { toast } from 'sonner'; toast.success('Paper uploaded'). */
function Toaster() {
  return (
    <Sonner
      position="top-center"
      icons={{
        success: <CircleCheck className="size-5 text-success" aria-hidden="true" />,
        error: <CircleAlert className="size-5 text-error" aria-hidden="true" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-full items-center gap-3 rounded-md border bg-popover p-4 font-sans text-popover-foreground shadow-lg',
          title: 'text-base font-semibold',
          description: 'text-sm text-muted-foreground',
        },
      }}
    />
  );
}

export { Toaster };
