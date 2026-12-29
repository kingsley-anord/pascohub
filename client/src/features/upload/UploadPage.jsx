import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

import { CheckboxField } from '@/components/CheckboxField';
import { Field, FieldError } from '@/components/Field';
import { PageHeader } from '@/components/PageHeader';
import { SelectField } from '@/components/SelectField';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { CourseAutocomplete } from '@/features/schools/CourseAutocomplete';
import { SchoolPicker } from '@/features/schools/SchoolPicker';
import { showApiError } from '@/lib/formErrors';
import { EXAM_TYPE_LABELS, SEMESTER_LABELS } from '@/lib/labels';

import { uploadPaper } from './api';
import { FilesField } from './FilesField';
import { API_NAMES, EMPTY_FORM, getYearOptions, LEVEL_OPTIONS, toFormData, uploadSchema } from './uploadForm';

export default function UploadPage() {
  const navigate = useNavigate();
  const form = useForm({ resolver: zodResolver(uploadSchema), defaultValues: EMPTY_FORM });
  const { control, register, setValue, handleSubmit } = form;
  const { errors, isSubmitting } = form.formState;
  const [school, course] = useWatch({ control, name: ['school', 'course'] });

  async function submit(values) {
    try {
      const { paper } = await uploadPaper(toFormData(values));
      toast.success('Paper uploaded');
      navigate(`/papers/${paper.id}`, { replace: true });
    } catch (error) {
      showApiError(error, form, API_NAMES);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <PageHeader title="Upload a paper" description="Share a past question paper with other students." />
      <Card className="p-4 md:p-6">
        <form noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-5">
          <Controller
            name="school"
            control={control}
            render={({ field }) => (
              <SchoolPicker
                {...field}
                error={errors.school?.message}
                onChange={(next) => {
                  field.onChange(next);
                  setValue('course', null); // a course belongs to one school
                }}
              />
            )}
          />
          <Controller
            name="course"
            control={control}
            render={({ field }) => (
              <CourseAutocomplete
                {...field}
                key={school?.slug}
                schoolSlug={school?.slug}
                allowNew
                onChange={(next) => {
                  field.onChange(next);
                  setValue('courseTitle', '');
                }}
                label="Course code"
                error={errors.course?.message}
              />
            )}
          />
          {course?.isNew && (
            <Field
              label="Course title"
              hint={`${course.code} is new here. Write its title as on the paper.`}
              error={errors.courseTitle?.message}
            >
              {(field) => <Input {...field} {...register('courseTitle')} />}
            </Field>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            <SelectField control={control} name="year" label="Year" options={getYearOptions()} placeholder="Pick a year" />
            <SelectField
              control={control}
              name="semester"
              label="Semester"
              options={SEMESTER_LABELS}
              placeholder="Pick a semester"
            />
            <SelectField
              control={control}
              name="examType"
              label="Exam type"
              options={EXAM_TYPE_LABELS}
              placeholder="Pick an exam type"
            />
            <SelectField
              control={control}
              name="level"
              label="Level"
              options={LEVEL_OPTIONS}
              placeholder="Pick a level"
              isOptional
            />
          </div>
          <Field label="Lecturer" isOptional error={errors.lecturer?.message}>
            {(field) => <Input {...field} {...register('lecturer')} autoComplete="off" />}
          </Field>

          <Controller
            name="files"
            control={control}
            render={({ field: { value, onChange, ref } }) => (
              <FilesField
                ref={ref}
                value={value}
                onChange={(files) => {
                  onChange(files);
                  if (files.length > 0) form.trigger('files');
                  else form.clearErrors('files');
                }}
                disabled={isSubmitting}
                error={errors.files?.message}
              />
            )}
          />

          <div className="flex flex-col gap-3 border-t pt-5">
            <p>Upload question papers only. Cover any names or index numbers first.</p>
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
            {errors.root && <FieldError>{errors.root.message}</FieldError>}
            <Button type="submit" size="lg" isLoading={isSubmitting}>
              {isSubmitting ? 'Uploading' : 'Upload paper'}
            </Button>
            {isSubmitting && (
              <p role="status" className="text-sm text-gray-600">
                Sending your pages. This can take a minute on a slow connection, so keep this page open.
              </p>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}
