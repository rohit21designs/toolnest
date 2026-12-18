import { Check, Copy, Download, RotateCcw, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { stripFileExtension } from '../../utils/documentConverters';
import { jsonToCsv } from '../../utils/spreadsheetAndDataConverters';

const SAMPLE_JSON = `[
  {
    "id": 101,
    "name": "Maya Lin",
    "role": "Product Designer",
    "location": { "city": "Toronto", "country": "Canada" }
  },
  {
    "id": 102,
    "name": "Liam Patel",
    "role": "Frontend Engineer",
    "location": { "city": "London", "country": "UK" }
  }
]`;

export default function JsonToCsvPage() {
  const tool = getToolByPath('/tools/json-to-csv')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [jsonText, setJsonText] = useState(SAMPLE_JSON);
  const [fileName, setFileName] = useState('data.json');
  const [delimiter, setDelimiter] = useState<',' | ';' | '\t'>(',');
  const [viewMode, setViewMode] = useState<'table' | 'raw'>('table');
  const [copied, setCopied] = useState(false);

  const parsedResult = useMemo(() => {
    if (!jsonText.trim()) return { data: null, error: null };
    try {
      return { data: jsonToCsv(jsonText, delimiter), error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unable to convert JSON to CSV.',
      };
    }
  }, [jsonText, delimiter]);

  const handleFile = async (file: File) => {
    const text = await file.text();
    setFileName(file.name);
    setJsonText(text);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCopy = async () => {
    if (!parsedResult.data) return;
    await navigator.clipboard.writeText(parsedResult.data.csvText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!parsedResult.data) return;
    const ext = delimiter === '\t' ? 'tsv' : 'csv';
    const blob = new Blob([parsedResult.data.csvText], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${stripFileExtension(fileName)}.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="sr-only"
          id="json-to-csv-input"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />

        {parsedResult.error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {parsedResult.error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[#0F172A] dark:text-white">
                JSON Input
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload JSON
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setJsonText('');
                    setFileName('data.json');
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#64748B] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear
                </button>
              </div>
            </div>

            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder="Paste a JSON array or object..."
              aria-label="JSON input"
              rows={13}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 font-mono text-xs leading-relaxed text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />

            <div>
              <div className="mb-1.5 text-xs font-medium text-[#64748B] dark:text-slate-400">
                Delimiter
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
                        : 'border-slate-200 bg-[#F8FAFC] text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                      viewMode === 'table'
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#64748B] hover:text-[#0F172A] dark:text-slate-300'
                    }`}
                  >
                    Table Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('raw')}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                      viewMode === 'raw'
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#64748B] hover:text-[#0F172A] dark:text-slate-300'
                    }`}
                  >
                    Raw CSV
                  </button>
                </div>

                {parsedResult.data && (
                  <span className="font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                    {parsedResult.data.rowCount} rows × {parsedResult.data.colCount} cols
                  </span>
                )}
              </div>

              {parsedResult.data ? (
                viewMode === 'table' ? (
                  <div className="max-h-72 overflow-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
                    <table className="min-w-full border-collapse text-left text-xs">
                      <tbody>
                        {parsedResult.data.previewRows.map((row, rIdx) => (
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
                ) : (
                  <textarea
                    readOnly
                    value={parsedResult.data.csvText}
                    aria-label="Converted CSV output"
                    rows={13}
                    className="w-full rounded-xl border border-slate-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-[#0F172A] focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                  />
                )
              ) : (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-[#64748B] dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                  Enter valid JSON to preview flattened CSV columns and rows.
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!parsedResult.data}
                onClick={handleDownload}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download {delimiter === '\t' ? 'TSV' : 'CSV'}
              </button>
              <button
                type="button"
                disabled={!parsedResult.data}
                onClick={handleCopy}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy CSV
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
