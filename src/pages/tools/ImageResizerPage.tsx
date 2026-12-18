import { Download, Link2, Link2Off, Loader2, RotateCcw, Upload } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import {
  formatFileSize,
  LoadedImage,
  loadImageFromFile,
  OutputImageFormat,
  ProcessedImageResult,
  resizeImageInBrowser,
  stripFileExtension,
  validateImageFile,
} from '../../utils/imageTools';

const MAX_DIMENSION = 10000;

export default function ImageResizerPage() {
  const tool = getToolByPath('/tools/image-resizer')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [loadedImage, setLoadedImage] = useState<LoadedImage | null>(null);
  const [resized, setResized] = useState<ProcessedImageResult | null>(null);
  const [widthInput, setWidthInput] = useState<string>('');
  const [heightInput, setHeightInput] = useState<string>('');
  const [lockAspectRatio, setLockAspectRatio] = useState<boolean>(true);
  const [outputFormat, setOutputFormat] = useState<OutputImageFormat>('auto');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (loadedImage?.objectUrl) URL.revokeObjectURL(loadedImage.objectUrl);
    };
  }, [loadedImage]);

  useEffect(() => {
    return () => {
      if (resized?.objectUrl) URL.revokeObjectURL(resized.objectUrl);
    };
  }, [resized]);

  const runResize = useCallback(
    async (
      loaded: LoadedImage,
      file: File,
      w: number,
      h: number,
      fmt: OutputImageFormat
    ) => {
      if (!Number.isFinite(w) || !Number.isFinite(h) || w < 1 || h < 1) {
        return;
      }
      if (w > MAX_DIMENSION || h > MAX_DIMENSION) {
        setError(`Dimensions must be between 1 and ${MAX_DIMENSION} pixels.`);
        return;
      }
      setIsProcessing(true);
      setError(null);
      try {
        const result = await resizeImageInBrowser(loaded, file.type, w, h, fmt);
        setResized(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to resize image.');
      } finally {
        setIsProcessing(false);
      }
    },
    []
  );

  const handleFileSelected = async (file: File) => {
    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setIsProcessing(true);
    setError(null);
    try {
      const loaded = await loadImageFromFile(file);
      setSourceFile(file);
      setLoadedImage(loaded);
      setWidthInput(String(loaded.width));
      setHeightInput(String(loaded.height));
      const result = await resizeImageInBrowser(
        loaded,
        file.type,
        loaded.width,
        loaded.height,
        outputFormat
      );
      setResized(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not decode image file.');
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    if (!loadedImage || !sourceFile) return;
    const w = Number(widthInput);
    const h = Number(heightInput);
    if (!Number.isFinite(w) || !Number.isFinite(h) || w < 1 || h < 1) {
      return;
    }
    const timer = setTimeout(() => {
      runResize(loadedImage, sourceFile, w, h, outputFormat);
    }, 150);
    return () => clearTimeout(timer);
  }, [widthInput, heightInput, outputFormat, loadedImage, sourceFile, runResize]);

  const handleWidthChange = (raw: string) => {
    setWidthInput(raw);
    const num = Number(raw);
    if (!loadedImage || !lockAspectRatio || !Number.isFinite(num) || num <= 0) {
      if (raw !== '' && (!Number.isFinite(num) || num < 1)) {
        setError('Width must be at least 1 pixel.');
      } else {
        setError(null);
      }
      return;
    }
    setError(null);
    const ratio = loadedImage.height / loadedImage.width;
    setHeightInput(String(Math.max(1, Math.round(num * ratio))));
  };

  const handleHeightChange = (raw: string) => {
    setHeightInput(raw);
    const num = Number(raw);
    if (!loadedImage || !lockAspectRatio || !Number.isFinite(num) || num <= 0) {
      if (raw !== '' && (!Number.isFinite(num) || num < 1)) {
        setError('Height must be at least 1 pixel.');
      } else {
        setError(null);
      }
      return;
    }
    setError(null);
    const ratio = loadedImage.width / loadedImage.height;
    setWidthInput(String(Math.max(1, Math.round(num * ratio))));
  };

  const applyScalePercent = (percent: number) => {
    if (!loadedImage) return;
    setError(null);
    const w = Math.max(1, Math.round((loadedImage.width * percent) / 100));
    const h = Math.max(1, Math.round((loadedImage.height * percent) / 100));
    setWidthInput(String(w));
    setHeightInput(String(h));
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelected(file);
  };

  const handleDownload = () => {
    if (!resized || !sourceFile) return;
    const baseName = stripFileExtension(sourceFile.name);
    const a = document.createElement('a');
    a.href = resized.objectUrl;
    a.download = `${baseName}-${resized.width}x${resized.height}.${resized.extension}`;
    a.click();
  };

  const handleReset = () => {
    setSourceFile(null);
    setLoadedImage(null);
    setResized(null);
    setWidthInput('');
    setHeightInput('');
    setLockAspectRatio(true);
    setOutputFormat('auto');
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          className="sr-only"
          id="resize-file-input"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileSelected(file);
          }}
        />

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {!loadedImage || !sourceFile ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-colors sm:p-14 ${
              isDragging
                ? 'border-[#2563EB] bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
                : 'border-slate-300 bg-[#F8FAFC] hover:border-[#2563EB]/60 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-blue-500/60'
            }`}
          >
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-[#2563EB] dark:bg-blue-950 dark:text-blue-400">
              {isProcessing ? (
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-6 w-6" aria-hidden="true" />
              )}
            </div>
            <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-white">
              Drop your image here to resize
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-[#64748B] dark:text-slate-400">
              Supports JPG, JPEG, PNG, and WebP. Resize to exact pixel dimensions locally in your browser.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Select Image File
            </button>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="min-w-0">
                  <h2 className="truncate font-display text-base font-semibold text-[#0F172A] dark:text-white">
                    {sourceFile.name}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                    Original: {loadedImage.width} × {loadedImage.height} px · {formatFileSize(sourceFile.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="resize-width"
                    className="mb-1.5 block text-xs font-medium text-[#0F172A] dark:text-slate-200"
                  >
                    Width (px)
                  </label>
                  <input
                    id="resize-width"
                    type="number"
                    min={1}
                    max={MAX_DIMENSION}
                    value={widthInput}
                    onChange={(e) => handleWidthChange(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 font-mono text-sm text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="resize-height"
                    className="mb-1.5 block text-xs font-medium text-[#0F172A] dark:text-slate-200"
                  >
                    Height (px)
                  </label>
                  <input
                    id="resize-height"
                    type="number"
                    min={1}
                    max={MAX_DIMENSION}
                    value={heightInput}
                    onChange={(e) => handleHeightChange(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 font-mono text-sm text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
                <span className="flex items-center gap-2 text-sm font-medium text-[#0F172A] dark:text-slate-200">
                  {lockAspectRatio ? (
                    <Link2 className="h-4 w-4 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
                  ) : (
                    <Link2Off className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                  )}
                  Maintain aspect ratio
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={lockAspectRatio}
                  onClick={() => setLockAspectRatio((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                    lockAspectRatio ? 'bg-[#2563EB]' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      lockAspectRatio ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div>
                <span className="mb-2 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                  Quick scale presets
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {[25, 50, 75, 100].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => applyScalePercent(pct)}
                      className="min-h-[38px] rounded-lg border border-slate-200 bg-[#F8FAFC] font-mono text-xs font-medium text-[#0F172A] transition-colors hover:border-[#2563EB]/40 hover:bg-blue-50/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="resize-output-format"
                  className="mb-2 block text-sm font-medium text-[#0F172A] dark:text-white"
                >
                  Output Format
                </label>
                <select
                  id="resize-output-format"
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value as OutputImageFormat)}
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="auto">Keep Original Format</option>
                  <option value="image/png">PNG</option>
                  <option value="image/jpeg">JPEG</option>
                  <option value="image/webp">WebP</option>
                </select>
              </div>

              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!resized || isProcessing || Boolean(error)}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Resizing...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Download Resized Image
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                >
                  Change Image
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                  Resized Preview
                </h3>
                {resized && (
                  <span className="font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                    {resized.width} × {resized.height} px · {formatFileSize(resized.blob.size)} ·{' '}
                    {resized.extension.toUpperCase()}
                  </span>
                )}
              </div>

              <div className="flex min-h-[300px] flex-1 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                {isProcessing ? (
                  <div className="flex flex-col items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
                    <Loader2 className="h-5 w-5 animate-spin text-[#2563EB]" aria-hidden="true" />
                    <span>Rendering resized image...</span>
                  </div>
                ) : resized ? (
                  <img
                    src={resized.objectUrl}
                    alt="Resized image preview"
                    className="max-h-[360px] max-w-full object-contain"
                  />
                ) : null}
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
