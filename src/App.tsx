import { Loader2 } from 'lucide-react';
import React, { Suspense } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { CategoryId } from './config/tools';
import { Link, RouterProvider, useRouter } from './lib/router';
import { ThemeProvider } from './lib/theme';

const HomePage = React.lazy(() => import('./pages/HomePage'));
const AllToolsPage = React.lazy(() => import('./pages/AllToolsPage'));
const WordCounterPage = React.lazy(() => import('./pages/tools/WordCounterPage'));
const CaseConverterPage = React.lazy(() => import('./pages/tools/CaseConverterPage'));
const ImageCompressorPage = React.lazy(() => import('./pages/tools/ImageCompressorPage'));
const ImageResizerPage = React.lazy(() => import('./pages/tools/ImageResizerPage'));
const PercentageCalculatorPage = React.lazy(() => import('./pages/tools/PercentageCalculatorPage'));
const AgeCalculatorPage = React.lazy(() => import('./pages/tools/AgeCalculatorPage'));
const MergePdfPage = React.lazy(() => import('./pages/tools/MergePdfPage'));
const SplitPdfPage = React.lazy(() => import('./pages/tools/SplitPdfPage'));
const ImagesToPdfPage = React.lazy(() => import('./pages/tools/ImagesToPdfPage'));
const PdfCompressorPage = React.lazy(() => import('./pages/tools/PdfCompressorPage'));
const JpgToPngPage = React.lazy(() => import('./pages/tools/JpgToPngPage'));
const PngToJpgPage = React.lazy(() => import('./pages/tools/PngToJpgPage'));
const ImageToWebpPage = React.lazy(() => import('./pages/tools/ImageToWebpPage'));
const DuplicateLineRemoverPage = React.lazy(() => import('./pages/tools/DuplicateLineRemoverPage'));
const JsonFormatterPage = React.lazy(() => import('./pages/tools/JsonFormatterPage'));
const TextComparisonPage = React.lazy(() => import('./pages/tools/TextComparisonPage'));
const GstCalculatorPage = React.lazy(() => import('./pages/tools/GstCalculatorPage'));
const EmiCalculatorPage = React.lazy(() => import('./pages/tools/EmiCalculatorPage'));
const ImageToPngPage = React.lazy(() => import('./pages/tools/ImageToPngPage'));
const ImageToJpgPage = React.lazy(() => import('./pages/tools/ImageToJpgPage'));
const ImageToGifPage = React.lazy(() => import('./pages/tools/ImageToGifPage'));
const WordToPdfPage = React.lazy(() => import('./pages/tools/WordToPdfPage'));
const PdfToWordPage = React.lazy(() => import('./pages/tools/PdfToWordPage'));
const PdfToTxtPage = React.lazy(() => import('./pages/tools/PdfToTxtPage'));
const WordToTxtPage = React.lazy(() => import('./pages/tools/WordToTxtPage'));
const DocToDocxPage = React.lazy(() => import('./pages/tools/DocToDocxPage'));
const DocxToHtmlPage = React.lazy(() => import('./pages/tools/DocxToHtmlPage'));
const ExcelToPdfPage = React.lazy(() => import('./pages/tools/ExcelToPdfPage'));
const ExcelToCsvPage = React.lazy(() => import('./pages/tools/ExcelToCsvPage'));
const CsvToExcelPage = React.lazy(() => import('./pages/tools/CsvToExcelPage'));
const CsvToPdfPage = React.lazy(() => import('./pages/tools/CsvToPdfPage'));
const PowerpointToPdfPage = React.lazy(() => import('./pages/tools/PowerpointToPdfPage'));
const PdfToPowerpointPage = React.lazy(() => import('./pages/tools/PdfToPowerpointPage'));
const HtmlToPdfPage = React.lazy(() => import('./pages/tools/HtmlToPdfPage'));
const MarkdownToHtmlPage = React.lazy(() => import('./pages/tools/MarkdownToHtmlPage'));
const JsonToCsvPage = React.lazy(() => import('./pages/tools/JsonToCsvPage'));
const JsonToXmlPage = React.lazy(() => import('./pages/tools/JsonToXmlPage'));
const InfoPage = React.lazy(() => import('./pages/InfoPage'));

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex items-center gap-2.5 text-sm text-[#64748B] dark:text-slate-400">
        <Loader2 className="h-5 w-5 animate-spin text-[#2563EB]" aria-hidden="true" />
        <span>Loading tool...</span>
      </div>
    </div>
  );
}

function NotFoundView() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#0F172A] dark:text-white">
        Page not found
      </h1>
      <p className="mt-3 text-sm text-[#64748B] dark:text-slate-400">
        The page or tool route you requested could not be found. Explore our active tools below.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex min-h-[42px] items-center rounded-xl bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Back to Home
        </Link>
        <Link
          to="/tools"
          className="inline-flex min-h-[42px] items-center rounded-xl border border-slate-200 px-5 py-2 text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC] dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
        >
          Explore All Tools
        </Link>
      </div>
    </div>
  );
}

const VALID_CATEGORIES = new Set<CategoryId>([
  'file-converters',
  'pdf-tools',
  'image-tools',
  'text-tools',
  'calculators',
  'developer-tools',
]);

function AppRoutes() {
  const { pathname } = useRouter();

  const renderPage = () => {
    if (pathname === '/') return <HomePage />;
    if (pathname === '/tools') return <AllToolsPage />;

    if (pathname.startsWith('/category/')) {
      const cat = pathname.replace('/category/', '') as CategoryId;
      if (VALID_CATEGORIES.has(cat)) {
        return <AllToolsPage initialCategory={cat} />;
      }
      return <NotFoundView />;
    }

    switch (pathname) {
      case '/tools/word-counter':
        return <WordCounterPage />;
      case '/tools/case-converter':
        return <CaseConverterPage />;
      case '/tools/image-compressor':
        return <ImageCompressorPage />;
      case '/tools/image-resizer':
        return <ImageResizerPage />;
      case '/tools/percentage-calculator':
        return <PercentageCalculatorPage />;
      case '/tools/age-calculator':
        return <AgeCalculatorPage />;
      case '/tools/merge-pdf':
        return <MergePdfPage />;
      case '/tools/split-pdf':
        return <SplitPdfPage />;
      case '/tools/images-to-pdf':
        return <ImagesToPdfPage />;
      case '/tools/pdf-compressor':
        return <PdfCompressorPage />;
      case '/tools/jpg-to-png':
        return <JpgToPngPage />;
      case '/tools/png-to-jpg':
        return <PngToJpgPage />;
      case '/tools/image-to-webp':
        return <ImageToWebpPage />;
      case '/tools/duplicate-line-remover':
        return <DuplicateLineRemoverPage />;
      case '/tools/json-formatter':
        return <JsonFormatterPage />;
      case '/tools/text-comparison':
        return <TextComparisonPage />;
      case '/tools/gst-calculator':
        return <GstCalculatorPage />;
      case '/tools/emi-calculator':
        return <EmiCalculatorPage />;
      case '/tools/image-to-png':
        return <ImageToPngPage />;
      case '/tools/image-to-jpg':
        return <ImageToJpgPage />;
      case '/tools/image-to-gif':
        return <ImageToGifPage />;
      case '/tools/word-to-pdf':
        return <WordToPdfPage />;
      case '/tools/pdf-to-word':
        return <PdfToWordPage />;
      case '/tools/pdf-to-txt':
        return <PdfToTxtPage />;
      case '/tools/word-to-txt':
        return <WordToTxtPage />;
      case '/tools/doc-to-docx':
        return <DocToDocxPage />;
      case '/tools/docx-to-html':
        return <DocxToHtmlPage />;
      case '/tools/excel-to-pdf':
        return <ExcelToPdfPage />;
      case '/tools/excel-to-csv':
        return <ExcelToCsvPage />;
      case '/tools/csv-to-excel':
        return <CsvToExcelPage />;
      case '/tools/csv-to-pdf':
        return <CsvToPdfPage />;
      case '/tools/powerpoint-to-pdf':
        return <PowerpointToPdfPage />;
      case '/tools/pdf-to-powerpoint':
        return <PdfToPowerpointPage />;
      case '/tools/html-to-pdf':
        return <HtmlToPdfPage />;
      case '/tools/markdown-to-html':
        return <MarkdownToHtmlPage />;
      case '/tools/json-to-csv':
        return <JsonToCsvPage />;
      case '/tools/json-to-xml':
        return <JsonToXmlPage />;
      case '/about':
        return <InfoPage kind="about" />;
      case '/contact':
        return <InfoPage kind="contact" />;
      case '/privacy-policy':
        return <InfoPage kind="privacy-policy" />;
      case '/terms-of-service':
        return <InfoPage kind="terms-of-service" />;
      case '/disclaimer':
        return <InfoPage kind="disclaimer" />;
      default:
        return <NotFoundView />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0F172A] dark:bg-[#0B1120] dark:text-slate-100">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<RouteLoadingFallback />}>{renderPage()}</Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <RouterProvider>
        <AppRoutes />
      </RouterProvider>
    </ThemeProvider>
  );
}
