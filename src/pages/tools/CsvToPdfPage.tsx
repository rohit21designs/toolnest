import { Download, RotateCcw, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { stripFileExtension } from '../../utils/documentConverters';
import { formatFileSize } from '../../utils/imageTools';
import { csvToPdf, validateCsvFile } from '../../utils/spreadsheetAndDataConverters';

const SAMPLE_CSV = `Invoice,Client,Date,Status,Amount
INV-101,Northwind Labs,2026-03-04,Paid,$1,450.00
INV-102,Bluejay Retail,2026-03-08,Pending,$890.00
INV-103,Harbor Studio,2026-03-11,Paid,$2,310.00
INV-104,Summit Logistics,2026-03-15,Paid,$1,780.00`;

export default function CsvToPdfPage() {
  const tool = getToolByPath('/tools/csv-to-pdf')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [fileName, setFileName] = useState('table.csv');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('landscape');
  const [delimiter, setDelimiter] = useState<',' | ';' | '\t'>(',');
  const [result, setResult] = useState<{
    blob: Blob;
    objectUrl: string;
    pageCount: number;
    rowCount: number;
    colCount: number;
    previewRows: string[][];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (result?.objectUrl) URL.revokeObjectURL(result.objectUrl);
    };
  }, [result]);

  useEffect(() => {
    if (!csvText.trim()) {
      setResult(null);
      setError(null);
      return;
    }
    try {
      setError(null);
      const res = csvToPdf(csvText, orientation, delimiter);
      setResult(res);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Unable to generate PDF table.');
    }
  }, [csvText, orientation, delimiter]);

  const handleFile = async (file: File) => {
    const err = validateCsvFile(file);
    if (err) {
      setError(err);
      return;
    }
    const text = await file.text();
    setFileName(file.name);
    if (file.name.toLowerCase().endsWith('.tsv')) {
      setDelimiter('\t');
    }
    setCsvText(text);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = () => {
    if (!result) return;
    const a = document.createElement('a');
    a.href = result.objectUrl;
    a.download = `${stripFileExtension(fileName)}.pdf`;
    a.click();
  };

  const handleClear = () => {
    setCsvText('');
    setResult(null);
    setError(null);
    setFileName('table.csv');
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.tsv,.txt,text/csv,text/plain"
          className="sr-only"
          id="csv-to-pdf-input"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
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

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[#0F172A] dark:text-white">
                CSV Input
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload CSV
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#64748B] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear
                </button>
              </div>
            </div>

            <textarea
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="Paste CSV rows here or upload a .csv file..."
              aria-label="CSV input text"
              rows={11}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 font-mono text-xs leading-relaxed text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <div className="mb-1 text-xs font-medium text-[#64748B] dark:text-slate-400">
                  Page Orientation
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(['landscape', 'portrait'] as const).map((ori) => (
                    <button
                      key={ori}
                      type="button"
                      onClick={() => setOrientation(ori)}
                      className={`min-h-[38px] rounded-xl border px-2 text-xs font-semibold capitalize transition-colors ${
                        orientation === ori
                          ? 'border-[#2563EB] bg-blue-50/80 text-[#2563EB] dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300'
                          : 'border-slate-200 bg-[#F8FAFC] text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {ori}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label
                  htmlFor="csv-pdf-delimiter"
                  className="mb-1 block text-xs font-medium text-[#64748B] dark:text-slate-400"
                >
                  Delimiter
                </label>
                <select
                  id="csv-pdf-delimiter"
                  value={delimiter}
                  onChange={(e) => setDelimiter(e.target.value as ',' | ';' | '\t')}
                  className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value=",">Comma (,)</option>
                  <option value=";">Semicolon (;)</option>
                  <option value={'\t'}>Tab (TSV)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                  Table Preview
                </h3>
                {result && (
                  <span className="font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                    {result.pageCount} {result.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                    {formatFileSize(result.blob.size)}
                  </span>
                )}
              </div>

              <div className="max-h-72 overflow-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
                {result ? (
                  <table className="min-w-full border-collapse text-left text-xs">
                    <tbody>
                      {result.previewRows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className={
                            rIdx === 0
                              ? 'bg-blue-50/70 font-semibold text-[#0F172A] dark:bg-blue-950/30 dark:text-white'
                              : 'border-t border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-300'
                          }
                        >
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="border-r border-slate-100 px-3 py-2 whitespace-nowrap dark:border-slate-800"
                            >
                              {cell || '\u00A0'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-8 text-center text-xs text-[#64748B] dark:text-slate-400">
                    Enter or upload CSV rows to preview your PDF table.
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={!result}
              onClick={handleDownload}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download PDF Table
            </button>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
