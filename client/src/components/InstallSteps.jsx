import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const GUIDES = [
  {
    phone: 'Android, in Chrome',
    steps: ['Open this website in Chrome.', 'Tap the three dots at the top right.', 'Tap "Add to Home screen" or "Install app", then Install.'],
  },
  {
    phone: 'iPhone, in Safari',
    steps: [
      'Open this website in Safari.',
      "Tap Share, the square with an arrow. If you don't see it, tap the three dots first.",
      'Scroll down and tap "Add to Home Screen", then Add.',
    ],
  },
];

/** How to install the app by hand, for browsers that can't ask the person themselves (lib/installApp.js). */
export function InstallSteps({ isOpen, onOpenChange, onCloseAutoFocus }) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent onCloseAutoFocus={onCloseAutoFocus}>
        <DialogHeader>
          <DialogTitle>Install PascoBooks</DialogTitle>
          <DialogDescription>Put it on your home screen and open it like any other app.</DialogDescription>
        </DialogHeader>
        {GUIDES.map(({ phone, steps }) => (
          <section key={phone}>
            <h3 className="font-semibold">{phone}</h3>
            <ol className="mt-1 list-decimal space-y-1 pl-6">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
        ))}
      </DialogContent>
    </Dialog>
  );
}
