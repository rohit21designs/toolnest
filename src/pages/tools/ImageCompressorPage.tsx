import { Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import {
  compressImageInBrowser,
  formatFileSize,
  LoadedImage,
  loadImageFromFile,
  OutputImageFormat,
  ProcessedImageResult,
  stripFileExtension,
  validateImageFile,
} from '../../utils/imageTools';

export default function ImageCompressorPage() {
  const tool = getToolByPath('/tools/image-compressor')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [loadedImage, setLoadedImage] = useState<LoadedImage | null>(null);
  const [compressed, setCompressed] = useState<ProcessedImageResult | null>(null);
  const [quality, setQuality] = useState<number>(80);
  const [outputFormat, setOutputFormat] = useState<OutputImageFormat>('auto');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Clean up object URLs
  useEffect(() => {
    return () => {
      if (loadedImage?.objectUrl) URL.revokeObjectURL(loadedImage.objectUrl);
    };
  }, [loadedImage]);

  useEffect(() => {
    return () => {
      if (compressed?.objectUrl) URL.revokeObjectURL(compressed.objectUrl);
    };
  }, [compressed]);

  const runCompression = useCallback(
    async (loaded: LoadedImage, file: File, q: number, fmt: OutputImageFormat) => {
      setIsProcessing(true);
      setError(null);
      try {
        const result = await compressImageInBrowser(loaded, file.type, q, fmt);
        setCompressed(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to compress image.');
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
      const result = await compressImageInBrowser(loaded, file.type, quality, outputFormat);
      setCompressed(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load this image.');
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    if (!loadedImage || !sourceFile) return;
    const timer = setTimeout(() => {
      runCompression(loadedImage, sourceFile, quality, outputFormat);
    }, 120);
    return () => clearTimeout(timer);
  }, [quality, outputFormat, loadedImage, sourceFile, runCompression]);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelected(file);
  };

  const handleDownload = () => {
    if (!compressed || !sourceFile) return;
    const baseName = stripFileExtension(sourceFile.name);
    const a = document.createElement('a');
    a.href = compressed.objectUrl;
    a.download = `${baseName}-compressed.${compressed.extension}`;
    a.click();
  };

  const handleReset = () => {
    setSourceFile(null);
    setLoadedImage(null);
    setCompressed(null);
    setQuality(80);
    setOutputFormat('auto');
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const originalSize = sourceFile?.size ?? 0;
  const compressedSize = compressed?.blob.size ?? 0;
  const rawSavedPercent =
    originalSize > 0 ? ((originalSize - compressedSize) / originalSize) * 100 : 0;
  const savedPercent = Math.max(0, rawSavedPercent);

  const isLosslessPngActive =
    outputFormat === 'image/png' ||
    (outputFormat === 'auto' && compressed?.mimeType === 'image/png');

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          className="sr-only"
          id="compress-file-input"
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
              Drop your image here to compress
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-[#64748B] dark:text-slate-400">
              Supports JPG, JPEG, PNG, and WebP up to 50 MB. Everything runs locally in your browser.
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
                    {loadedImage.width} × {loadedImage.height} px · {sourceFile.type || 'image'}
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

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="compression-quality"
                    className="text-sm font-medium text-[#0F172A] dark:text-white"
                  >
                    Compression Quality
                  </label>
                  <span className="font-mono text-sm font-semibold text-[#2563EB] tabular-nums dark:text-blue-400">
                    {quality}%
                  </span>
                </div>
                <input
                  id="compression-quality"
                  type="range"
                  min={10}
                  max={100}
                  step={1}
                  value={quality}
                  disabled={isLosslessPngActive}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#2563EB] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-700"
                />
                <div className="mt-1.5 flex justify-between text-[11px] text-[#64748B] dark:text-slate-400">
                  <span>Smaller file (10%)</span>
                  <span>Higher detail (100%)</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="compress-output-format"
                  className="mb-2 block text-sm font-medium text-[#0F172A] dark:text-white"
                >
                  Output Format
                </label>
                <select
                  id="compress-output-format"
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value as OutputImageFormat)}
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="auto">Auto (WebP for PNG, JPEG for JPG)</option>
                  <option value="image/webp">WebP (Smallest with transparency)</option>
                  <option value="image/jpeg">JPEG (Best for photos)</option>
                  <option value="image/png">PNG (Lossless, quality slider ignored)</option>
                </select>
                {isLosslessPngActive && (
                  <p className="mt-1.5 text-xs text-amber-700 dark:text-amber-400">
                    PNG encoding in browsers is lossless. Switch to WebP or JPEG to reduce file size with the quality slider.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">Original</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-[#0F172A] tabular-nums dark:text-white">
                    {formatFileSize(originalSize)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">Compressed</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-[#0F172A] tabular-nums dark:text-white">
                    {isProcessing ? '...' : formatFileSize(compressedSize)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">Saved</div>
                  <div
                    className={`mt-0.5 font-mono text-sm font-semibold tabular-nums ${
                      savedPercent > 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    {isProcessing ? '...' : `${savedPercent.toFixed(1)}%`}
                  </div>
                </div>
              </div>

              {rawSavedPercent < 0 && !isProcessing && (
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  At {quality}% quality, this already-optimized image grew slightly. Lower the quality slider or choose WebP to shrink it further.
                </p>
              )}

              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!compressed || isProcessing}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Compressing...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Download Image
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

            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                  Preview Comparison
                </h3>
                {compressed && (
                  <span className="font-mono text-xs text-[#64748B] dark:text-slate-400">
                    Output: {compressed.extension.toUpperCase()}
                  </span>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400">
                    <span className="font-medium text-[#0F172A] dark:text-slate-200">Original</span>
                    <span className="font-mono tabular-nums">{formatFileSize(originalSize)}</span>
                  </div>
                  <div className="flex h-64 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-950">
                    <img
                      src={loadedImage.objectUrl}
                      alt="Original uploaded preview"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400">
                    <span className="font-medium text-[#0F172A] dark:text-slate-200">Compressed</span>
                    <span className="font-mono tabular-nums">
                      {compressed ? formatFileSize(compressed.blob.size) : '—'}
                    </span>
                  </div>
                  <div className="flex h-64 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-950">
                    {isProcessing ? (
                      <div className="flex flex-col items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
                        <Loader2 className="h-5 w-5 animate-spin text-[#2563EB]" aria-hidden="true" />
                        <span>Optimizing image...</span>
                      </div>
                    ) : compressed ? (
                      <img
                        src={compressed.objectUrl}
                        alt="Compressed output preview"
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
