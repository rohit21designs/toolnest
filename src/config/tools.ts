export type CategoryId =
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
  iconName: 'file-text' | 'image' | 'type' | 'calculator' | 'code';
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
  | 'landmark';

export interface ToolMeta {
  id: string;
  name: string;
  path: string;
  categoryId: CategoryId;
  categoryName: string;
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
    id: 'pdf-tools',
    name: 'PDF Tools',
    path: '/category/pdf-tools',
    description: 'Merge, split, compress, and convert images to PDF locally inside your browser.',
    iconName: 'file-text',
  },
  {
    id: 'image-tools',
    name: 'Image Tools',
    path: '/category/image-tools',
    description: 'Compress, resize, and convert JPG, PNG, and WebP images with zero uploads.',
    iconName: 'image',
  },
  {
    id: 'text-tools',
    name: 'Text Tools',
    path: '/category/text-tools',
    description: 'Count words, convert case, remove duplicate lines, and compare text diffs.',
    iconName: 'type',
  },
  {
    id: 'calculators',
    name: 'Calculators',
    path: '/category/calculators',
    description: 'Solve percentage, exact age, GST tax, and loan EMI calculations with breakdowns.',
    iconName: 'calculator',
  },
  {
    id: 'developer-tools',
    name: 'Developer Tools',
    path: '/category/developer-tools',
    description: 'Format, minify, and validate JSON payloads instantly inside your browser.',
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

  // NEW PDF TOOLS (1-4)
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
    isRecent: true,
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
    isRecent: true,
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
    isRecent: true,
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
    isRecent: true,
    addedLabel: 'PDF Utility',
    processingNote: '100% local in browser',
  },

  // NEW IMAGE CONVERSION TOOLS (5-7)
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
    isRecent: true,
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
    isRecent: true,
    addedLabel: 'Image Converter',
    processingNote: '100% local in browser',
  },
  {
    id: 'image-to-webp',
    name: 'Image to WebP',
    path: '/tools/image-to-webp',
    categoryId: 'image-tools',
    categoryName: 'Image Tools',
    shortDescription:
      'Convert JPG and PNG images to modern WebP format with adjustable quality and size savings preview.',
    introDescription:
      'Create fast-loading WebP images for websites and apps directly in your browser while preserving original pixel dimensions and alpha transparency.',
    seoTitle: 'Image to WebP Converter – Convert JPG & PNG to WebP | ToolNest',
    seoDescription:
      'Convert JPG, JPEG, and PNG images to lightweight WebP format locally in your browser with quality control on ToolNest.',
    keywords: ['image to webp', 'jpg to webp', 'png to webp', 'webp converter'],
    iconName: 'arrow-left-right',
    isPopular: false,
    isRecent: true,
    addedLabel: 'Image Converter',
    processingNote: '100% local in browser',
  },

  // NEW TEXT & DEVELOPER TOOLS (8-10)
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
    isRecent: true,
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
    isRecent: true,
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
    isRecent: true,
    addedLabel: 'Diff Checker',
    processingNote: 'Instant browser calculation',
  },

  // NEW CALCULATORS (11-12)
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
    isRecent: true,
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
    isRecent: true,
    addedLabel: 'Loan Calculator',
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
      'All PDF, image, text, developer, and calculator operations run directly inside your browser.',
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
      'Yes. All 18 tools on ToolNest are 100% free with unlimited usage and no subscription or account sign-up required.',
  },
  {
    question: 'Are my PDFs, images, or text uploaded to a server?',
    answer:
      'No. ToolNest processes PDFs, images, JSON, text diffs, and calculations entirely inside your web browser. Your files and data never leave your device.',
  },
  {
    question: 'Which image and PDF formats are supported?',
    answer:
      'Our image tools support JPG, JPEG, PNG, and WebP formats (including custom background fill when converting transparent PNGs to JPG). Our PDF tools handle standard PDF documents as well as JPG, PNG, and WebP images for Images to PDF.',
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
