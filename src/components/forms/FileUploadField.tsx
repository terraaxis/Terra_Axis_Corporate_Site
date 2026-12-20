import { useRef, useState } from 'react';
import { FileText, Trash2, Upload } from 'lucide-react';
import { formatFileSize, validateUploadFiles } from '../../utils/quotationRules';
import { UPLOAD_LIMITS } from '../../data/quotationOptions';

interface FileUploadFieldProps {
  id: string;
  label: string;
  helperText?: string;
  files: File[];
  onChange: (next: File[]) => void;
}

export function FileUploadField({
  id,
  label,
  helperText,
  files,
  onChange,
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<string[]>([]);

  const handleSelect = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const { accepted, errors: nextErrors } = validateUploadFiles(
      files,
      Array.from(incoming)
    );
    setErrors(nextErrors);
    if (accepted.length > 0) {
      onChange([...files, ...accepted]);
    }
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleRemove = (index: number) => {
    setErrors([]);
    onChange(files.filter((_, i) => i !== index));
  };

  const totalBytes = files.reduce((sum, f) => sum + f.size, 0);

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-[#172227]">
        {label}
      </label>
      <p className="mt-1 text-xs text-[#465359]">
        {helperText ||
          `Optional. Accepted: PDF, JPG, PNG, WebP, DOC, DOCX, XLS, XLSX. Max 10 MB per file, ${UPLOAD_LIMITS.maxFiles} files, 25 MB total.`}
      </p>

      <div className="mt-2.5 flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          id={id}
          type="file"
          multiple
          accept={UPLOAD_LIMITS.allowedExtensions.join(',')}
          onChange={(e) => handleSelect(e.target.files)}
          className="sr-only"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-dashed border-[#004E54]/50 bg-[#F6F8F7] px-4 py-2 text-xs font-semibold text-[#004E54] transition-colors hover:border-[#004E54] hover:bg-[#EAF2F2]"
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>Choose files</span>
        </button>
        {files.length > 0 && (
          <span className="text-xs text-[#465359] tabular-nums">
            {files.length} / {UPLOAD_LIMITS.maxFiles} files · {formatFileSize(totalBytes)} / 25 MB
          </span>
        )}
      </div>

      {errors.length > 0 && (
        <ul className="mt-2.5 space-y-1 text-xs font-medium text-[#B42318]" role="alert">
          {errors.map((err) => (
            <li key={err}>{err}</li>
          ))}
        </ul>
      )}

      {files.length > 0 && (
        <ul className="mt-3 divide-y divide-[#E1E6E8] rounded-md border border-[#E1E6E8] bg-white">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${file.size}-${idx}`}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <FileText className="h-4 w-4 shrink-0 text-[#004E54]" aria-hidden="true" />
                <span className="truncate font-medium text-[#172227]">{file.name}</span>
                <span className="shrink-0 tabular-nums text-[#465359]">
                  {formatFileSize(file.size)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                aria-label={`Remove ${file.name}`}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#465359] hover:bg-[#FEE4E2] hover:text-[#B42318]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
