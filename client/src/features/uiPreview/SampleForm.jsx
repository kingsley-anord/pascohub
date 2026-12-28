import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { CheckboxField } from '@/components/CheckboxField';
import { Field } from '@/components/Field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { SEMESTER_LABELS } from '@/lib/labels';

const schema = z.object({
  title: z.string().trim().min(1, 'Enter the course title.'),
  semester: z.enum(Object.keys(SEMESTER_LABELS), 'Pick a semester.'),
  note: z.string(),
  canShare: z.literal(true, 'Tick the box to confirm you can share this paper.'),
});

/** The pattern for every form: a zod schema, react-hook-form, and our Field around each control. */
export function SampleForm() {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { title: '', semester: '', note: '', canShare: false },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(() => toast.success('The form is complete'))}
      className="flex max-w-lg flex-col gap-4"
    >
      <Field label="Course title" hint="As written on the paper" error={errors.title?.message}>
        {(field) => <Input {...field} {...register('title')} />}
      </Field>
      <Field label="Semester" error={errors.semester?.message}>
        {(field) => (
          <Controller
            name="semester"
            control={control}
            render={({ field: { value, onChange, onBlur, ref } }) => (
              <Select value={value} onValueChange={onChange}>
                <SelectTrigger {...field} ref={ref} onBlur={onBlur}>
                  <SelectValue placeholder="Pick a semester" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SEMESTER_LABELS).map(([code, label]) => (
                    <SelectItem key={code} value={code}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        )}
      </Field>
      <Field label="Note" isOptional>
        {(field) => <Textarea {...field} {...register('note')} />}
      </Field>
      <Controller
        name="canShare"
        control={control}
        render={({ field: { value, onChange, onBlur, ref } }) => (
          <CheckboxField
            ref={ref}
            label="I'm allowed to share this paper."
            checked={value}
            onCheckedChange={onChange}
            onBlur={onBlur}
            error={errors.canShare?.message}
          />
        )}
      />
      <Button type="submit">Check the form</Button>
    </form>
  );
}
