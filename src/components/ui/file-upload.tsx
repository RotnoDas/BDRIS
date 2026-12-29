'use client';

import * as React from 'react';
import { CheckCircle2, FileText, Trash2, UploadCloud } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { Button } from './button';
import { ErrorMessage, FieldSuccessMessage } from './error-message';
import { Select, type SelectOption } from './select';

export interface UploadedDemoFile {
  id: string;
  name: string;
  sizeBytes: number;
  type: string;
  category?: string;
  categoryLabel?: string;
  progress?: number;
}

export interface FileUploadProps {
  id?: string;
  label: string;
  hint?: string;
  error?: string;
  success?: boolean | string;
  accept?: string;
  allowedExtensions?: readonly string[];
  maxSizeMb?: number;
  multiple?: boolean;
  disabled?: boolean;
  files?: UploadedDemoFile[];
  initialFiles?: UploadedDemoFile[];
  onFilesChange?: (files: UploadedDemoFile[]) => void;
  categoryLabel?: string;
  categoryOptions?: SelectOption[];
  className?: string;
}

export function FileUpload({
  id,
  label,
  hint,
  error,
  success,
  accept = '.jpg,.jpeg,.png,.pdf',
  allowedExtensions = ['JPG', 'PNG', 'PDF'],
  maxSizeMb = 2,
  multiple = true,
  disabled = false,
  files: controlledFiles,
  initialFiles = [],
  onFilesChange,
  categoryLabel,
  categoryOptions,
  className,
}: FileUploadProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const locale = useLocale() as Locale;
  const t = useTranslations('components.fileUpload');

  const inputRef = React.useRef<HTMLInputElement>(null);
  const [internalFiles, setInternalFiles] = React.useState<UploadedDemoFile[]>(initialFiles);
  const files = controlledFiles ?? internalFiles;
  const [selectedCategory, setSelectedCategory] = React.useState<string>(
    categoryOptions?.[0]?.value ?? '',
  );
  const [localError, setLocalError] = React.useState<string | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const activeError = error ?? localError ?? undefined;
  const hasSuccess = !activeError && Boolean(success);
  const successText = typeof success === 'string' ? success : undefined;
  const maxBytes = maxSizeMb * 1024 * 1024;

  const commitFiles = React.useCallback(
    (next: UploadedDemoFile[]) => {
      if (controlledFiles === undefined) {
        setInternalFiles(next);
      }
      onFilesChange?.(next);
    },
    [controlledFiles, onFilesChange],
  );

  const processFileList = (fileList: FileList | null) => {
    if (!fileList || disabled) return;
    setLocalError(null);
    const added: UploadedDemoFile[] = [];
    const catObj = categoryOptions?.find((c) => c.value === selectedCategory);
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    for (const file of Array.from(fileList)) {
      const ext = file.name.split('.').pop()?.toUpperCase() ?? '';
      const validType =
        allowedExtensions.includes(ext) || (ext === 'JPEG' && allowedExtensions.includes('JPG'));
      if (!validType) {
        setLocalError(t('errorType'));
        continue;
      }
      if (file.size > maxBytes) {
        setLocalError(t('errorSize', { maxMb: formatNumber(maxSizeMb, locale) }));
        continue;
      }
      added.push({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        sizeBytes: file.size,
        type: ext,
        category: catObj?.value,
        categoryLabel: catObj?.label,
        progress: prefersReduced ? 100 : 40,
      });
    }

    if (added.length > 0) {
      const next = multiple ? [...files, ...added] : added.slice(0, 1);
      commitFiles(next);

      if (!prefersReduced) {
        window.setTimeout(() => {
          commitFiles(next.map((f) => ({ ...f, progress: 100 })));
        }, 220);
      }
    }
  };

  const handleRemove = (fileId: string) => {
    const next = files.filter((f) => f.id !== fileId);
    commitFiles(next);
  };

  const formatKb = (bytes: number) => {
    const kb = Math.max(1, Math.round(bytes / 1024));
    return locale === 'bn' ? `${formatNumber(kb, locale)} কেবি` : `${formatNumber(kb, locale)} KB`;
  };

  return (
    <div className={cn('flex min-w-0 flex-col gap-3', className)}>
      <div>
        <label htmlFor={inputId} className="text-text-primary text-base font-semibold">
          {label}
        </label>
        {hint ? <p className="text-text-secondary mt-1 text-sm">{hint}</p> : null}
      </div>

      {categoryOptions && categoryOptions.length > 0 ? (
        <Select
          id={`${inputId}-category`}
          label={categoryLabel}
          options={categoryOptions}
          value={selectedCategory}
          onValueChange={setSelectedCategory}
          disabled={disabled}
          className="w-full max-w-md min-w-0"
        />
      ) : null}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          processFileList(e.dataTransfer.files);
        }}
        className={cn(
          'group/drop flex min-w-0 flex-col items-start gap-3.5 rounded-[14px] border-2 border-dashed p-3.5 transition-[border-color,background-color,box-shadow,transform] duration-150 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-5',
          isDragging &&
            'scale-[1.008] border-brand-primary bg-brand-tint/70 shadow-[0_8px_22px_rgba(0,88,68,0.12)]',
          activeError
            ? 'border-error bg-error-bg/35'
            : hasSuccess
              ? 'border-success bg-success-bg/25'
              : 'border-border-strong/80 bg-canvas/55 hover:border-brand-primary hover:bg-brand-tint/30 hover:shadow-[0_4px_14px_rgba(0,63,50,0.06)]',
          disabled && 'bg-surface-subtle cursor-not-allowed opacity-65',
        )}
      >
        <div className="flex min-w-0 items-start gap-3.5">
          <div className="border-brand-tint-border bg-brand-tint text-brand-primary group-hover/drop:bg-brand-primary group-hover/drop:text-on-brand flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] border shadow-[var(--shadow-xs)] transition-[background-color,color,transform] duration-150 group-hover/drop:scale-105">
            <UploadCloud className="h-5.5 w-5.5" aria-hidden="true" />
          </div>
          <div className="min-w-0 space-y-1">
            <p className="text-text-primary text-[15.5px] leading-snug font-semibold">
              {t('dropPrompt')}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {allowedExtensions.map((ext) => (
                <span
                  key={ext}
                  className="border-border-subtle bg-surface text-text-secondary rounded-[5px] border px-1.5 py-0.5 font-mono text-[11px] font-bold"
                >
                  {ext}
                </span>
              ))}
              <span className="text-text-secondary text-xs">
                {t('constraints', {
                  types: allowedExtensions.join(', '),
                  maxMb: formatNumber(maxSizeMb, locale),
                })}
              </span>
            </div>
            <p className="text-text-secondary text-xs">{t('demoNote')}</p>
          </div>
        </div>

        <input
          ref={inputRef}
          id={inputId}
          name={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => {
            processFileList(e.target.files);
            e.target.value = '';
          }}
          className="sr-only"
        />

        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="h-auto min-h-[40px] max-w-full shrink-0 whitespace-normal py-2"
        >
          {t('browseButton')}
        </Button>
      </div>

      <ErrorMessage message={activeError} />
      {!activeError && successText ? <FieldSuccessMessage message={successText} /> : null}

      {files.length > 0 ? (
        <ul className="space-y-2 pt-1" aria-live="polite">
          {files.map((file) => {
            const pct = file.progress ?? 100;
            return (
              <li
                key={file.id}
                className="bdris-field-msg border-brand-tint-border/80 bg-surface rounded-[12px] border px-4 py-3 shadow-[var(--shadow-xs)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="bg-brand-tint text-brand-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px]">
                      <FileText className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <p className="text-text-primary max-w-full min-w-0 truncate text-sm font-semibold">
                          {file.name}
                        </p>
                        {file.categoryLabel ? (
                          <span className="bg-brand-tint text-brand-primary max-w-full rounded px-2 py-0.5 text-xs font-semibold break-words">
                            {file.categoryLabel}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-text-secondary flex flex-wrap items-center gap-2 text-xs">
                        <span>{formatKb(file.sizeBytes)}</span>
                        <span>· {file.type}</span>
                        <span className="text-success inline-flex items-center gap-1 font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('uploaded')}
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleRemove(file.id)}
                    aria-label={t('removeFile', { name: file.name })}
                    className="text-error hover:bg-error-bg flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[6px] transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div
                  className="bg-surface-subtle mt-2 h-1.5 w-full overflow-hidden rounded-full"
                  role="progressbar"
                  aria-label={t('progressAria', { name: file.name })}
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="bg-success h-full rounded-full transition-all duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
