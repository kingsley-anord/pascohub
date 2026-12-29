import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';

import { CheckboxField } from '@/components/CheckboxField';
import { Field, FieldError } from '@/components/Field';
import { PageHeader } from '@/components/PageHeader';
import { SelectField } from '@/components/SelectField';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useSession } from '@/features/auth/session';
import { CourseAutocomplete } from '@/features/schools/CourseAutocomplete';
import { SchoolPicker } from '@/features/schools/SchoolPicker';
import { showCourseTitle } from '@/lib/courseTitle';
import { showApiError } from '@/lib/formErrors';
import { EXAM_TYPE_LABELS, SEMESTER_OPTIONS } from '@/lib/labels';

import { uploadPaper } from './api';
import { celebrateUpload } from './celebrate';
import { readDraft, saveDraft } from './draft';
import { FilesField } from './FilesField';
import {
  API_NAMES,
  describeProblems,
  EMPTY_FORM,
  getYearOptions,
  LEVEL_OPTIONS,
  toFormData,
  uploadSchema,
} from './uploadForm';
import { UploadProgress } from './UploadProgress';

export default function UploadPage() {
  const navigate = useNavigate();
  const userId = useSession().user.id;
  const form = useForm({
    resolver: zodResolver(uploadSchema),
    defaultValues: readDraft(userId) ?? EMPTY_FORM,
    shouldFocusError: false, // useGoToFirstProblem does it, also for what the server says
  });
  const { control, register, setValue, handleSubmit } = form;
  const { errors, isSubmitting, submitCount } = form.formState;
  const [isPreparing, setIsPreparing] = useState(false);
  const [shareSent, setShareSent] = useState(null); // null: not sending
  const formRef = useGoToFirstProblem(form.formState);
  const problems = submitCount > 0 && !isSubmitting ? describeProblems(errors) : null;
  useDraft(form, userId);
  const [school, course] = useWatch({ control, name: ['school', 'course'] });
  const isListed = Boolean(course && !course.isNew);

  /** A listed course brings its title. For a new one, a title that is already typed stays. */
  function pickTitle(next) {
    if (next && !next.isNew) {
      setValue('courseTitle', showCourseTitle(next.title)); // only to look at: `toFormData` sends the course's own
      form.clearErrors('courseTitle');
    } else if (isListed) {
      setValue('courseTitle', '');
    }
  }

  async function submit(values) {
    setShareSent(0);
    try {
      const { paper } = await uploadPaper(toFormData(values), { onProgress: setShareSent });
      // The next upload starts empty, also when the person has already left this page.
      form.reset(EMPTY_FORM);
      saveDraft(userId, EMPTY_FORM);
      celebrateUpload();
      navigate(`/papers/${paper.id}`, { replace: true });
    } catch (error) {
      setShareSent(null);
      showApiError(error, form, API_NAMES);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <PageHeader title="Upload a paper" isInTopBar description="Share a past question paper with other students." />
      <Card className="p-4 md:p-6">
        <form ref={formRef} noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-5">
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
                  setValue('courseTitle', '');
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
                  pickTitle(next);
                }}
                label="Course code"
                error={errors.course?.message}
              />
            )}
          />
          {/* Always here: if it came and went with the course, the fields below would move away under a tap. */}
          <Field
            label="Course title"
            hint="Listed courses fill this in. For a new one, write the title as on the paper."
            error={errors.courseTitle?.message}
          >
            {(field) => <Input {...field} {...register('courseTitle')} readOnly={isListed} className="read-only:bg-gray-100" />}
          </Field>

          <div className="grid gap-5 md:grid-cols-2">
            <SelectField control={control} name="year" label="Year" options={getYearOptions()} placeholder="Pick a year" />
            <SelectField
              control={control}
              name="semester"
              label="Semester"
              options={SEMESTER_OPTIONS}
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
                onBusyChange={setIsPreparing}
                disabled={isSubmitting || isPreparing}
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
            {problems && <FieldError>{problems}</FieldError>}
            {/* No spinner in the button: the loading star is on the screen. */}
            <Button type="submit" size="lg" disabled={isSubmitting || isPreparing} aria-busy={isSubmitting || isPreparing || undefined}>
              {isSubmitting ? 'Uploading' : isPreparing ? 'Getting your files ready' : 'Upload paper'}
            </Button>
            {shareSent !== null && <UploadProgress share={shareSent} />}
          </div>
        </form>
      </Card>
    </div>
  );
}

/** After a try that failed, shows and focuses the first field with a problem. Give the ref to the form. */
function useGoToFirstProblem({ submitCount, isSubmitting }) {
  const formRef = useRef(null);
  useEffect(() => {
    if (submitCount === 0 || isSubmitting) return;
    const field = formRef.current?.querySelector('[aria-invalid="true"]');
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: 'center' }); // focus alone doesn't scroll on every phone
  }, [submitCount, isSubmitting]);
  return formRef;
}

/** Keeps what is filled in when the person leaves the page, or is sent to log in again. */
function useDraft({ getValues }, userId) {
  useEffect(() => () => saveDraft(userId, getValues()), [getValues, userId]);
}
