'use client';

import { DragEvent, useRef, useState } from 'react';
import { Camera, Search, Upload, X } from 'lucide-react';

interface ImageUploadDropzoneProps {
  selectedFile: File | null;
  previewUrl: string | null;
  error?: string | null;
  isAnalyzing?: boolean;
  onFileSelect: (file: File) => void;
  onClear: () => void;
  onSearch: () => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ImageUploadDropzone({
  selectedFile,
  previewUrl,
  error,
  isAnalyzing,
  onFileSelect,
  onClear,
  onSearch,
}: ImageUploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const openFilePicker = () => {
    if (!isAnalyzing) {
      inputRef.current?.click();
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <section className="img-search-dropzone-enter mx-auto w-full max-w-3xl">
      <div
        role="button"
        tabIndex={0}
        onClick={openFilePicker}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openFilePicker();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative overflow-hidden rounded-xl border-2 border-dashed bg-white/80 shadow-sm transition-all duration-300 ${
          isDragging
            ? 'img-search-dropzone-active scale-[1.01] border-[var(--spring-olive)] bg-[var(--spring-green)]/10 shadow-md'
            : 'border-base-300 hover:border-[var(--spring-green)] hover:bg-white hover:shadow-md'
        } ${isAnalyzing ? 'cursor-wait opacity-90' : 'cursor-pointer'}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          disabled={isAnalyzing}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              onFileSelect(file);
            }
            event.currentTarget.value = '';
          }}
        />

        {previewUrl ? (
          <div className="p-4 sm:p-5">
            <div className="grid gap-4 sm:grid-cols-[180px_1fr] sm:gap-5 md:grid-cols-[220px_1fr]">
              {/* Image preview */}
              <div className="relative mx-auto aspect-[4/5] w-full max-w-[220px] overflow-hidden rounded-lg bg-base-200/50 sm:mx-0 sm:max-w-none">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt={selectedFile?.name || 'Selected style image'}
                  className="h-full w-full object-cover"
                />
                {/* Gradient overlay at bottom */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/20 to-transparent" />
              </div>

              {/* Info & actions */}
              <div className="flex flex-col justify-center text-center sm:text-left">
                <div className="mb-2.5 inline-flex w-fit items-center gap-2 self-center rounded-full bg-[var(--spring-green)]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)] sm:self-start">
                  <Camera className="h-3 w-3" />
                  Image Ready
                </div>

                <h2 className="truncate text-lg font-bold tracking-tight text-base-content sm:text-xl">
                  {selectedFile?.name || 'Selected image'}
                </h2>

                {selectedFile && (
                  <p className="mt-1 text-xs text-base-content/40">
                    {formatFileSize(selectedFile.size)}
                    {' · '}
                    {selectedFile.type.replace('image/', '').toUpperCase()}
                  </p>
                )}

                <p className="mt-2 text-sm leading-6 text-base-content/55">
                  Use this style reference to find similar pieces from the Hello Spring catalogue.
                </p>

                <div className="mt-4 flex flex-col gap-2 sm:mt-5 sm:flex-row">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onSearch();
                    }}
                    disabled={isAnalyzing}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--spring-olive)] px-5 text-[12px] font-bold uppercase tracking-[0.12em] text-white transition-all duration-200 hover:bg-[var(--spring-green-dark)] hover:shadow-lg hover:shadow-[var(--spring-green)]/20 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isAnalyzing ? (
                      <span className="loading loading-spinner loading-sm" aria-hidden="true" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                    {isAnalyzing ? 'Analyzing…' : 'Search Matches'}
                  </button>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onClear();
                    }}
                    disabled={isAnalyzing}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-base-200 bg-white px-5 text-[12px] font-bold uppercase tracking-[0.12em] text-base-content/55 transition-all duration-200 hover:border-base-300 hover:text-base-content active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <X className="h-4 w-4" />
                    Change Image
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex min-h-[220px] flex-col items-center justify-center px-4 py-10 sm:min-h-[260px] sm:py-14">
            <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-full transition-all duration-300 sm:h-16 sm:w-16 ${
              isDragging
                ? 'scale-110 bg-[var(--spring-green)]/30 text-[var(--spring-olive)]'
                : 'bg-[var(--spring-green)]/15 text-[var(--spring-olive)]'
            }`}>
              {isDragging ? (
                <Upload className="h-6 w-6 sm:h-7 sm:w-7" />
              ) : (
                <Camera className="h-6 w-6 sm:h-7 sm:w-7" />
              )}
            </div>

            <h2 className="text-base font-bold text-base-content sm:text-lg">
              {isDragging ? 'Drop your image here' : 'Drop a style reference'}
            </h2>
            <p className="mt-2 max-w-sm text-center text-sm leading-6 text-base-content/50">
              Drag and drop or click to upload a photo of a style you love.
            </p>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                openFilePicker();
              }}
              className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--spring-olive)] px-6 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition-all duration-200 hover:bg-[var(--spring-green-dark)] hover:shadow-lg hover:shadow-[var(--spring-green)]/20 active:scale-[0.98]"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload Image
            </button>

            <p className="mt-4 text-[11px] text-base-content/35">
              JPG, PNG, or WebP · Max 5MB
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-red-100 bg-red-50 px-4 py-3">
          <div className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
          <p className="text-sm leading-5 text-red-600">{error}</p>
        </div>
      )}
    </section>
  );
}
