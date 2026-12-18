export interface DuplicateRemovalOptions {
  caseSensitive: boolean;
  trimWhitespace: boolean;
  removeEmptyLines: boolean;
  sortMode: 'none' | 'asc' | 'desc';
}

export interface DuplicateRemovalResult {
  output: string;
  originalLineCount: number;
  uniqueLineCount: number;
  duplicatesRemoved: number;
  emptyLinesRemoved: number;
}

export function removeDuplicateLines(
  text: string,
  options: DuplicateRemovalOptions
): DuplicateRemovalResult {
  if (!text) {
    return {
      output: '',
      originalLineCount: 0,
      uniqueLineCount: 0,
      duplicatesRemoved: 0,
      emptyLinesRemoved: 0,
    };
  }

  const rawLines = text.split(/\r?\n/);
  const seen = new Set<string>();
  const kept: string[] = [];
  let duplicatesRemoved = 0;
  let emptyLinesRemoved = 0;

  for (const rawLine of rawLines) {
    const processed = options.trimWhitespace ? rawLine.trim() : rawLine;
    if (options.removeEmptyLines && processed.trim() === '') {
      emptyLinesRemoved++;
      continue;
    }

    const key = options.caseSensitive ? processed : processed.toLowerCase();
    if (seen.has(key)) {
      duplicatesRemoved++;
      continue;
    }

    seen.add(key);
    kept.push(processed);
  }

  if (options.sortMode === 'asc') {
    kept.sort((a, b) => a.localeCompare(b));
  } else if (options.sortMode === 'desc') {
    kept.sort((a, b) => b.localeCompare(a));
  }

  return {
    output: kept.join('\n'),
    originalLineCount: rawLines.length,
    uniqueLineCount: kept.length,
    duplicatesRemoved,
    emptyLinesRemoved,
  };
}

export interface JsonValidationResult {
  isEmpty: boolean;
  isValid: boolean;
  formatted: string;
  minified: string;
  errorMessage?: string;
  errorLine?: number;
  errorColumn?: number;
  stats?: {
    rootType: string;
    topLevelCount: number;
    byteSize: number;
  };
}

function sortJsonValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortJsonValue);
  }
  if (value !== null && typeof value === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = sortJsonValue((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

function getLineAndColumnFromPosition(text: string, pos: number): { line: number; column: number } {
  const safePos = Math.max(0, Math.min(text.length, pos));
  const slice = text.slice(0, safePos);
  const lines = slice.split('\n');
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1,
  };
}

export function formatAndValidateJson(
  input: string,
  indent: '2' | '4' | 'tab' = '2',
  sortKeys = false
): JsonValidationResult {
  if (!input.trim()) {
    return {
      isEmpty: true,
      isValid: false,
      formatted: '',
      minified: '',
    };
  }

  try {
    const parsed: unknown = JSON.parse(input);
    const normalized = sortKeys ? sortJsonValue(parsed) : parsed;
    const indentValue = indent === 'tab' ? '\t' : Number(indent);
    const formatted = JSON.stringify(normalized, null, indentValue);
    const minified = JSON.stringify(normalized);

    let rootType: string = typeof parsed;
    let topLevelCount = 1;
    if (Array.isArray(parsed)) {
      rootType = 'Array';
      topLevelCount = parsed.length;
    } else if (parsed === null) {
      rootType = 'Null';
    } else if (typeof parsed === 'object') {
      rootType = 'Object';
      topLevelCount = Object.keys(parsed as Record<string, unknown>).length;
    } else {
      rootType = rootType.charAt(0).toUpperCase() + rootType.slice(1);
    }

    return {
      isEmpty: false,
      isValid: true,
      formatted,
      minified,
      stats: {
        rootType,
        topLevelCount,
        byteSize: new Blob([minified]).size,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON syntax.';
    let errorLine: number | undefined;
    let errorColumn: number | undefined;

    const lineColMatch = /line\s+(\d+)\s+column\s+(\d+)/i.exec(message);
    const posMatch = /position\s+(\d+)/i.exec(message);
    if (lineColMatch) {
      errorLine = Number(lineColMatch[1]);
      errorColumn = Number(lineColMatch[2]);
    } else if (posMatch) {
      const lc = getLineAndColumnFromPosition(input, Number(posMatch[1]));
      errorLine = lc.line;
      errorColumn = lc.column;
    }

    return {
      isEmpty: false,
      isValid: false,
      formatted: '',
      minified: '',
      errorMessage: message,
      errorLine,
      errorColumn,
    };
  }
}

export type DiffLineType = 'unchanged' | 'added' | 'removed';

export interface DiffLine {
  type: DiffLineType;
  text: string;
  oldLineNumber: number | null;
  newLineNumber: number | null;
}

export interface TextDiffResult {
  lines: DiffLine[];
  addedCount: number;
  removedCount: number;
  unchangedCount: number;
}

export function compareTextLines(
  originalText: string,
  modifiedText: string,
  options: { ignoreCase: boolean; ignoreWhitespace: boolean }
): TextDiffResult {
  const aLines = originalText === '' ? [] : originalText.split(/\r?\n/);
  const bLines = modifiedText === '' ? [] : modifiedText.split(/\r?\n/);

  const normalize = (line: string) => {
    let val = options.ignoreWhitespace ? line.trim() : line;
    if (options.ignoreCase) val = val.toLowerCase();
    return val;
  };

  const aNorm = aLines.map(normalize);
  const bNorm = bLines.map(normalize);

  // Trim identical prefix & suffix to keep DP table small and fast
  let prefixLen = 0;
  while (
    prefixLen < aNorm.length &&
    prefixLen < bNorm.length &&
    aNorm[prefixLen] === bNorm[prefixLen]
  ) {
    prefixLen++;
  }

  let suffixLen = 0;
  while (
    suffixLen < aNorm.length - prefixLen &&
    suffixLen < bNorm.length - prefixLen &&
    aNorm[aNorm.length - 1 - suffixLen] === bNorm[bNorm.length - 1 - suffixLen]
  ) {
    suffixLen++;
  }

  const result: DiffLine[] = [];
  let oldNum = 1;
  let newNum = 1;

  for (let i = 0; i < prefixLen; i++) {
    result.push({
      type: 'unchanged',
      text: bLines[i],
      oldLineNumber: oldNum++,
      newLineNumber: newNum++,
    });
  }

  const aMid = aLines.slice(prefixLen, aLines.length - suffixLen);
  const bMid = bLines.slice(prefixLen, bLines.length - suffixLen);
  const aMidNorm = aNorm.slice(prefixLen, aNorm.length - suffixLen);
  const bMidNorm = bNorm.slice(prefixLen, bNorm.length - suffixLen);

  const m = aMidNorm.length;
  const n = bMidNorm.length;

  // Guard against extreme quadratic memory for massive multi-thousand-line files
  if (m * n <= 1_500_000) {
    const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        if (aMidNorm[i] === bMidNorm[j]) {
          dp[i][j] = 1 + dp[i + 1][j + 1];
        } else {
          dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
      }
    }

    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      if (aMidNorm[i] === bMidNorm[j]) {
        result.push({
          type: 'unchanged',
          text: bMid[j],
          oldLineNumber: oldNum++,
          newLineNumber: newNum++,
        });
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        result.push({
          type: 'removed',
          text: aMid[i],
          oldLineNumber: oldNum++,
          newLineNumber: null,
        });
        i++;
      } else {
        result.push({
          type: 'added',
          text: bMid[j],
          oldLineNumber: null,
          newLineNumber: newNum++,
        });
        j++;
      }
    }
    while (i < m) {
      result.push({
        type: 'removed',
        text: aMid[i++],
        oldLineNumber: oldNum++,
        newLineNumber: null,
      });
    }
    while (j < n) {
      result.push({
        type: 'added',
        text: bMid[j++],
        oldLineNumber: null,
        newLineNumber: newNum++,
      });
    }
  } else {
    for (const line of aMid) {
      result.push({ type: 'removed', text: line, oldLineNumber: oldNum++, newLineNumber: null });
    }
    for (const line of bMid) {
      result.push({ type: 'added', text: line, oldLineNumber: null, newLineNumber: newNum++ });
    }
  }

  for (let s = 0; s < suffixLen; s++) {
    const idx = bLines.length - suffixLen + s;
    result.push({
      type: 'unchanged',
      text: bLines[idx],
      oldLineNumber: oldNum++,
      newLineNumber: newNum++,
    });
  }

  let addedCount = 0;
  let removedCount = 0;
  let unchangedCount = 0;
  for (const l of result) {
    if (l.type === 'added') addedCount++;
    else if (l.type === 'removed') removedCount++;
    else unchangedCount++;
  }

  return {
    lines: result,
    addedCount,
    removedCount,
    unchangedCount,
  };
}
