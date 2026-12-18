'use client';

import * as React from 'react';
import { AlertCircle, CheckCircle2, FileText, Trash2, UploadCloud } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { Button } from './button';

export interface UploadedDemoFile {
  id: string;
  name: string;
  sizeBytes: number;
  type: string;
}

export interface FileUploadProps {
  id?: string;
  label: string;
  hint?: string;
  error?: string;
  accept?: string;
  allowedExtensions?: readonly string[];
  maxSizeMb?: number;
  multiple?: boolean;
  disabled?: boolean;
  initialFiles?: UploadedDemoFile[];
  onFilesChange?: (files: UploadedDemoFile[]) => void;
  className?: string;
}

export function FileUpload({
  id,
  label,
  hint,
  error,
  accept = '.jpg,.jpeg,.png,.pdf',
  allowedExtensions = ['JPG', 'PNG', 'PDF'],
  maxSizeMb = 2,
  multiple = true,
  disabled = false,
  initialFiles = [],
  onFilesChange,
  className,
}: FileUploadProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const locale = useLocale() as Locale;
  const t = useTranslations('components.fileUpload');

  const inputRef = React.useRef<HTMLInputElement>(null);
  const [files, setFiles] = React.useState<UploadedDemoFile[]>(initialFiles);
  const [localError, setLocalError] = React.useState<string | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const activeError = error ?? localError ?? undefined;
  const maxBytes = maxSizeMb * 1024 * 1024;

  const processFileList = (fileList: FileList | null) => {
    if (!fileList || disabled) return;
    setLocalError(null);
    const added: UploadedDemoFile[] = [];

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
      });
    }

    if (added.length > 0) {
      const next = multiple ? [...files, ...added] : added.slice(0, 1);
      setFiles(next);
      onFilesChange?.(next);
    }
  };

  const handleRemove = (fileId: string) => {
    const next = files.filter((f) => f.id !== fileId);
    setFiles(next);
    onFilesChange?.(next);
  };

  const formatKb = (bytes: number) => {
    const kb = Math.max(1, Math.round(bytes / 1024));
    return locale === 'bn' ? `${formatNumber(kb, locale)} কেবি` : `${formatNumber(kb, locale)} KB`;
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={inputId} className="text-text-primary text-base font-semibold">
        {label}
      </label>
      {hint ? <p className="text-text-muted text-sm">{hint}</p> : null}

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
          'flex flex-col items-start gap-3 rounded-[var(--radius-lg)] border-2 border-dashed p-5 transition-colors duration-150 sm:flex-row sm:items-center sm:justify-between',
          isDragging && 'border-brand-primary bg-brand-tint/60',
          activeError ? 'border-error bg-error-bg/40' : 'border-border-strong bg-surface',
          disabled && 'bg-surface-subtle cursor-not-allowed opacity-65',
        )}
      >
        <div className="flex items-start gap-3">
          <div className="bg-brand-tint text-brand-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)]">
            <UploadCloud className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-0.5">
            <p className="text-text-primary text-base font-medium">{t('dropPrompt')}</p>
            <p className="text-text-muted text-sm">
              {t('constraints', {
                types: allowedExtensions.join(', '),
                maxMb: formatNumber(maxSizeMb, locale),
              })}
            </p>
            <p className="text-text-muted text-xs">{t('demoNote')}</p>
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
          className="shrink-0"
        >
          {t('browseButton')}
        </Button>
      </div>

      {activeError ? (
        <p role="alert" className="text-error flex items-start gap-1.5 text-sm font-medium">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{activeError}</span>
        </p>
      ) : null}

      {files.length > 0 ? (
        <ul className="space-y-2 pt-1" aria-live="polite">
          {files.map((file) => (
            <li
              key={file.id}
              className="border-border-subtle bg-surface flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border px-4 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <FileText className="text-brand-primary h-5 w-5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-text-primary truncate text-sm font-semibold">{file.name}</p>
                  <p className="text-text-muted flex items-center gap-2 text-xs">
                    <span>{formatKb(file.sizeBytes)}</span>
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
                className="text-error hover:bg-error-bg flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
