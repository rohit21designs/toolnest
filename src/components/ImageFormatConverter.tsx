import { Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ToolLayout } from './ToolLayout';
import { ToolMeta } from '../config/tools';
import {
  convertImageFormatInBrowser,
  convertImageToGifInBrowser,
  formatFileSize,
  LoadedImage,
  loadImageFromFile,
  MAX_IMAGE_FILE_BYTES,
  ProcessedImageResult,
  stripFileExtension,
  validateBroadImageFile,
} from '../utils/imageTools';

export type ConverterKind =
  | 'jpg-to-png'
  | 'png-to-jpg'
  | 'image-to-webp'
  | 'image-to-png'
  | 'image-to-jpg'
  | 'image-to-gif';

interface ImageFormatConverterProps {
  tool: ToolMeta;
  kind: ConverterKind;
}

const BG_PRESETS = [
  { label: 'White', value: '#FFFFFF' },
  { label: 'Light Slate', value: '#F8FAFC' },
  { label: 'Black', value: '#000000' },
  { label: 'Dark Navy', value: '#0F172A' },
];

const GIF_COLOR_OPTIONS = [64, 128, 256];

export function ImageFormatConverter({ tool, kind }: ImageFormatConverterProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [loadedImage, setLoadedImage] = useState<LoadedImage | null>(null);
  const [converted, setConverted] = useState<ProcessedImageResult | null>(null);
  const [quality, setQuality] = useState<number>(kind === 'image-to-webp' ? 85 : 92);
  const [gifColors, setGifColors] = useState<number>(256);
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isGif = kind === 'image-to-gif';
  const isJpgTarget = kind === 'png-to-jpg' || kind === 'image-to-jpg';
  const isPngTarget = kind === 'jpg-to-png' || kind === 'image-to-png';
  const targetMime: 'image/png' | 'image/jpeg' | 'image/webp' = isPngTarget
    ? 'image/png'
    : isJpgTarget
      ? 'image/jpeg'
      : 'image/webp';

  const acceptAttr =
    kind === 'jpg-to-png'
      ? 'image/jpeg,image/jpg,.jpg,.jpeg'
      : kind === 'png-to-jpg'
        ? 'image/png,.png'
        : 'image/jpeg,image/jpg,image/png,image/webp,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.gif,.bmp';

  useEffect(() => {
    return () => {
      if (loadedImage?.objectUrl) URL.revokeObjectURL(loadedImage.objectUrl);
    };
  }, [loadedImage]);

  useEffect(() => {
    return () => {
      if (converted?.objectUrl) URL.revokeObjectURL(converted.objectUrl);
    };
  }, [converted]);

  const validateSource = (file: File): string | null => {
    const type = file.type.toLowerCase();
    const name = file.name.toLowerCase();

    if (file.size === 0) return 'This file appears to be empty.';
    if (file.size > MAX_IMAGE_FILE_BYTES) {
      return 'File is larger than 50 MB. Please choose a smaller image.';
    }

    if (kind === 'jpg-to-png') {
      if (type !== 'image/jpeg' && type !== 'image/jpg' && !/\.(jpe?g)$/i.test(name)) {
        return 'Please upload a JPG or JPEG image for JPG to PNG conversion.';
      }
      return null;
    }
    if (kind === 'png-to-jpg') {
      if (type !== 'image/png' && !/\.png$/i.test(name)) {
        return 'Please upload a PNG image for PNG to JPG conversion.';
      }
      return null;
    }
    return validateBroadImageFile(file);
  };

  const runConversion = useCallback(
    async (loaded: LoadedImage, q: number, bg: string, colors: number) => {
      setIsProcessing(true);
      setError(null);
      try {
        const res = isGif
          ? await convertImageToGifInBrowser(loaded, { maxColors: colors, backgroundColor: bg })
          : await convertImageFormatInBrowser(loaded, {
              targetMime,
              qualityPercent: q,
              backgroundColor: bg,
            });
        setConverted(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to convert image.');
      } finally {
        setIsProcessing(false);
      }
    },
    [isGif, targetMime]
  );

  const handleFileSelected = async (file: File) => {
    const validationErr = validateSource(file);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setError(null);
    setIsProcessing(true);
    try {
      const loaded = await loadImageFromFile(file);
      setSourceFile(file);
      setLoadedImage(loaded);
      const res = isGif
        ? await convertImageToGifInBrowser(loaded, {
            maxColors: gifColors,
            backgroundColor: bgColor,
          })
        : await convertImageFormatInBrowser(loaded, {
            targetMime,
            qualityPercent: quality,
            backgroundColor: bgColor,
          });
      setConverted(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not decode image.');
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    if (!loadedImage) return;
    const timer = setTimeout(() => {
      runConversion(loadedImage, quality, bgColor, gifColors);
    }, 100);
    return () => clearTimeout(timer);
  }, [quality, bgColor, gifColors, loadedImage, runConversion]);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelected(file);
  };

  const handleDownload = () => {
    if (!converted || !sourceFile) return;
    const baseName = stripFileExtension(sourceFile.name);
    const a = document.createElement('a');
    a.href = converted.objectUrl;
    a.download = `${baseName}.${converted.extension}`;
    a.click();
  };

  const handleReset = () => {
    setSourceFile(null);
    setLoadedImage(null);
    setConverted(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const dropTitle =
    kind === 'jpg-to-png'
      ? 'Drop a JPG or JPEG image here'
      : kind === 'png-to-jpg'
        ? 'Drop a PNG image here'
        : isPngTarget
          ? 'Drop an image to convert to PNG'
          : isJpgTarget
            ? 'Drop an image to convert to JPG'
            : isGif
              ? 'Drop an image to encode as GIF'
              : 'Drop a JPG, PNG, GIF, or BMP image here';

  const dropDesc =
    kind === 'jpg-to-png'
      ? 'Converts JPG/JPEG to lossless PNG while preserving exact pixel dimensions.'
      : kind === 'png-to-jpg'
        ? 'Converts PNG to JPG locally with custom background color support for transparency.'
        : isPngTarget
          ? 'Supports JPG, JPEG, WebP, GIF, and BMP inputs—exported as lossless PNG with exact pixel dimensions.'
          : isJpgTarget
            ? 'Supports PNG, WebP, GIF, BMP, and JPG inputs with transparency fill color and quality slider.'
            : isGif
              ? 'Encodes JPG, PNG, WebP, or BMP images into real GIF89a files using browser-side palette quantization.'
              : 'Converts JPG, PNG, GIF, or BMP images to lightweight WebP locally inside your browser.';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptAttr}
          className="sr-only"
          id={`convert-input-${kind}`}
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
              {dropTitle}
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-[#64748B] dark:text-slate-400">
              {dropDesc}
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
                    {loadedImage.width} × {loadedImage.height} px (preserved)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
              </div>

              {(isJpgTarget || isGif) && (
                <div>
                  <label
                    htmlFor={`bg-color-${kind}`}
                    className="mb-2 block text-sm font-medium text-[#0F172A] dark:text-white"
                  >
                    Transparency Background Color
                  </label>
                  <p className="mb-2.5 text-xs text-[#64748B] dark:text-slate-400">
                    {isJpgTarget
                      ? 'JPG does not support transparency. Transparent areas will be filled with this color.'
                      : 'Transparent areas are flattened onto this backdrop before GIF palette quantization.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {BG_PRESETS.map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => setBgColor(preset.value)}
                        className={`inline-flex min-h-[36px] items-center gap-2 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                          bgColor.toUpperCase() === preset.value
                            ? 'border-[#2563EB] bg-blue-50/70 text-[#2563EB] dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300'
                            : 'border-slate-200 bg-[#F8FAFC] text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-sm border border-slate-300 dark:border-slate-600"
                          style={{ backgroundColor: preset.value }}
                          aria-hidden="true"
                        />
                        {preset.label}
                      </button>
                    ))}
                    <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      <input
                        id={`bg-color-${kind}`}
                        type="color"
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                      />
                      Custom
                    </label>
                  </div>
                </div>
              )}

              {isGif ? (
                <div>
                  <div className="mb-2 text-sm font-medium text-[#0F172A] dark:text-white">
                    GIF Color Palette Size
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {GIF_COLOR_OPTIONS.map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setGifColors(count)}
                        className={`min-h-[38px] rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                          gifColors === count
                            ? 'border-[#2563EB] bg-blue-50/80 text-[#2563EB] dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300'
                            : 'border-slate-200 bg-[#F8FAFC] text-[#0F172A] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {count} colors
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                !isPngTarget && (
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label
                        htmlFor={`quality-slider-${kind}`}
                        className="text-sm font-medium text-[#0F172A] dark:text-white"
                      >
                        {isJpgTarget ? 'JPG Quality' : 'WebP Quality'}
                      </label>
                      <span className="font-mono text-sm font-semibold text-[#2563EB] tabular-nums dark:text-blue-400">
                        {quality}%
                      </span>
                    </div>
                    <input
                      id={`quality-slider-${kind}`}
                      type="range"
                      min={10}
                      max={100}
                      step={1}
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#2563EB] dark:bg-slate-700"
                    />
                  </div>
                )
              )}

              <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">Original Size</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-[#0F172A] tabular-nums dark:text-white">
                    {formatFileSize(sourceFile.size)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                    Converted ({converted?.extension.toUpperCase() ?? '...'})
                  </div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-[#0F172A] tabular-nums dark:text-white">
                    {isProcessing || !converted ? '...' : formatFileSize(converted.blob.size)}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!converted || isProcessing}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Converting...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Download {converted?.extension.toUpperCase() ?? 'Image'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                >
                  Change Image
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                  Preview ({loadedImage.width} × {loadedImage.height} px)
                </h3>
                {converted && (
                  <span className="font-mono text-xs text-[#64748B] dark:text-slate-400">
                    Output: {converted.extension.toUpperCase()}
                  </span>
                )}
              </div>

              <div className="flex h-72 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
                {isProcessing ? (
                  <div className="flex flex-col items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
                    <Loader2 className="h-5 w-5 animate-spin text-[#2563EB]" aria-hidden="true" />
                    <span>Converting image...</span>
                  </div>
                ) : converted ? (
                  <img
                    src={converted.objectUrl}
                    alt="Converted image preview"
                    className="max-h-full max-w-full object-contain"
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
