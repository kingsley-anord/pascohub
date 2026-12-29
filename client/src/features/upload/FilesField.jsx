import { FileText, ImagePlus, X } from 'lucide-react';
import { useCallback, useRef } from 'react';

import { Field } from '@/components/Field';
import { Button } from '@/components/ui/button';

import { ACCEPT, checkFile, isPdf, MAX_FILES } from './checkFiles';

const MB = 1024 * 1024;
const formatSize = (bytes) =>
  bytes < MB ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / MB).toFixed(1)} MB`;

/** Picks the pages: up to 10 photos or one PDF. `value` is a list of Files, in page order. */
export function FilesField({ value: files, onChange, error, disabled, ref }) {
  const inputRef = useRef(null);

  function addFiles(event) {
    onChange([...files, ...event.target.files]);
    event.target.value = ''; // so the same file can be picked again after removing it
  }

  return (
    <div className="flex flex-col gap-3">
      <Field
        label="Photos or PDF"
        hint={`Up to ${MAX_FILES} photos in page order, or one PDF. JPEG, PNG, WebP or PDF, at most 10 MB each. iPhone HEIC photos don't work.`}
        error={error}
      >
        {(control) => (
          <Button
            {...control}
            ref={ref}
            variant="outline"
            disabled={disabled}
            className="aria-invalid:border-error"
            onClick={() => inputRef.current.click()}
          >
            <ImagePlus aria-hidden="true" />
            {files.length === 0 ? 'Choose files' : 'Add more files'}
          </Button>
        )}
      </Field>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPT}
        onChange={addFiles}
        className="hidden"
      />
      {files.length > 0 && (
        <ol aria-label="Chosen files" className="flex flex-col gap-2">
          {files.map((file, index) => (
            <FileRow
              key={`${file.name}-${file.lastModified}-${index}`}
              file={file}
              disabled={disabled}
              onRemove={() => onChange(files.filter((other) => other !== file))}
            />
          ))}
        </ol>
      )}
    </div>
  );
}

function FileRow({ file, disabled, onRemove }) {
  const problem = checkFile(file);
  return (
    <li className="flex items-center gap-3 rounded-md border bg-white p-2">
      <Preview file={file} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{file.name}</p>
        <p className="text-sm text-gray-600">{formatSize(file.size)}</p>
        {problem && <p className="text-sm font-medium text-error">This file can&apos;t be used</p>}
      </div>
      <Button variant="ghost" size="icon" disabled={disabled} onClick={onRemove} aria-label={`Remove ${file.name}`}>
        <X aria-hidden="true" />
      </Button>
    </li>
  );
}

function Preview({ file }) {
  // The browser holds the file for as long as the address exists, so it is given back with the image.
  const showFile = useCallback(
    (image) => {
      const url = URL.createObjectURL(file);
      image.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );
  const frame = 'h-16 w-12 shrink-0 rounded-sm border';
  if (isPdf(file) || checkFile(file)) {
    return (
      <div className={`${frame} grid place-content-center bg-gray-50 text-gray-600`}>
        <FileText className="size-6" aria-hidden="true" />
      </div>
    );
  }
  return <img ref={showFile} alt="" className={`${frame} bg-gray-50 object-cover object-top`} />;
}
