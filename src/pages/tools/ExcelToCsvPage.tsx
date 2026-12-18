import { Check, Copy, Download, FileSpreadsheet, Loader2, RotateCcw, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { stripFileExtension } from '../../utils/documentConverters';
import { formatFileSize } from '../../utils/imageTools';
import {
  excelSheetToCsv,
  InspectedWorkbook,
  inspectExcelWorkbook,
} from '../../utils/spreadsheetAndDataConverters';

export default function ExcelToCsvPage() {
  const tool = getToolByPath('/tools/excel-to-csv')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [workbookData, setWorkbookData] = useState<InspectedWorkbook | null>(null);
  const [selectedSheet, setSelectedSheet] = useState<string>('');
  const [delimiter, setDelimiter] = useState<',' | ';' | '\t'>(',');
  const [csvResult, setCsvResult] = useState<{
    csvText: string;
    rowCount: number;
    colCount: number;
    blob: Blob;
    objectUrl: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (csvResult?.objectUrl) URL.revokeObjectURL(csvResult.objectUrl);
    };
  }, [csvResult]);

  const handleFile = async (file: File) => {
    setError(null);
    setCsvResult(null);
    setIsProcessing(true);
    try {
      const inspected = await inspectExcelWorkbook(file);
      const firstSheet = inspected.sheetNames[0];
      setSourceFile(file);
      setWorkbookData(inspected);
      setSelectedSheet(firstSheet);
      const res = excelSheetToCsv(inspected.workbook, firstSheet, delimiter);
      setCsvResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to inspect Excel workbook.');
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  useEffect(() => {
    if (!workbookData || !selectedSheet) return;
    try {
      setError(null);
      const res = excelSheetToCsv(workbookData.workbook, selectedSheet, delimiter);
      setCsvResult(res);
    } catch (err) {
      setCsvResult(null);
      setError(err instanceof Error ? err.message : 'Failed to convert selected worksheet.');
    }
  }, [workbookData, selectedSheet, delimiter]);

  const handleCopy = async () => {
    if (!csvResult) return;
    await navigator.clipboard.writeText(csvResult.csvText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!csvResult || !sourceFile) return;
    const base = stripFileExtension(sourceFile.name);
    const safeSheet = selectedSheet.replace(/[^a-zA-Z0-9_-]+/g, '_');
    const ext = delimiter === '\t' ? 'tsv' : 'csv';
    const a = document.createElement('a');
    a.href = csvResult.objectUrl;
    a.download = `${base}-${safeSheet}.${ext}`;
    a.click();
  };

  const handleReset = () => {
    setSourceFile(null);
    setWorkbookData(null);
    setSelectedSheet('');
    setCsvResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const previewRows = selectedSheet ? workbookData?.previews[selectedSheet] ?? [] : [];

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.xlsm,.ods,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
          className="sr-only"
          id="excel-to-csv-input"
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

        {!workbookData || !sourceFile ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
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
              {isProcessing ? 'Reading workbook sheets...' : 'Drop an Excel (.xlsx, .xls, .ods) file here'}
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-[#64748B] dark:text-slate-400">
              Choose any worksheet inside your workbook, pick your delimiter, preview rows, and export CSV locally.
            </p>
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => fileInputRef.current?.click()}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Select Excel Workbook
            </button>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] dark:bg-blue-950 dark:text-blue-400">
                    <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-base font-semibold text-[#0F172A] dark:text-white">
                      {sourceFile.name}
                    </h2>
                    <p className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                      {workbookData.sheetNames.length}{' '}
                      {workbookData.sheetNames.length === 1 ? 'worksheet' : 'worksheets'} ·{' '}
                      {formatFileSize(sourceFile.size)}
                    </p>
                  </div>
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

              <div>
                <label
                  htmlFor="excel-csv-sheet-select"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-white"
                >
                  Select Worksheet
                </label>
                <select
                  id="excel-csv-sheet-select"
                  value={selectedSheet}
                  onChange={(e) => setSelectedSheet(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {workbookData.sheetNames.map((name) => (
                    <option key={name} value={name}>
                      {name} ({workbookData.rowCounts[name]} rows)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="mb-2 text-sm font-medium text-[#0F172A] dark:text-white">
                  Field Delimiter
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Comma (,)', value: ',' as const },
                    { label: 'Semicolon (;)', value: ';' as const },
                    { label: 'Tab (TSV)', value: '\t' as const },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setDelimiter(opt.value)}
                      className={`min-h-[38px] rounded-xl border px-2 py-1.5 text-xs font-semibold transition-colors ${
                        delimiter === opt.value
                          ? 'border-[#2563EB] bg-blue-50/80 text-[#2563EB] dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300'
                          : 'border-slate-200 bg-[#F8FAFC] text-[#0F172A] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {csvResult && (
                <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400">Dimensions</div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-[#0F172A] tabular-nums dark:text-white">
                      {csvResult.rowCount} × {csvResult.colCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400">Output Size</div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-[#0F172A] tabular-nums dark:text-white">
                      {formatFileSize(csvResult.blob.size)}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  disabled={!csvResult}
                  onClick={handleDownload}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download {delimiter === '\t' ? 'TSV' : 'CSV'}
                </button>
                <button
                  type="button"
                  disabled={!csvResult}
                  onClick={handleCopy}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                  Worksheet Preview: {selectedSheet}
                </h3>
                <span className="font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                  Showing {previewRows.length} rows
                </span>
              </div>

              <div className="max-h-56 overflow-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
                <table className="min-w-full border-collapse text-left text-xs">
                  <tbody>
                    {previewRows.map((row, rIdx) => (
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
              </div>

              {csvResult && (
                <div>
                  <div className="mb-1.5 text-xs font-medium text-[#64748B] dark:text-slate-400">
                    Raw CSV Preview
                  </div>
                  <pre className="max-h-40 overflow-auto rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs text-[#0F172A] dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                    {csvResult.csvText.slice(0, 4000)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
