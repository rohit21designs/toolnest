import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Lock,
  Search,
  UserX,
  X,
  Zap,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { AdSlot } from '../components/AdSlot';
import { CategoryIcon, ToolIcon } from '../components/ToolIcon';
import { CATEGORIES, FAQ_ITEMS, toolBelongsToCategory, TOOLS, WHY_TOOLNEST_ITEMS } from '../config/tools';
import { Link, useRouter } from '../lib/router';
import { buildCanonicalUrl, useSeo } from '../lib/seo';

const WHY_ICONS = [CheckCircle2, UserX, Lock, Zap];

export default function HomePage() {
  const { navigate } = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const structuredData = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'ToolNest',
        url: buildCanonicalUrl('/'),
        slogan: 'Free tools. Simple solutions.',
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'ToolNest',
        description:
          'Find free online tools for PDF conversion, image editing, text processing, calculations and more. Fast, easy-to-use tools with no registration required.',
        url: buildCanonicalUrl('/'),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
    []
  );

  useSeo({
    title: 'ToolNest – Free Online Tools for PDF, Images, Text & More',
    description:
      'Find free online tools for PDF conversion, image editing, text processing, calculations and more. Fast, easy-to-use tools with no registration required.',
    path: '/',
    structuredData,
  });

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return TOOLS.filter(
      (tool) =>
        tool.name.toLowerCase().includes(q) ||
        tool.categoryName.toLowerCase().includes(q) ||
        tool.shortDescription.toLowerCase().includes(q) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const recentTools = useMemo(() => TOOLS.filter((t) => t.isRecent), []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filteredTools.length > 0) {
      navigate(filteredTools[0].path);
    } else {
      navigate('/tools');
    }
  };

  const scrollToPopular = () => {
    const el = document.getElementById('popular-tools');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2563EB] via-[#4338CA] to-[#7C3AED] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.16),transparent_55%)]"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-22 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-3 text-sm font-medium tracking-wide text-blue-100">
              Free tools. Simple solutions.
            </p>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-balance sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
              Free Online Tools for Everyday Tasks
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-blue-50/95 sm:text-lg">
              Fast, free online tools for PDF conversion, image compression, word counting, JSON
              formatting, document conversion, and everyday calculations—with no registration required.
            </p>

            {/* Large Search Box */}
            <form
              onSubmit={handleSearchSubmit}
              className="relative mx-auto mt-8 max-w-2xl"
              role="search"
              aria-label="Search tools"
            >
              <div className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for a tool..."
                  aria-label="Search for a tool"
                  className="h-14 w-full rounded-2xl border border-white/25 bg-white pl-12 pr-12 text-base text-[#0F172A] shadow-xl shadow-blue-950/20 placeholder:text-[#64748B] focus:border-white focus:outline-none focus:ring-4 focus:ring-white/25 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {searchFocused && searchQuery.trim() !== '' && (
                <div className="absolute left-0 right-0 top-16 z-30 overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                  {filteredTools.length > 0 ? (
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredTools.map((tool) => (
                        <li key={tool.id}>
                          <Link
                            to={tool.path}
                            className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-[#F8FAFC] dark:hover:bg-slate-800/70"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] dark:bg-blue-950 dark:text-blue-400">
                                <ToolIcon name={tool.iconName} className="h-4 w-4" />
                              </span>
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-[#0F172A] dark:text-white">
                                  {tool.name}
                                </div>
                                <div className="truncate text-xs text-[#64748B] dark:text-slate-400">
                                  {tool.categoryName} · {tool.shortDescription}
                                </div>
                              </div>
                            </div>
                            <ArrowRight className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="px-4 py-5 text-center text-sm text-[#64748B] dark:text-slate-400">
                      No matching tools for &ldquo;{searchQuery}&rdquo;. Try Merge PDF, PNG to JPG, JSON Formatter, or GST Calculator.
                    </div>
                  )}
                </div>
              )}
            </form>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/tools"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#2563EB] shadow-md transition-all hover:-translate-y-0.5 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
              >
                Explore All Tools
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={scrollToPopular}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-xs transition-all hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
              >
                Popular Tools
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Tools Section */}
      <section id="popular-tools" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl dark:text-white">
              Popular Tools
            </h2>
            <p className="mt-1.5 text-sm text-[#64748B] sm:text-base dark:text-slate-400">
              Frequently used utilities across PDFs, images, text, code, and finance—100% browser-side.
            </p>
          </div>
          <Link
            to="/tools"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400 whitespace-nowrap"
          >
            Browse all {TOOLS.length} tools
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.filter((t) => t.isPopular).map((tool) => (
            <Link
              key={tool.id}
              to={tool.path}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2563EB]/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-blue-500/40"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB]/10 to-[#7C3AED]/10 text-[#2563EB] transition-colors group-hover:from-[#2563EB] group-hover:to-[#7C3AED] group-hover:text-white dark:from-blue-500/15 dark:to-purple-500/15 dark:text-blue-400">
                    <ToolIcon name={tool.iconName} className="h-5 w-5" />
                  </span>
                  <ArrowRight
                    className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#2563EB] dark:group-hover:text-blue-400"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0F172A] group-hover:text-[#2563EB] dark:text-white dark:group-hover:text-blue-400">
                  {tool.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-slate-400">
                  {tool.shortDescription}
                </p>
              </div>
              <div className="mt-5 border-t border-slate-100 pt-3.5 text-xs text-[#64748B] dark:border-slate-800 dark:text-slate-500">
                {tool.categoryName} · {tool.processingNote}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <AdSlot placement="homeMid" format="horizontal" className="my-4 px-4 sm:px-6" />

      {/* Categories Section */}
      <section className="border-y border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="mb-8 max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl dark:text-white">
              Browse by Category
            </h2>
            <p className="mt-1.5 text-sm text-[#64748B] sm:text-base dark:text-slate-400">
              Organized collections for document workflows, media optimization, writing, and quick math.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((category) => {
              const count = TOOLS.filter((t) => toolBelongsToCategory(t, category.id)).length;
              return (
                <Link
                  key={category.id}
                  to={category.path}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7C3AED]/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-purple-500/40"
                >
                  <div>
                    <span className="mb-3.5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8FAFC] text-[#7C3AED] border border-slate-200/80 group-hover:bg-[#7C3AED] group-hover:text-white transition-colors dark:bg-slate-800 dark:border-slate-700 dark:text-purple-400">
                      <CategoryIcon name={category.iconName} className="h-5 w-5" />
                    </span>
                    <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-white">
                      {category.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                      {category.description}
                    </p>
                  </div>
                  <div className="mt-4 text-xs font-medium text-[#2563EB] dark:text-blue-400">
                    {count > 0 ? `${count} ${count === 1 ? 'tool' : 'tools'} available` : 'Expanding soon'}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why ToolNest Section */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl dark:text-white">
            Why ToolNest
          </h2>
          <p className="mt-1.5 text-sm text-[#64748B] sm:text-base dark:text-slate-400">
            Built around speed, clarity, and visitor privacy from day one.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_TOOLNEST_ITEMS.map((item, idx) => {
            const Icon = WHY_ICONS[idx % WHY_ICONS.length];
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900/60">
          <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
            How ToolNest Works Across Every Category
          </h3>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
            <p>
              ToolNest organizes{' '}
              <Link
                to="/tools"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                {TOOLS.length} free online tools
              </Link>{' '}
              into six focused collections:{' '}
              <Link
                to="/category/pdf-tools"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                free PDF tools
              </Link>{' '}
              such as{' '}
              <Link
                to="/tools/merge-pdf"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Merge PDF
              </Link>{' '}
              and{' '}
              <Link
                to="/tools/split-pdf"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Split PDF
              </Link>
              ; an{' '}
              <Link
                to="/category/image-tools"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                online image compressor and converter suite
              </Link>{' '}
              led by{' '}
              <Link
                to="/tools/image-compressor"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Image Compressor
              </Link>{' '}
              and{' '}
              <Link
                to="/tools/image-to-webp"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Image to WebP
              </Link>
              ;{' '}
              <Link
                to="/category/text-tools"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                text utilities
              </Link>{' '}
              including the live{' '}
              <Link
                to="/tools/word-counter"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Word Counter
              </Link>
              ;{' '}
              <Link
                to="/category/developer-tools"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                developer utilities
              </Link>{' '}
              featuring the{' '}
              <Link
                to="/tools/json-formatter"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                JSON Formatter and Validator
              </Link>
              ;{' '}
              <Link
                to="/category/calculators"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                online calculators
              </Link>{' '}
              for percentages, age, GST, and{' '}
              <Link
                to="/tools/emi-calculator"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                loan EMI schedules
              </Link>
              ; and{' '}
              <Link
                to="/category/file-converters"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                document and file converters
              </Link>{' '}
              including{' '}
              <Link
                to="/tools/word-to-pdf"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Word to PDF
              </Link>{' '}
              and{' '}
              <Link
                to="/tools/excel-to-csv"
                className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Excel to CSV
              </Link>
              .
            </p>
            <p>
              To use any utility, search or select a category, enter text or upload your file, adjust
              any options you need, and copy or download the finished output right away. No
              registration, account, or subscription is required. All active tools process files
              locally inside your web browser rather than sending documents to external servers; any
              format constraints inherent to browser-only conversion (such as legacy binary{' '}
              <code>.doc</code>, <code>.ppt</code>, or scanned image-only PDFs) are noted clearly on
              each tool page.
            </p>
          </div>
        </div>
      </section>

      {/* Recently Added Tools */}
      <section className="border-y border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl dark:text-white">
                Recently Added File Converters
              </h2>
              <p className="mt-1.5 text-sm text-[#64748B] sm:text-base dark:text-slate-400">
                19 new browser-side converters for Word, PDF, Excel, CSV, PowerPoint, images, HTML, Markdown, and JSON.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/category/file-converters"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7C3AED] hover:underline dark:text-purple-400 whitespace-nowrap"
              >
                All File Converters
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/tools"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400 whitespace-nowrap"
              >
                View all {TOOLS.length} tools
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentTools.slice(0, 8).map((tool) => (
              <Link
                key={tool.id}
                to={tool.path}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2563EB]/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-blue-500/40"
              >
                <div>
                  <div className="mb-3 flex items-center gap-2.5 text-xs text-[#64748B] dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
                    <span>{tool.addedLabel}</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#0F172A] group-hover:text-[#2563EB] dark:text-white dark:group-hover:text-blue-400">
                    {tool.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                    {tool.shortDescription}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-blue-400">
                  Open tool
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="mb-8 text-center">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="mt-1.5 text-sm text-[#64748B] sm:text-base dark:text-slate-400">
            Clear answers about privacy, supported file formats, and how ToolNest works.
          </p>
        </div>

        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/60">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${idx}`}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB] sm:px-6 dark:hover:bg-slate-800/50"
                >
                  <span className="font-display text-sm font-semibold text-[#0F172A] sm:text-base dark:text-white">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#2563EB] dark:text-blue-400' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div
                    id={`faq-panel-${idx}`}
                    className="px-5 pb-5 text-sm leading-relaxed text-[#64748B] sm:px-6 dark:text-slate-300"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
