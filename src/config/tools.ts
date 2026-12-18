export type CategoryId =
  | 'file-converters'
  | 'pdf-tools'
  | 'image-tools'
  | 'text-tools'
  | 'calculators'
  | 'developer-tools';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  path: string;
  description: string;
  iconName: 'arrow-left-right' | 'file-text' | 'image' | 'type' | 'calculator' | 'code';
}

export type ToolIconName =
  | 'file-text'
  | 'case-sensitive'
  | 'minimize-2'
  | 'maximize-2'
  | 'percent'
  | 'calendar'
  | 'combine'
  | 'scissors'
  | 'file-image'
  | 'file-down'
  | 'arrow-left-right'
  | 'list-filter'
  | 'braces'
  | 'git-compare'
  | 'receipt'
  | 'landmark'
  | 'file-spreadsheet'
  | 'presentation'
  | 'file-code'
  | 'table'
  | 'file-type'
  | 'image';

export interface ToolMeta {
  id: string;
  name: string;
  path: string;
  categoryId: CategoryId;
  categoryName: string;
  alsoInCategories?: CategoryId[];
  shortDescription: string;
  introDescription: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  iconName: ToolIconName;
  isPopular?: boolean;
  isRecent: boolean;
  addedLabel: string;
  processingNote: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'file-converters',
    name: 'File Converters',
    path: '/category/file-converters',
    description:
      'Browser-side document converters and format utilities for Word, PDF, Excel, CSV, PowerPoint, images, HTML, Markdown, and JSON.',
    iconName: 'arrow-left-right',
  },
  {
    id: 'pdf-tools',
    name: 'PDF Tools',
    path: '/category/pdf-tools',
    description:
      'Free PDF tools to merge, split, compress, and convert images or documents to PDF right inside your browser.',
    iconName: 'file-text',
  },
  {
    id: 'image-tools',
    name: 'Image Tools',
    path: '/category/image-tools',
    description:
      'Online image compressor, resizer, and image converter tools for JPG, PNG, WebP, and GIF with local browser processing.',
    iconName: 'image',
  },
  {
    id: 'text-tools',
    name: 'Text Tools',
    path: '/category/text-tools',
    description:
      'Online word counter, case converter, duplicate line remover, and side-by-side text comparison utilities.',
    iconName: 'type',
  },
  {
    id: 'calculators',
    name: 'Calculators',
    path: '/category/calculators',
    description:
      'Fast online calculators for percentages, exact age, GST tax invoices, and monthly loan EMI amortization schedules.',
    iconName: 'calculator',
  },
  {
    id: 'developer-tools',
    name: 'Developer Tools',
    path: '/category/developer-tools',
    description:
      'Online JSON formatter, validator, minifier, and structured markup converters built for fast client-side workflows.',
    iconName: 'code',
  },
];

export const TOOLS: ToolMeta[] = [
  // EXISTING 6 TOOLS
  {
    id: 'word-counter',
    name: 'Word Counter',
    path: '/tools/word-counter',
    categoryId: 'text-tools',
    categoryName: 'Text Tools',
    shortDescription:
      'Count words, characters, sentences, paragraphs, and estimated reading time live as you type.',
    introDescription:
      'Paste or write any text to instantly measure word count, total characters, characters without spaces, sentences, paragraphs, and reading time—all calculated privately in your browser.',
    seoTitle: 'Word Counter – Free Online Word & Character Count | ToolNest',
    seoDescription:
      'Count words, characters with and without spaces, sentences, paragraphs, and reading time instantly with ToolNest Word Counter. 100% free and private.',
    keywords: ['word counter', 'character count', 'sentence counter', 'reading time', 'text analysis'],
    iconName: 'file-text',
    isPopular: true,
    isRecent: false,
    addedLabel: 'Core Text Utility',
    processingNote: 'Instant browser calculation',
  },
  {
    id: 'case-converter',
    name: 'Case Converter',
    path: '/tools/case-converter',
    categoryId: 'text-tools',
    categoryName: 'Text Tools',
    shortDescription:
      'Transform text between Uppercase, Lowercase, Title Case, and Sentence case in one click.',
    introDescription:
      'Quickly clean up headlines, essays, and notes by converting text to Uppercase, Lowercase, smart Title Case, or Sentence case with instant copy and export.',
    seoTitle: 'Case Converter – Uppercase, Lowercase, Title & Sentence Case | ToolNest',
    seoDescription:
      'Convert any text to uppercase, lowercase, title case, or sentence case online for free. Fast, accurate formatting with one-click copy on ToolNest.',
    keywords: ['case converter', 'title case', 'sentence case', 'uppercase', 'lowercase'],
    iconName: 'case-sensitive',
    isPopular: false,
    isRecent: false,
    addedLabel: 'Core Text Utility',
    processingNote: 'Instant browser calculation',
  },
  {
    id: 'image-compressor',
    name: 'Image Compressor',
    path: '/tools/image-compressor',
    categoryId: 'image-tools',
    categoryName: 'Image Tools',
    shortDescription:
      'Reduce JPG, PNG, and WebP file sizes locally with adjustable quality and instant size comparison.',
    introDescription:
      'Shrink image file sizes for faster websites and easier sharing without uploading anything. Adjust compression quality, compare before-and-after sizes, and download immediately.',
    seoTitle: 'Image Compressor – Compress JPG, PNG & WebP Locally | ToolNest',
    seoDescription:
      'Compress JPG, JPEG, PNG, and WebP images right inside your browser. Preview quality, see percentage saved, and download securely with ToolNest.',
    keywords: ['image compressor', 'compress jpg', 'compress png', 'webp optimizer', 'reduce image size'],
    iconName: 'minimize-2',
    isPopular: true,
    isRecent: false,
    addedLabel: 'Browser-Side Canvas',
    processingNote: '100% local in browser',
  },
  {
    id: 'image-resizer',
    name: 'Image Resizer',
    path: '/tools/image-resizer',
    categoryId: 'image-tools',
    categoryName: 'Image Tools',
    shortDescription:
      'Resize images to exact pixel width and height with optional aspect ratio lock and instant preview.',
    introDescription:
      'Change image dimensions to exact pixel measurements or quick presets while keeping proportions intact. Everything runs locally in your browser with zero server uploads.',
    seoTitle: 'Image Resizer – Resize Images Online Without Uploads | ToolNest',
    seoDescription:
      'Resize JPG, PNG, and WebP images to custom width and height online. Lock aspect ratio, preview output, and download locally with ToolNest.',
    keywords: ['image resizer', 'resize image', 'aspect ratio', 'pixel dimensions', 'photo resizer'],
    iconName: 'maximize-2',
    isPopular: false,
    isRecent: false,
    addedLabel: 'Browser-Side Canvas',
    processingNote: '100% local in browser',
  },
  {
    id: 'percentage-calculator',
    name: 'Percentage Calculator',
    path: '/tools/percentage-calculator',
    categoryId: 'calculators',
    categoryName: 'Calculators',
    shortDescription:
      'Solve percentage of a number, increase, decrease, and percentage difference with step-by-step math.',
    introDescription:
      'Run everyday percentage calculations accurately with transparent formulas and clear step-by-step breakdowns for discounts, markups, growth rates, and comparisons.',
    seoTitle: 'Percentage Calculator – With Step-by-Step Math | ToolNest',
    seoDescription:
      'Calculate percentage of a number, percentage increase, decrease, and percentage difference with clear step-by-step calculations on ToolNest.',
    keywords: ['percentage calculator', 'percent increase', 'percent decrease', 'percentage difference'],
    iconName: 'percent',
    isPopular: true,
    isRecent: false,
    addedLabel: 'Step-by-Step Math',
    processingNote: 'Instant browser calculation',
  },
  {
    id: 'age-calculator',
    name: 'Age Calculator',
    path: '/tools/age-calculator',
    categoryId: 'calculators',
    categoryName: 'Calculators',
    shortDescription:
      'Calculate exact age in years, months, and days plus countdown to your next birthday.',
    introDescription:
      'Find your exact age down to years, months, and days, total days lived, and days remaining until your next birthday—accurately handling calendar month lengths and leap years.',
    seoTitle: 'Age Calculator – Exact Years, Months, Days & Birthday Countdown | ToolNest',
    seoDescription:
      'Calculate exact age in years, months, and days from your date of birth, including leap year handling and days until your next birthday.',
    keywords: ['age calculator', 'date of birth calculator', 'birthday countdown', 'leap year age'],
    iconName: 'calendar',
    isPopular: false,
    isRecent: false,
    addedLabel: 'Leap-Year Accurate',
    processingNote: 'Instant browser calculation',
  },

  // PDF TOOLS
  {
    id: 'merge-pdf',
    name: 'Merge PDF',
    path: '/tools/merge-pdf',
    categoryId: 'pdf-tools',
    categoryName: 'PDF Tools',
    shortDescription:
      'Combine multiple PDF documents in custom order into one downloadable file right in your browser.',
    introDescription:
      'Upload multiple PDF files, reorder them cleanly, inspect page counts, and merge them into a single PDF document without sending private files to any server.',
    seoTitle: 'Merge PDF – Combine Multiple PDFs Online Free | ToolNest',
    seoDescription:
      'Merge multiple PDF files into one document securely in your browser. Reorder PDFs, verify page counts, and download instantly for free on ToolNest.',
    keywords: ['merge pdf', 'combine pdf', 'join pdf files', 'pdf merger online'],
    iconName: 'combine',
    isPopular: true,
    isRecent: false,
    addedLabel: 'PDF Utility',
    processingNote: '100% local in browser',
  },
  {
    id: 'split-pdf',
    name: 'Split PDF',
    path: '/tools/split-pdf',
    categoryId: 'pdf-tools',
    categoryName: 'PDF Tools',
    shortDescription:
      'Extract specific page ranges or split a PDF into individual single-page documents privately.',
    introDescription:
      'Select exact page ranges (such as 1-3, 5) or preview pages visually to extract a custom PDF or download individual pages directly inside your browser.',
    seoTitle: 'Split PDF – Extract PDF Pages Online Without Uploads | ToolNest',
    seoDescription:
      'Split PDF files by page range or extract individual pages locally in your browser. Fast, private, and free PDF splitter on ToolNest.',
    keywords: ['split pdf', 'extract pdf pages', 'pdf page splitter', 'cut pdf'],
    iconName: 'scissors',
    isPopular: false,
    isRecent: false,
    addedLabel: 'PDF Utility',
    processingNote: '100% local in browser',
  },
  {
    id: 'images-to-pdf',
    name: 'Images to PDF',
    path: '/tools/images-to-pdf',
    categoryId: 'pdf-tools',
    categoryName: 'PDF Tools',
    shortDescription:
      'Convert JPG, PNG, and WebP images into a multi-page PDF with page size, orientation, and margin controls.',
    introDescription:
      'Turn photos, scans, and screenshots into a single PDF document. Reorder images, pick A4, Letter, or Fit-to-Image sizing, and download immediately.',
    seoTitle: 'Images to PDF – Convert JPG & PNG to PDF Free | ToolNest',
    seoDescription:
      'Convert JPG, JPEG, PNG, and WebP images to a multi-page PDF locally in your browser with custom page sizes and margins on ToolNest.',
    keywords: ['images to pdf', 'jpg to pdf', 'png to pdf', 'convert photo to pdf'],
    iconName: 'file-image',
    isPopular: false,
    isRecent: false,
    addedLabel: 'PDF Utility',
    processingNote: '100% local in browser',
  },
  {
    id: 'pdf-compressor',
    name: 'PDF Compressor',
    path: '/tools/pdf-compressor',
    categoryId: 'pdf-tools',
    categoryName: 'PDF Tools',
    shortDescription:
      'Optimize PDF structure losslessly or re-compress scanned PDF pages with honest file size reporting.',
    introDescription:
      'Reduce PDF file size locally inside your browser using lossless object-stream optimization or adjustable page image re-compression for heavy scanned documents.',
    seoTitle: 'PDF Compressor – Reduce PDF File Size Locally | ToolNest',
    seoDescription:
      'Compress PDF documents securely in your browser with lossless structure optimization or image re-compression modes on ToolNest.',
    keywords: ['pdf compressor', 'compress pdf', 'reduce pdf size', 'optimize pdf'],
    iconName: 'file-down',
    isPopular: false,
    isRecent: false,
    addedLabel: 'PDF Utility',
    processingNote: '100% local in browser',
  },

  // EXISTING IMAGE CONVERSION TOOLS
  {
    id: 'jpg-to-png',
    name: 'JPG to PNG',
    path: '/tools/jpg-to-png',
    categoryId: 'image-tools',
    categoryName: 'Image Tools',
    shortDescription:
      'Convert JPG and JPEG photos to lossless PNG images while preserving exact pixel dimensions.',
    introDescription:
      'Convert JPG or JPEG files into crisp, lossless PNG format directly in your browser without resizing or uploading your images.',
    seoTitle: 'JPG to PNG Converter – Free Online & Private | ToolNest',
    seoDescription:
      'Convert JPG and JPEG images to lossless PNG locally in your browser while preserving original dimensions on ToolNest.',
    keywords: ['jpg to png', 'jpeg to png', 'convert jpg to png', 'image converter'],
    iconName: 'arrow-left-right',
    isPopular: false,
    isRecent: false,
    addedLabel: 'Image Converter',
    processingNote: '100% local in browser',
  },
  {
    id: 'png-to-jpg',
    name: 'PNG to JPG',
    path: '/tools/png-to-jpg',
    categoryId: 'image-tools',
    categoryName: 'Image Tools',
    shortDescription:
      'Convert PNG images to JPG with custom background color fill for transparent areas and quality control.',
    introDescription:
      'Turn PNG files into compact JPG images inside your browser. Choose a background fill color for transparent areas, adjust JPEG quality, and download.',
    seoTitle: 'PNG to JPG Converter – With Transparency Background Fill | ToolNest',
    seoDescription:
      'Convert PNG images to JPG locally with custom background color fill for transparent areas and adjustable quality on ToolNest.',
    keywords: ['png to jpg', 'png to jpeg', 'transparent png to jpg', 'convert png'],
    iconName: 'arrow-left-right',
    isPopular: false,
    isRecent: false,
    addedLabel: 'Image Converter',
    processingNote: '100% local in browser',
  },
  {
    id: 'image-to-webp',
    name: 'Image to WebP',
    path: '/tools/image-to-webp',
    categoryId: 'image-tools',
    categoryName: 'Image Tools',
    alsoInCategories: ['file-converters'],
    shortDescription:
      'Convert JPG, PNG, GIF, and BMP images to modern WebP format with adjustable quality and size savings preview.',
    introDescription:
      'Create fast-loading WebP images for websites and apps directly in your browser while preserving original pixel dimensions and alpha transparency.',
    seoTitle: 'Image to WebP Converter – Convert JPG & PNG to WebP | ToolNest',
    seoDescription:
      'Convert JPG, JPEG, PNG, and GIF images to lightweight WebP format locally in your browser with quality control on ToolNest.',
    keywords: ['image to webp', 'jpg to webp', 'png to webp', 'webp converter'],
    iconName: 'arrow-left-right',
    isPopular: false,
    isRecent: false,
    addedLabel: 'Image Converter',
    processingNote: '100% local in browser',
  },

  // TEXT & DEVELOPER TOOLS
  {
    id: 'duplicate-line-remover',
    name: 'Duplicate Line Remover',
    path: '/tools/duplicate-line-remover',
    categoryId: 'text-tools',
    categoryName: 'Text Tools',
    shortDescription:
      'Remove repeated lines from lists and text with case-sensitive, case-insensitive, trim, and sort options.',
    introDescription:
      'Clean up mailing lists, logs, keywords, or datasets by removing duplicate lines instantly with optional case sensitivity, whitespace trimming, and sorting.',
    seoTitle: 'Duplicate Line Remover – Deduplicate Text Lists Free | ToolNest',
    seoDescription:
      'Remove duplicate lines from any text list with case-sensitive or case-insensitive matching, sorting, and instant copy on ToolNest.',
    keywords: ['duplicate line remover', 'remove duplicate lines', 'deduplicate list', 'unique lines'],
    iconName: 'list-filter',
    isPopular: false,
    isRecent: false,
    addedLabel: 'Text Cleanup',
    processingNote: 'Instant browser calculation',
  },
  {
    id: 'json-formatter',
    name: 'JSON Formatter and Validator',
    path: '/tools/json-formatter',
    categoryId: 'developer-tools',
    categoryName: 'Developer Tools',
    shortDescription:
      'Format, minify, sort keys, and validate JSON payloads with line-specific syntax error messages.',
    introDescription:
      'Prettify messy JSON, minify payloads for production, sort object keys alphabetically, and catch syntax errors with clear line and column feedback.',
    seoTitle: 'JSON Formatter and Validator – Format, Minify & Validate | ToolNest',
    seoDescription:
      'Format, minify, and validate JSON online with readable syntax error line numbers and instant copy on ToolNest.',
    keywords: ['json formatter', 'json validator', 'json beautifier', 'minify json'],
    iconName: 'braces',
    isPopular: true,
    isRecent: false,
    addedLabel: 'Developer Utility',
    processingNote: 'Instant browser calculation',
  },
  {
    id: 'text-comparison',
    name: 'Text Comparison Tool',
    path: '/tools/text-comparison',
    categoryId: 'text-tools',
    categoryName: 'Text Tools',
    shortDescription:
      'Compare two text blocks line by line and highlight added, removed, and unchanged lines clearly.',
    introDescription:
      'Paste an original text and a modified version to inspect exact line-by-line additions and removals with optional case and whitespace matching.',
    seoTitle: 'Text Comparison Tool – Online Diff Checker | ToolNest',
    seoDescription:
      'Compare two text inputs online and highlight added and removed lines immediately in your browser with ToolNest.',
    keywords: ['text comparison', 'diff checker', 'compare text', 'text diff online'],
    iconName: 'git-compare',
    isPopular: false,
    isRecent: false,
    addedLabel: 'Diff Checker',
    processingNote: 'Instant browser calculation',
  },

  // CALCULATORS
  {
    id: 'gst-calculator',
    name: 'GST Calculator',
    path: '/tools/gst-calculator',
    categoryId: 'calculators',
    categoryName: 'Calculators',
    shortDescription:
      'Calculate GST-inclusive and GST-exclusive amounts across 0%, 5%, 12%, 18%, and 28% slabs with CGST/SGST/IGST.',
    introDescription:
      'Compute Goods and Services Tax for intra-state (CGST + SGST) or inter-state (IGST) invoices in both GST-exclusive and GST-inclusive modes with clear calculation steps.',
    seoTitle: 'GST Calculator – Exclusive & Inclusive with CGST, SGST, IGST | ToolNest',
    seoDescription:
      'Calculate GST-inclusive and GST-exclusive amounts across 0%, 5%, 12%, 18%, and 28% rates with CGST, SGST, and IGST breakdowns on ToolNest.',
    keywords: ['gst calculator', 'cgst sgst calculator', 'igst calculator', 'gst inclusive exclusive'],
    iconName: 'receipt',
    isPopular: true,
    isRecent: false,
    addedLabel: 'Tax Calculator',
    processingNote: 'Instant browser calculation',
  },
  {
    id: 'emi-calculator',
    name: 'EMI Calculator',
    path: '/tools/emi-calculator',
    categoryId: 'calculators',
    categoryName: 'Calculators',
    shortDescription:
      'Calculate monthly loan EMI, total interest, total repayment, and view a complete monthly amortization table.',
    introDescription:
      'Plan home, auto, or personal loans by entering loan amount, annual interest rate, and tenure in months or years—with a full month-by-month amortization schedule.',
    seoTitle: 'EMI Calculator – Monthly Loan EMI & Amortization Schedule | ToolNest',
    seoDescription:
      'Calculate monthly loan EMI, total interest payable, total repayment, and inspect a detailed monthly amortization table on ToolNest.',
    keywords: ['emi calculator', 'loan emi calculator', 'amortization schedule', 'monthly installment'],
    iconName: 'landmark',
    isPopular: false,
    isRecent: false,
    addedLabel: 'Loan Calculator',
    processingNote: 'Instant browser calculation',
  },

  // FILE CONVERTERS EXPANSION (19 NET-NEW TOOLS + IMAGE TO WEBP)
  // 1. Image Converters
  {
    id: 'image-to-png',
    name: 'Image to PNG',
    path: '/tools/image-to-png',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['image-tools'],
    shortDescription:
      'Convert JPG, JPEG, WebP, GIF, and BMP images into lossless PNG format locally in your browser.',
    introDescription:
      'Turn any supported image file into lossless PNG with preserved pixel dimensions and alpha transparency—no uploads required.',
    seoTitle: 'Image to PNG Converter – Free Online & Private | ToolNest',
    seoDescription:
      'Convert JPG, WebP, GIF, and BMP images to lossless PNG locally in your browser while preserving original dimensions on ToolNest.',
    keywords: ['image to png', 'webp to png', 'gif to png', 'convert image to png'],
    iconName: 'image',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Image Converter',
    processingNote: '100% local in browser',
  },
  {
    id: 'image-to-jpg',
    name: 'Image to JPG',
    path: '/tools/image-to-jpg',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['image-tools'],
    shortDescription:
      'Convert PNG, WebP, GIF, and BMP images to JPG with custom transparency fill and quality slider.',
    introDescription:
      'Convert images into lightweight JPG files right in your browser. Choose a background color for transparent regions and dial in exact JPEG quality.',
    seoTitle: 'Image to JPG Converter – With Transparency Background Fill | ToolNest',
    seoDescription:
      'Convert PNG, WebP, GIF, and BMP images to JPG locally with custom background color fill and quality controls on ToolNest.',
    keywords: ['image to jpg', 'webp to jpg', 'convert image to jpeg', 'transparent to jpg'],
    iconName: 'image',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Image Converter',
    processingNote: '100% local in browser',
  },
  {
    id: 'image-to-gif',
    name: 'Image to GIF',
    path: '/tools/image-to-gif',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['image-tools'],
    shortDescription:
      'Encode JPG, PNG, and WebP images into genuine GIF89a files with configurable color quantization.',
    introDescription:
      'Convert photos, icons, and graphics into real binary GIF89a images locally inside your browser using palette quantization and custom transparency backdrop.',
    seoTitle: 'Image to GIF Converter – Real Browser GIF89a Encoding | ToolNest',
    seoDescription:
      'Convert JPG, PNG, and WebP images to real GIF89a format directly in your browser with palette size controls on ToolNest.',
    keywords: ['image to gif', 'png to gif', 'jpg to gif', 'webp to gif'],
    iconName: 'image',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Image Converter',
    processingNote: '100% local in browser',
  },

  // 2. Document Converters
  {
    id: 'word-to-pdf',
    name: 'Word to PDF',
    path: '/tools/word-to-pdf',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['pdf-tools'],
    shortDescription:
      'Convert Word (.docx) documents into clean, paginated A4 PDF files with heading and list formatting.',
    introDescription:
      'Extract text, headings, lists, and table rows from Microsoft Word (.docx) documents and generate a ready-to-share PDF file entirely inside your browser.',
    seoTitle: 'Word to PDF Converter – Convert DOCX to PDF Locally | ToolNest',
    seoDescription:
      'Convert Word (.docx) documents to PDF directly in your browser with instant preview and zero server uploads on ToolNest.',
    keywords: ['word to pdf', 'docx to pdf', 'convert word document to pdf', 'free word to pdf'],
    iconName: 'file-text',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Document Converter',
    processingNote: '100% local in browser',
  },
  {
    id: 'pdf-to-word',
    name: 'PDF to Word',
    path: '/tools/pdf-to-word',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['pdf-tools'],
    shortDescription:
      'Extract selectable text from PDF pages into an editable Microsoft Word (.docx) document.',
    introDescription:
      'Convert text-based PDF files into real .docx documents with preserved page breaks and visual line order—processed 100% locally in your browser.',
    seoTitle: 'PDF to Word Converter – Extract PDF Text to DOCX Free | ToolNest',
    seoDescription:
      'Convert selectable text PDFs into editable Word (.docx) documents privately in your browser on ToolNest.',
    keywords: ['pdf to word', 'pdf to docx', 'convert pdf to word', 'extract pdf to docx'],
    iconName: 'file-type',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Document Converter',
    processingNote: '100% local in browser',
  },
  {
    id: 'pdf-to-txt',
    name: 'PDF to TXT',
    path: '/tools/pdf-to-txt',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['pdf-tools', 'text-tools'],
    shortDescription:
      'Extract plain text from multi-page PDF files with optional page separators and one-click copy.',
    introDescription:
      'Pull clean plain text from PDF documents without uploading private files. Toggle page headers, preview line-by-line output, and copy or download as .txt.',
    seoTitle: 'PDF to TXT Converter – Extract Plain Text from PDF | ToolNest',
    seoDescription:
      'Extract plain text from PDF documents locally in your browser with optional page markers and instant .txt download on ToolNest.',
    keywords: ['pdf to txt', 'pdf to text', 'extract text from pdf', 'pdf text extractor'],
    iconName: 'file-text',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Document Converter',
    processingNote: '100% local in browser',
  },
  {
    id: 'word-to-txt',
    name: 'Word to TXT',
    path: '/tools/word-to-txt',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['text-tools'],
    shortDescription:
      'Extract clean plain text from Word (.docx) files with live word and character counts.',
    introDescription:
      'Strip styling and extract readable plain text from Microsoft Word (.docx) files in seconds, complete with word count, character count, and .txt export.',
    seoTitle: 'Word to TXT Converter – Extract Plain Text from DOCX | ToolNest',
    seoDescription:
      'Convert Word (.docx) documents to plain TXT files privately in your browser with instant copy and download on ToolNest.',
    keywords: ['word to txt', 'docx to txt', 'extract text from word', 'word to plain text'],
    iconName: 'file-text',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Document Converter',
    processingNote: '100% local in browser',
  },
  {
    id: 'doc-to-docx',
    name: 'DOC to DOCX',
    path: '/tools/doc-to-docx',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    shortDescription:
      'Convert HTML-backed or plain-text .doc files to .docx with honest binary OLE2 format detection.',
    introDescription:
      'Inspect .doc files locally in your browser: converts HTML-backed and text .doc exports into modern .docx, while transparently flagging legacy binary OLE2 .doc files.',
    seoTitle: 'DOC to DOCX Converter – Browser File Inspector & Converter | ToolNest',
    seoDescription:
      'Convert text or HTML-backed .doc files to .docx locally in your browser with clear binary OLE2 format detection on ToolNest.',
    keywords: ['doc to docx', 'convert doc to docx', 'word doc converter'],
    iconName: 'file-type',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Document Converter',
    processingNote: '100% local in browser',
  },
  {
    id: 'docx-to-html',
    name: 'DOCX to HTML',
    path: '/tools/docx-to-html',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['developer-tools'],
    shortDescription:
      'Convert Word (.docx) files into clean, sanitized semantic HTML with live rendered preview.',
    introDescription:
      'Transform Word (.docx) headings, paragraphs, bold/italic formatting, lists, and tables into clean HTML code or a standalone styled webpage.',
    seoTitle: 'DOCX to HTML Converter – Clean Semantic Word to HTML | ToolNest',
    seoDescription:
      'Convert Microsoft Word (.docx) documents into clean sanitized HTML markup with live preview and download on ToolNest.',
    keywords: ['docx to html', 'word to html', 'convert docx to html', 'clean html from word'],
    iconName: 'file-code',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Document Converter',
    processingNote: '100% local in browser',
  },

  // 3. Spreadsheet Converters
  {
    id: 'excel-to-pdf',
    name: 'Excel to PDF',
    path: '/tools/excel-to-pdf',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['pdf-tools'],
    shortDescription:
      'Convert Excel (.xlsx, .xls) worksheets into clean, paginated PDF tables in portrait or landscape mode.',
    introDescription:
      'Turn Excel workbooks into formatted PDF tables locally inside your browser. Export a single worksheet or every sheet with landscape or portrait orientation.',
    seoTitle: 'Excel to PDF Converter – Convert XLSX & XLS to PDF Free | ToolNest',
    seoDescription:
      'Convert Excel spreadsheets (.xlsx, .xls) into paginated PDF tables privately in your browser on ToolNest.',
    keywords: ['excel to pdf', 'xlsx to pdf', 'xls to pdf', 'spreadsheet to pdf'],
    iconName: 'file-spreadsheet',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Spreadsheet Converter',
    processingNote: '100% local in browser',
  },
  {
    id: 'excel-to-csv',
    name: 'Excel to CSV',
    path: '/tools/excel-to-csv',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    shortDescription:
      'Select any worksheet inside an Excel workbook and export clean CSV or TSV data with table preview.',
    introDescription:
      'Upload an .xlsx, .xls, or .ods workbook, pick the exact worksheet you want, choose comma, semicolon, or tab delimiters, and download a clean CSV file.',
    seoTitle: 'Excel to CSV Converter – With Worksheet Selector | ToolNest',
    seoDescription:
      'Convert Excel (.xlsx, .xls) spreadsheets to CSV locally with worksheet selection, table preview, and delimiter controls on ToolNest.',
    keywords: ['excel to csv', 'xlsx to csv', 'convert excel worksheet to csv', 'xls to csv'],
    iconName: 'file-spreadsheet',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Spreadsheet Converter',
    processingNote: '100% local in browser',
  },
  {
    id: 'csv-to-excel',
    name: 'CSV to Excel',
    path: '/tools/csv-to-excel',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    shortDescription:
      'Convert CSV files or pasted delimited text into real Excel (.xlsx) workbooks with custom sheet names.',
    introDescription:
      'Upload a .csv file or paste comma, semicolon, or tab-separated data to preview rows and export a real Microsoft Excel (.xlsx) workbook locally.',
    seoTitle: 'CSV to Excel Converter – Convert CSV to XLSX Online Free | ToolNest',
    seoDescription:
      'Convert CSV or TSV files into genuine Excel (.xlsx) workbooks directly in your browser with table preview on ToolNest.',
    keywords: ['csv to excel', 'csv to xlsx', 'convert csv to excel', 'tsv to xlsx'],
    iconName: 'table',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Spreadsheet Converter',
    processingNote: '100% local in browser',
  },
  {
    id: 'csv-to-pdf',
    name: 'CSV to PDF',
    path: '/tools/csv-to-pdf',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['pdf-tools'],
    shortDescription:
      'Format CSV spreadsheets into styled, multi-page PDF tables with portrait or landscape layout.',
    introDescription:
      'Upload a CSV file or paste CSV rows to generate a crisp, paginated PDF table ready for sharing and printing—processed completely in your browser.',
    seoTitle: 'CSV to PDF Converter – Turn CSV Tables into PDF Free | ToolNest',
    seoDescription:
      'Convert CSV data into clean, styled PDF tables directly inside your browser with portrait and landscape options on ToolNest.',
    keywords: ['csv to pdf', 'convert csv to pdf', 'csv table to pdf'],
    iconName: 'table',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Spreadsheet Converter',
    processingNote: '100% local in browser',
  },

  // 4. Presentation Converters
  {
    id: 'powerpoint-to-pdf',
    name: 'PowerPoint to PDF',
    path: '/tools/powerpoint-to-pdf',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['pdf-tools'],
    shortDescription:
      'Extract text outlines from PowerPoint (.pptx) slides into a structured PDF with clear layout disclosures.',
    introDescription:
      'Read PowerPoint (.pptx) slide XML locally in your browser to compile a clean slide-by-slide text outline PDF—with full transparency on browser rendering limits.',
    seoTitle: 'PowerPoint to PDF – PPTX Slide Text Outline to PDF | ToolNest',
    seoDescription:
      'Extract PowerPoint (.pptx) slide outlines into a downloadable PDF locally in your browser on ToolNest.',
    keywords: ['powerpoint to pdf', 'pptx to pdf', 'slide outline to pdf'],
    iconName: 'presentation',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Presentation Converter',
    processingNote: '100% local in browser',
  },
  {
    id: 'pdf-to-powerpoint',
    name: 'PDF to PowerPoint',
    path: '/tools/pdf-to-powerpoint',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['pdf-tools'],
    shortDescription:
      'Convert PDF pages into real PowerPoint (.pptx) decks as high-fidelity page slides or editable text slides.',
    introDescription:
      'Turn any PDF into a real .pptx presentation right inside your browser. Choose Page-Image Slides to preserve exact visual appearance or Editable Text Slides for text-based PDFs.',
    seoTitle: 'PDF to PowerPoint Converter – Convert PDF to PPTX Free | ToolNest',
    seoDescription:
      'Convert PDF pages into PowerPoint (.pptx) slides locally in your browser using high-fidelity page-image or editable text slide modes on ToolNest.',
    keywords: ['pdf to powerpoint', 'pdf to pptx', 'convert pdf to slides'],
    iconName: 'presentation',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Presentation Converter',
    processingNote: '100% local in browser',
  },

  // 5. Other Conversions
  {
    id: 'html-to-pdf',
    name: 'HTML to PDF',
    path: '/tools/html-to-pdf',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['developer-tools', 'pdf-tools'],
    shortDescription:
      'Convert HTML markup or .html files into structured PDF documents with sandboxed live preview.',
    introDescription:
      'Paste HTML code or upload an .html file to inspect a safely sandboxed preview and export headings, paragraphs, lists, and tables into a downloadable PDF.',
    seoTitle: 'HTML to PDF Converter – Convert HTML Markup to PDF Free | ToolNest',
    seoDescription:
      'Convert HTML documents and snippets to PDF locally inside your browser with sandboxed preview on ToolNest.',
    keywords: ['html to pdf', 'convert html to pdf', 'webpage html to pdf'],
    iconName: 'file-code',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Web & Data Converter',
    processingNote: '100% local in browser',
  },
  {
    id: 'markdown-to-html',
    name: 'Markdown to HTML',
    path: '/tools/markdown-to-html',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['developer-tools', 'text-tools'],
    shortDescription:
      'Convert GitHub-flavored Markdown into sanitized HTML fragments or full standalone webpages with live preview.',
    introDescription:
      'Write or upload Markdown (.md) to generate clean, sanitized HTML with tables, code blocks, and headings—ready to preview, copy, or download.',
    seoTitle: 'Markdown to HTML Converter – Live Preview & Clean Export | ToolNest',
    seoDescription:
      'Convert GitHub-flavored Markdown into sanitized HTML fragments or standalone HTML files locally in your browser on ToolNest.',
    keywords: ['markdown to html', 'md to html', 'markdown converter', 'gfm to html'],
    iconName: 'file-code',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Web & Data Converter',
    processingNote: 'Instant browser calculation',
  },
  {
    id: 'json-to-csv',
    name: 'JSON to CSV',
    path: '/tools/json-to-csv',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['developer-tools'],
    shortDescription:
      'Convert JSON arrays and nested objects into flattened CSV or TSV tables with instant spreadsheet preview.',
    introDescription:
      'Paste JSON payloads or upload a .json file to automatically flatten nested keys into columns, preview the table, and export RFC-4180 compliant CSV.',
    seoTitle: 'JSON to CSV Converter – Flatten Nested JSON to CSV | ToolNest',
    seoDescription:
      'Convert JSON arrays and nested objects into clean CSV spreadsheets locally in your browser with table preview on ToolNest.',
    keywords: ['json to csv', 'convert json to csv', 'json table converter', 'flatten json'],
    iconName: 'braces',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Web & Data Converter',
    processingNote: 'Instant browser calculation',
  },
  {
    id: 'json-to-xml',
    name: 'JSON to XML',
    path: '/tools/json-to-xml',
    categoryId: 'file-converters',
    categoryName: 'File Converters',
    alsoInCategories: ['developer-tools'],
    shortDescription:
      'Convert JSON objects and arrays into well-formed, indented XML with custom root and item tags.',
    introDescription:
      'Transform JSON payloads into valid, properly escaped XML documents directly inside your browser with configurable root element names, array item tags, and indentation.',
    seoTitle: 'JSON to XML Converter – Well-Formed XML Export | ToolNest',
    seoDescription:
      'Convert JSON objects and arrays to clean, indented XML locally in your browser with custom tag names on ToolNest.',
    keywords: ['json to xml', 'convert json to xml', 'json xml converter'],
    iconName: 'braces',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Web & Data Converter',
    processingNote: 'Instant browser calculation',
  },
];

export const WHY_TOOLNEST_ITEMS = [
  {
    title: '100% free to use',
    description:
      'Every tool on ToolNest is completely free with no hidden paywalls, usage caps, or feature locks.',
  },
  {
    title: 'No registration required',
    description:
      'Open any utility and start working immediately. No accounts, passwords, or email verification.',
  },
  {
    title: 'Privacy-friendly processing',
    description:
      'All file conversions, PDFs, images, spreadsheets, JSON, text diffs, and calculators run directly inside your browser.',
  },
  {
    title: 'Simple and fast',
    description:
      'Clean interfaces without clutter so you can finish everyday digital tasks in seconds on any device.',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Are ToolNest tools really free to use?',
    answer:
      'Yes. All 37 tools on ToolNest are 100% free with unlimited usage and no subscription or account sign-up required.',
  },
  {
    question: 'Are my documents, spreadsheets, PDFs, or images uploaded to a server?',
    answer:
      'No. ToolNest processes Word files, Excel workbooks, CSV data, PDFs, PowerPoint decks, images, JSON, and text entirely inside your web browser. Your private files never leave your device.',
  },
  {
    question: 'Which file formats can I convert on ToolNest?',
    answer:
      'You can convert images (JPG, PNG, WebP, GIF, BMP), Word documents (.docx to PDF, TXT, or HTML; text PDFs to .docx or TXT), spreadsheets (.xlsx/.xls/.ods to CSV or PDF; CSV to Excel or PDF), presentations (PDF to .pptx and .pptx outlines to PDF), plus HTML, Markdown, JSON, CSV, and XML.',
  },
  {
    question: 'Are there any limitations to browser-side document conversion?',
    answer:
      'Yes, and we state them transparently on each tool: legacy binary Microsoft Word 97–2003 (.doc) and binary .ppt files require server-side LibreOffice or Office engines for full fidelity; scanned image-only PDFs require OCR before extracting editable Word text; and PowerPoint to PDF extracts slide text outlines rather than pixel-rendering complex slide themes.',
  },
  {
    question: 'Does PDF Compressor reduce every PDF file?',
    answer:
      'Lossless structure optimization cleans metadata and compresses object streams without altering visual quality, which gives modest savings on already-compact PDFs. For heavy scanned or image-based PDFs, switching to Balanced or Strong re-compression delivers larger reductions.',
  },
  {
    question: 'Can I use ToolNest on my phone or tablet?',
    answer:
      'Yes. ToolNest is built mobile-first with responsive layouts, touch-friendly controls, and both light and dark modes for comfortable reading on any screen size.',
  },
];

export function getToolByPath(pathname: string): ToolMeta | undefined {
  return TOOLS.find((t) => t.path === pathname);
}

export function getCategoryById(id: CategoryId): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function toolBelongsToCategory(tool: ToolMeta, categoryId: CategoryId): boolean {
  return tool.categoryId === categoryId || Boolean(tool.alsoInCategories?.includes(categoryId));
}
