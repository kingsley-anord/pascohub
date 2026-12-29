import { zodResolver } from '@hookform/resolvers/zod';
import { Flag } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { toast } from 'sonner';
import { z } from 'zod';

import { Field, FieldError } from '@/components/Field';
import { SelectField } from '@/components/SelectField';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toLogin } from '@/features/auth/nextPath';
import { showApiError } from '@/lib/formErrors';
import { REPORT_REASON_LABELS } from '@/lib/labels';

import { reportPaper } from './api';

const schema = z.object({
  reason: z.enum(Object.keys(REPORT_REASON_LABELS), 'Pick a reason.'),
  note: z.string().trim().max(200, 'Use at most 200 letters.'),
});

/** Once per person (FR-REP-01). Guests are asked to log in. `onHidden` runs if this report hides the paper. */
export function ReportButton({ paper, onHidden }) {
  const location = useLocation();
  const [hasReported, setHasReported] = useState(paper.viewer?.hasReported ?? false);
  const [isOpen, setIsOpen] = useState(false);
  const content = (
    <>
      <Flag aria-hidden="true" />
      {hasReported ? 'Reported' : 'Report'}
    </>
  );

  if (!paper.viewer) {
    return (
      <Button asChild variant="outline">
        <Link to={toLogin(location)}>{content}</Link>
      </Button>
    );
  }
  if (hasReported) {
    return (
      <Button variant="outline" disabled>
        {content}
      </Button>
    );
  }

  function finish(hidden) {
    setIsOpen(false);
    setHasReported(true);
    if (hidden) onHidden();
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">{content}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report this paper</DialogTitle>
          <DialogDescription>Papers with several reports are hidden and checked.</DialogDescription>
        </DialogHeader>
        <ReportForm paperId={paper.id} onDone={finish} />
      </DialogContent>
    </Dialog>
  );
}

function ReportForm({ paperId, onDone }) {
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { reason: '', note: '' } });
  const { errors, isSubmitting } = form.formState;

  async function submit({ reason, note }) {
    try {
      const { hidden } = await reportPaper(paperId, { reason, note: note || undefined });
      toast.success('Thanks for the report', hidden ? { description: 'This paper is now hidden.' } : undefined);
      onDone(hidden);
    } catch (error) {
      if (error.code === 'ALREADY_REPORTED') {
        toast.error(error.message);
        onDone(false);
      } else {
        showApiError(error, form);
      }
    }
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-5">
      <SelectField
        control={form.control}
        name="reason"
        label="What is wrong?"
        options={REPORT_REASON_LABELS}
        placeholder="Pick a reason"
      />
      <Field label="Note" isOptional hint="At most 200 letters." error={errors.note?.message}>
        {(control) => <Textarea {...control} {...form.register('note')} />}
      </Field>
      {errors.root && <FieldError>{errors.root.message}</FieldError>}
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
        <Button type="submit" isLoading={isSubmitting}>
          Send report
        </Button>
      </DialogFooter>
    </form>
  );
}
