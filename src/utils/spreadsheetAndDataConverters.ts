import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const MAX_SPREADSHEET_BYTES = 50 * 1024 * 1024;

export interface InspectedWorkbook {
  workbook: XLSX.WorkBook;
  sheetNames: string[];
  previews: Record<string, string[][]>;
  rowCounts: Record<string, number>;
}

export function validateExcelFile(file: File): string | null {
  const name = file.name.toLowerCase();
  const validExt = /\.(xlsx|xls|xlsm|ods)$/i.test(name);
  if (!validExt) {
    return 'Unsupported spreadsheet format. Please upload an .xlsx, .xls, .xlsm, or .ods file.';
  }
  if (file.size === 0) {
    return 'This spreadsheet file appears to be empty.';
  }
  if (file.size > MAX_SPREADSHEET_BYTES) {
    return 'File exceeds the 50 MB browser processing limit.';
  }
  return null;
}

export function validateCsvFile(file: File): string | null {
  const name = file.name.toLowerCase();
  const validExt = /\.(csv|tsv|txt)$/i.test(name);
  if (!validExt && file.type !== 'text/csv' && file.type !== 'text/plain') {
    return 'Unsupported format. Please upload a .csv, .tsv, or plain text file.';
  }
  if (file.size === 0) {
    return 'This CSV file appears to be empty.';
  }
  if (file.size > MAX_SPREADSHEET_BYTES) {
    return 'File exceeds the 50 MB browser processing limit.';
  }
  return null;
}

export async function inspectExcelWorkbook(file: File): Promise<InspectedWorkbook> {
  const validationErr = validateExcelFile(file);
  if (validationErr) throw new Error(validationErr);

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });

  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error('No worksheets were found inside this Excel file.');
  }

  const previews: Record<string, string[][]> = {};
  const rowCounts: Record<string, number> = {};

  for (const name of workbook.SheetNames) {
    const sheet = workbook.Sheets[name];
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: '',
      blankrows: false,
    });
    rowCounts[name] = rows.length;
    previews[name] = rows.slice(0, 12).map((row) =>
      row.map((cell) => (cell === null || cell === undefined ? '' : String(cell)))
    );
  }

  return {
    workbook,
    sheetNames: workbook.SheetNames,
    previews,
    rowCounts,
  };
}

export function excelSheetToCsv(
  workbook: XLSX.WorkBook,
  sheetName: string,
  delimiter: ',' | ';' | '\t' = ','
): {
  csvText: string;
  rowCount: number;
  colCount: number;
  blob: Blob;
  objectUrl: string;
} {
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    throw new Error(`Worksheet "${sheetName}" was not found in this workbook.`);
  }

  const csvText = XLSX.utils.sheet_to_csv(sheet, { FS: delimiter });
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' });
  const rowCount = matrix.length;
  const colCount = matrix.reduce((max, row) => Math.max(max, row.length), 0);

  const mimeType = delimiter === '\t' ? 'text/tab-separated-values;charset=utf-8' : 'text/csv;charset=utf-8';
  const blob = new Blob([csvText], { type: mimeType });

  return {
    csvText,
    rowCount,
    colCount,
    blob,
    objectUrl: URL.createObjectURL(blob),
  };
}

export function excelToPdf(
  workbook: XLSX.WorkBook,
  sheetTarget: string | '__ALL__',
  orientation: 'portrait' | 'landscape' = 'landscape'
): {
  blob: Blob;
  objectUrl: string;
  pageCount: number;
  sheetCount: number;
} {
  const targetNames =
    sheetTarget === '__ALL__' ? workbook.SheetNames : [sheetTarget].filter((n) => workbook.Sheets[n]);

  if (targetNames.length === 0) {
    throw new Error('No valid worksheet selected for PDF export.');
  }

  const doc = new jsPDF({
    orientation,
    unit: 'pt',
    format: 'a4',
  });

  let renderedSheets = 0;

  targetNames.forEach((name) => {
    const sheet = workbook.Sheets[name];
    if (!sheet) return;
    const rawRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: '',
      blankrows: false,
    });
    if (rawRows.length === 0) return;

    if (renderedSheets > 0) {
      doc.addPage();
    }
    renderedSheets += 1;

    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(name, 36, 36);

    const maxCols = rawRows.reduce((m, r) => Math.max(m, r.length), 0);
    const normalized = rawRows.map((row) => {
      const cells = row.map((c) => (c === null || c === undefined ? '' : String(c)));
      while (cells.length < maxCols) cells.push('');
      return cells;
    });

    const head = normalized.length > 0 ? [normalized[0]] : [];
    const body = normalized.length > 1 ? normalized.slice(1) : [];

    autoTable(doc, {
      startY: 50,
      head,
      body,
      margin: { left: 36, right: 36, top: 44, bottom: 36 },
      styles: {
        fontSize: maxCols > 8 ? 7.5 : 9,
        cellPadding: 4,
        overflow: 'linebreak',
      },
      headStyles: {
        fillColor: [37, 99, 235],
        textColor: 255,
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
    });
  });

  if (renderedSheets === 0) {
    throw new Error('The selected worksheet(s) contain no tabular rows to export.');
  }

  const blob = doc.output('blob');
  return {
    blob,
    objectUrl: URL.createObjectURL(blob),
    pageCount: doc.getNumberOfPages(),
    sheetCount: renderedSheets,
  };
}

export function parseCsvMatrix(csvText: string, delimiter?: ',' | ';' | '\t'): string[][] {
  const trimmed = csvText.trim();
  if (!trimmed) return [];

  // Use SheetJS CSV parser when standard comma or auto-detection is requested, or custom RFC-4180 parser for explicit delimiter
  const sep = delimiter ?? (trimmed.includes('\t') && !trimmed.includes(',') ? '\t' : ',');

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    const next = trimmed[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentCell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentCell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === sep) {
      currentRow.push(currentCell);
      currentCell = '';
    } else if (ch === '\r' && next === '\n') {
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += ch;
    }
  }

  currentRow.push(currentCell);
  rows.push(currentRow);

  const maxCols = rows.reduce((max, r) => Math.max(max, r.length), 0);
  return rows.map((r) => {
    const padded = [...r];
    while (padded.length < maxCols) padded.push('');
    return padded;
  });
}

export function csvToExcelWorkbook(
  csvText: string,
  sheetName = 'Sheet1',
  delimiter?: ',' | ';' | '\t'
): {
  blob: Blob;
  objectUrl: string;
  rowCount: number;
  colCount: number;
  previewRows: string[][];
} {
  const matrix = parseCsvMatrix(csvText, delimiter);
  if (matrix.length === 0) {
    throw new Error('Please upload a CSV file or paste CSV data first.');
  }

  const safeSheetName = (sheetName.trim() || 'Sheet1').replace(/[\\/?*[\]:]/g, '_').slice(0, 31);
  const worksheet = XLSX.utils.aoa_to_sheet(matrix);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, safeSheetName);

  const outArray = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  const blob = new Blob([new Uint8Array(outArray)], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  return {
    blob,
    objectUrl: URL.createObjectURL(blob),
    rowCount: matrix.length,
    colCount: matrix[0]?.length ?? 0,
    previewRows: matrix.slice(0, 12),
  };
}

export function csvToPdf(
  csvText: string,
  orientation: 'portrait' | 'landscape' = 'landscape',
  delimiter?: ',' | ';' | '\t'
): {
  blob: Blob;
  objectUrl: string;
  pageCount: number;
  rowCount: number;
  colCount: number;
  previewRows: string[][];
} {
  const matrix = parseCsvMatrix(csvText, delimiter);
  if (matrix.length === 0) {
    throw new Error('Please upload a CSV file or paste CSV data first.');
  }

  const doc = new jsPDF({
    orientation,
    unit: 'pt',
    format: 'a4',
  });

  const colCount = matrix[0]?.length ?? 0;
  const head = [matrix[0]];
  const body = matrix.length > 1 ? matrix.slice(1) : [];

  autoTable(doc, {
    startY: 36,
    head,
    body,
    margin: { left: 32, right: 32, top: 36, bottom: 36 },
    styles: {
      fontSize: colCount > 8 ? 7.5 : 9,
      cellPadding: 4,
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  const blob = doc.output('blob');
  return {
    blob,
    objectUrl: URL.createObjectURL(blob),
    pageCount: doc.getNumberOfPages(),
    rowCount: matrix.length,
    colCount,
    previewRows: matrix.slice(0, 12),
  };
}

function flattenObject(
  value: unknown,
  prefix = '',
  out: Record<string, string> = {}
): Record<string, string> {
  if (value === null || value === undefined) {
    if (prefix) out[prefix] = '';
    return out;
  }
  if (typeof value !== 'object') {
    out[prefix || 'value'] = String(value);
    return out;
  }
  if (Array.isArray(value)) {
    out[prefix || 'value'] = JSON.stringify(value);
    return out;
  }
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0 && prefix) {
    out[prefix] = '';
    return out;
  }
  for (const [k, v] of entries) {
    const nextKey = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      flattenObject(v, nextKey, out);
    } else if (Array.isArray(v)) {
      out[nextKey] = JSON.stringify(v);
    } else {
      out[nextKey] = v === null || v === undefined ? '' : String(v);
    }
  }
  return out;
}

function escapeCsvCell(value: string, delimiter: string): string {
  if (
    value.includes(delimiter) ||
    value.includes('"') ||
    value.includes('\n') ||
    value.includes('\r')
  ) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function jsonToCsv(
  jsonText: string,
  delimiter: ',' | ';' | '\t' = ','
): {
  csvText: string;
  rowCount: number;
  colCount: number;
  headers: string[];
  previewRows: string[][];
} {
  if (!jsonText.trim()) {
    throw new Error('Paste JSON data or upload a .json file first.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch (err) {
    throw new Error(
      `Invalid JSON syntax: ${err instanceof Error ? err.message : 'Unable to parse JSON.'}`
    );
  }

  let records: unknown[];
  if (Array.isArray(parsed)) {
    records = parsed;
  } else if (parsed !== null && typeof parsed === 'object') {
    // Check if single wrapper object contains a primary array property
    const obj = parsed as Record<string, unknown>;
    const arrayProp = Object.values(obj).find((v) => Array.isArray(v));
    if (Object.keys(obj).length === 1 && Array.isArray(arrayProp)) {
      records = arrayProp;
    } else {
      records = [parsed];
    }
  } else {
    records = [{ value: parsed }];
  }

  if (records.length === 0) {
    throw new Error('The JSON array is empty. Add at least one object or value to convert.');
  }

  const flattened = records.map((rec) => flattenObject(rec));
  const headers: string[] = [];
  const headerSet = new Set<string>();

  for (const row of flattened) {
    for (const key of Object.keys(row)) {
      if (!headerSet.has(key)) {
        headerSet.add(key);
        headers.push(key);
      }
    }
  }

  const dataRows = flattened.map((row) => headers.map((h) => row[h] ?? ''));
  const lines = [
    headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter),
    ...dataRows.map((row) => row.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter)),
  ];

  return {
    csvText: lines.join('\n'),
    rowCount: dataRows.length,
    colCount: headers.length,
    headers,
    previewRows: [headers, ...dataRows.slice(0, 10)],
  };
}

function sanitizeXmlTag(raw: string, fallback = 'item'): string {
  const cleaned = raw.replace(/[^A-Za-z0-9_.-]/g, '_');
  if (!cleaned) return fallback;
  if (!/^[A-Za-z_]/.test(cleaned)) {
    return `_${cleaned}`;
  }
  return cleaned;
}

function escapeXmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function jsonToXml(
  jsonText: string,
  options?: { rootTag?: string; itemTag?: string; indent?: number }
): {
  xmlText: string;
  elementCount: number;
} {
  if (!jsonText.trim()) {
    throw new Error('Paste JSON data or upload a .json file first.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch (err) {
    throw new Error(
      `Invalid JSON syntax: ${err instanceof Error ? err.message : 'Unable to parse JSON.'}`
    );
  }

  const rootTag = sanitizeXmlTag(options?.rootTag?.trim() || 'root', 'root');
  const itemTag = sanitizeXmlTag(options?.itemTag?.trim() || 'item', 'item');
  const indentSize = options?.indent ?? 2;
  let elementCount = 0;

  const serializeNode = (key: string, value: unknown, depth: number): string => {
    const tag = sanitizeXmlTag(key, itemTag);
    const pad = ' '.repeat(depth * indentSize);
    elementCount += 1;

    if (value === null || value === undefined) {
      return `${pad}<${tag} />`;
    }

    if (Array.isArray(value)) {
      if (value.length === 0) return `${pad}<${tag} />`;
      const children = value.map((entry) => serializeNode(itemTag, entry, depth + 1)).join('\n');
      return `${pad}<${tag}>\n${children}\n${pad}</${tag}>`;
    }

    if (typeof value === 'object') {
      const entries = Object.entries(value as Record<string, unknown>);
      if (entries.length === 0) return `${pad}<${tag} />`;
      const children = entries.map(([k, v]) => serializeNode(k, v, depth + 1)).join('\n');
      return `${pad}<${tag}>\n${children}\n${pad}</${tag}>`;
    }

    return `${pad}<${tag}>${escapeXmlText(String(value))}</${tag}>`;
  };

  let body: string;
  if (Array.isArray(parsed)) {
    elementCount += 1;
    if (parsed.length === 0) {
      body = `<${rootTag} />`;
    } else {
      const children = parsed.map((entry) => serializeNode(itemTag, entry, 1)).join('\n');
      body = `<${rootTag}>\n${children}\n</${rootTag}>`;
    }
  } else if (parsed !== null && typeof parsed === 'object') {
    body = serializeNode(rootTag, parsed, 0);
  } else {
    elementCount += 1;
    body = `<${rootTag}>${escapeXmlText(String(parsed))}</${rootTag}>`;
  }

  return {
    xmlText: `<?xml version="1.0" encoding="UTF-8"?>\n${body}`,
    elementCount,
  };
}
