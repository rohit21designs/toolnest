export interface TextAnalysis {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingTimeLabel: string;
  speakingTimeLabel: string;
}

export type CaseMode = 'uppercase' | 'lowercase' | 'title' | 'sentence';

const MINOR_WORDS = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'but',
  'by',
  'for',
  'if',
  'in',
  'nor',
  'of',
  'on',
  'or',
  'per',
  'so',
  'the',
  'to',
  'up',
  'via',
  'yet',
]);

function formatDuration(words: number, wpm: number): string {
  if (words === 0) return '0 sec';
  const totalSeconds = Math.max(1, Math.round((words / wpm) * 60));
  if (totalSeconds < 60) {
    return `${totalSeconds} sec`;
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (seconds === 0) {
    return `${minutes} min`;
  }
  return `${minutes} min ${seconds} sec`;
}

export function analyzeText(text: string): TextAnalysis {
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, '').length;
  const trimmed = text.trim();

  if (!trimmed) {
    return {
      words: 0,
      characters: 0,
      charactersNoSpaces: 0,
      sentences: 0,
      paragraphs: 0,
      readingTimeLabel: '0 sec',
      speakingTimeLabel: '0 sec',
    };
  }

  const wordTokens = trimmed.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token));
  const words = wordTokens.length;

  // Split on sentence-ending punctuation not embedded inside numbers (e.g. 3.14)
  const sentenceSegments = trimmed
    .split(/(?<!\d)[.!?]+(?!\d)(?:\s+|$)/)
    .filter((segment) => /[\p{L}\p{N}]/u.test(segment));
  const sentences = sentenceSegments.length;

  const paragraphs = trimmed
    .split(/\r?\n+/)
    .filter((line) => line.trim().length > 0).length;

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingTimeLabel: formatDuration(words, 200),
    speakingTimeLabel: formatDuration(words, 130),
  };
}

function toTitleCaseLine(line: string): string {
  const tokens = line.split(/(\s+)/);
  const wordIndices: number[] = [];

  tokens.forEach((tok, idx) => {
    if (tok.trim().length > 0) {
      wordIndices.push(idx);
    }
  });

  if (wordIndices.length === 0) return line;

  const firstWordIdx = wordIndices[0];
  const lastWordIdx = wordIndices[wordIndices.length - 1];

  return tokens
    .map((tok, idx) => {
      if (!tok.trim()) return tok;

      const isFirstOrLast = idx === firstWordIdx || idx === lastWordIdx;
      const lower = tok.toLowerCase();

      // Extract leading/trailing punctuation while keeping hyphenated parts capitalized properly
      const match = lower.match(/^([^a-z0-9]*)([a-z0-9'-]+)([^a-z0-9]*)$/i);
      if (!match) return tok;

      const [, prefix, core, suffix] = match;
      if (!isFirstOrLast && MINOR_WORDS.has(core)) {
        return `${prefix}${core}${suffix}`;
      }

      const capitalizedCore = core
        .split('-')
        .map((part) => (part.length > 0 ? part.charAt(0).toUpperCase() + part.slice(1) : part))
        .join('-');

      return `${prefix}${capitalizedCore}${suffix}`;
    })
    .join('');
}

function toSentenceCase(text: string): string {
  const lower = text.toLowerCase();
  // Capitalize first letter at start of string, after newline, or after . ! ? + whitespace
  return lower.replace(/(^\s*|[.!?]\s+|\n\s*)([a-z])/g, (_, prefix: string, char: string) => {
    return `${prefix}${char.toUpperCase()}`;
  });
}

export function convertCase(text: string, mode: CaseMode): string {
  if (!text) return '';
  switch (mode) {
    case 'uppercase':
      return text.toUpperCase();
    case 'lowercase':
      return text.toLowerCase();
    case 'title':
      return text
        .split('\n')
        .map((line) => toTitleCaseLine(line))
        .join('\n');
    case 'sentence':
      return toSentenceCase(text);
    default:
      return text;
  }
}
