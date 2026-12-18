import {
  ArrowDown,
  ArrowUp,
  Download,
  FilePlus2,
  Loader2,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import {
  formatFileSize,
  LoadedImage,
  loadImageFromFile,
  validateImageFile,
} from '../../utils/imageTools';
import { imagesToPdf, ImagesToPdfOptions, PdfOutputResult } from '../../utils/pdfTools';

interface ImagePdfItem {
  id: string;
  file: File;
  loaded: LoadedImage;
}

export default function ImagesToPdfPage() {
  const tool = getToolByPath('/tools/images-to-pdf')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [items, setItems] = useState<ImagePdfItem[]>([]);
  const [pageSize, setPageSize] = useState<ImagesToPdfOptions['pageSize']>('a4');
  const [orientation, setOrientation] = useState<ImagesToPdfOptions['orientation']>('auto');
  const [margin, setMargin] = useState<ImagesToPdfOptions['margin']>('small');

  const [output, setOutput] = useState<PdfOutputResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingImages, setIsLoadingImages] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const itemsRef = useRef<ImagePdfItem[]>([]);
  itemsRef.current = items;

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => URL.revokeObjectURL(item.loaded.objectUrl));
    };
  }, []);

  useEffect(() => {
    return () => {
      if (output?.objectUrl) URL.revokeObjectURL(output.objectUrl);
    };
  }, [output]);

  const handleFilesAdded = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    setError(null);
    setOutput(null);
    setIsLoadingImages(true);

    const added: ImagePdfItem[] = [];
    const errors: string[] = [];

    for (const file of incoming) {
      const validationError = validateImageFile(file);
      if (validationError) {
        errors.push(validationError);
        continue;
      }
      try {
        const loaded = await loadImageFromFile(file);
        added.push({
          id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
          file,
          loaded,
        });
      } catch (err) {
        errors.push(err instanceof Error ? err.message : `Failed to load "${file.name}".`);
      }
    }

    if (added.length > 0) {
      setItems((prev) => [...prev, ...added]);
    }
    if (errors.length > 0) {
      setError(errors[0]);
    }
    setIsLoadingImages(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    setOutput(null);
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const removeItem = (id: string) => {
    setOutput(null);
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.loaded.objectUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const handleGeneratePdf = async () => {
    if (items.length === 0) {
      setError('Please add at least one image.');
      return;
    }
    setIsGenerating(true);
    setError(null);
    try {
      const res = await imagesToPdf(
        items.map((i) => ({ file: i.file, loaded: i.loaded })),
        { pageSize, orientation, margin }
      );
      setOutput(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create PDF from images.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    items.forEach((item) => URL.revokeObjectURL(item.loaded.objectUrl));
    setItems([]);
    setOutput(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/jpg,image/png,image/webp"
          className="sr-only"
          id="images-to-pdf-input"
          onChange={(e) => {
            if (e.target.files) handleFilesAdded(e.target.files);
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

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files) handleFilesAdded(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors sm:p-10 ${
            isDragging
              ? 'border-[#2563EB] bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
              : 'border-slate-300 bg-[#F8FAFC] hover:border-[#2563EB]/60 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-blue-500/60'
          }`}
        >
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-[#2563EB] dark:bg-blue-950 dark:text-blue-400">
            {isLoadingImages ? (
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="h-6 w-6" aria-hidden="true" />
            )}
          </div>
          <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-white">
            Drop JPG, PNG, or WebP images here
          </h2>
          <p className="mt-1 max-w-md text-sm text-[#64748B] dark:text-slate-400">
            Combine multiple photos or screenshots into a single PDF document inside your browser.
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoadingImages}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            {items.length > 0 ? 'Add More Images' : 'Select Images'}
          </button>
        </div>

        {items.length > 0 && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <h3 className="font-display text-base font-semibold text-[#0F172A] dark:text-white">
                  Selected Images ({items.length})
                </h3>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear All
                </button>
              </div>

              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {items.map((item, idx) => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <img
                        src={item.loaded.objectUrl}
                        alt={item.file.name}
                        className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-[#0F172A] dark:text-white">
                          {idx + 1}. {item.file.name}
                        </div>
                        <div className="font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                          {item.loaded.width} × {item.loaded.height} px · {formatFileSize(item.file.size)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Move ${item.file.name} up`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] hover:bg-slate-100 disabled:opacity-35 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === items.length - 1}
                        aria-label={`Move ${item.file.name} down`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] hover:bg-slate-100 disabled:opacity-35 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.file.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 dark:border-slate-700 dark:text-red-400 dark:hover:bg-red-950/40"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/50">
              <h3 className="font-display text-base font-semibold text-[#0F172A] dark:text-white">
                PDF Layout Options
              </h3>

              <div>
                <label
                  htmlFor="img-pdf-size"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                >
                  Page Size
                </label>
                <select
                  id="img-pdf-size"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(e.target.value as ImagesToPdfOptions['pageSize']);
                    setOutput(null);
                  }}
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="a4">A4 (210 × 297 mm)</option>
                  <option value="letter">US Letter (8.5 × 11 in)</option>
                  <option value="fit">Fit Page to Each Image</option>
                </select>
              </div>

              {pageSize !== 'fit' && (
                <div>
                  <label
                    htmlFor="img-pdf-orientation"
                    className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                  >
                    Page Orientation
                  </label>
                  <select
                    id="img-pdf-orientation"
                    value={orientation}
                    onChange={(e) => {
                      setOrientation(e.target.value as ImagesToPdfOptions['orientation']);
                      setOutput(null);
                    }}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="auto">Auto (Match Image Aspect Ratio)</option>
                    <option value="portrait">Portrait</option>
                    <option value="landscape">Landscape</option>
                  </select>
                </div>
              )}

              <div>
                <label
                  htmlFor="img-pdf-margin"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                >
                  Page Margin
                </label>
                <select
                  id="img-pdf-margin"
                  value={margin}
                  onChange={(e) => {
                    setMargin(e.target.value as ImagesToPdfOptions['margin']);
                    setOutput(null);
                  }}
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="none">No Margin (0 pt)</option>
                  <option value="small">Small Margin (18 pt)</option>
                  <option value="standard">Standard Margin (36 pt)</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleGeneratePdf}
                disabled={isGenerating}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Creating PDF...
                  </>
                ) : (
                  <>Create PDF ({items.length} {items.length === 1 ? 'page' : 'pages'})</>
                )}
              </button>

              {output && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-xs text-emerald-800 tabular-nums dark:text-emerald-200">
                      {output.pageCount} {output.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                      {formatFileSize(output.blob.size)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const a = document.createElement('a');
                        a.href = output.objectUrl;
                        a.download = 'toolnest-images.pdf';
                        a.click();
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-purple-700"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
