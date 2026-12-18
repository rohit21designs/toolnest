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
  iconName: 'file-text' | 'case-sensitive' | 'minimize-2' | 'maximize-2' | 'percent' | 'calendar';
  isRecent: boolean;
  addedLabel: string;
  processingNote: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'text-tools',
    name: 'Text Tools',
    path: '/category/text-tools',
    description: 'Analyze word counts, reading time, and convert text capitalization in real time.',
    iconName: 'type',
  },
  {
    id: 'image-tools',
    name: 'Image Tools',
    path: '/category/image-tools',
    description: 'Compress and resize JPG, PNG, and WebP images directly inside your browser.',
    iconName: 'image',
  },
  {
    id: 'calculators',
    name: 'Calculators',
    path: '/category/calculators',
    description: 'Solve percentage math and exact calendar age calculations with clear steps.',
    iconName: 'calculator',
  },
  {
    id: 'pdf-tools',
    name: 'PDF Tools',
    path: '/category/pdf-tools',
    description: 'Browser-first PDF utilities planned for upcoming ToolNest releases.',
    iconName: 'file-text',
  },
  {
    id: 'developer-tools',
    name: 'Developer Tools',
    path: '/category/developer-tools',
    description: 'Lightweight formatting, encoding, and inspection helpers coming soon.',
    iconName: 'code',
  },
];

export const TOOLS: ToolMeta[] = [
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
    isRecent: true,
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
    isRecent: true,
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
    isRecent: true,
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
    isRecent: true,
    addedLabel: 'Leap-Year Accurate',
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
      'All text edits, calculations, and image compression or resizing run directly inside your browser.',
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
      'Yes. All six tools in ToolNest are 100% free with unlimited usage and no subscription or account sign-up required.',
  },
  {
    question: 'Are my images or text uploaded to a server?',
    answer:
      'No. ToolNest processes text, calculations, and image compression or resizing entirely inside your web browser. Your files and text never leave your device.',
  },
  {
    question: 'Which image formats are supported by the compressor and resizer?',
    answer:
      'Both the Image Compressor and Image Resizer support JPG, JPEG, PNG, and WebP images. You can also export compressed or resized images as WebP, JPEG, or PNG.',
  },
  {
    question: 'How does the Age Calculator handle leap years?',
    answer:
      'The Age Calculator uses exact calendar month lengths and UTC date math, correctly accounting for 29-day Februarys in leap years as well as February 29 birthdays.',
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
