import { ChevronRight, ShieldCheck } from 'lucide-react';
import React, { useMemo } from 'react';
import { getCategoryById, ToolMeta, TOOLS } from '../config/tools';
import { Link } from '../lib/router';
import { buildCanonicalUrl, useSeo } from '../lib/seo';
import { AdSlot } from './AdSlot';
import { ToolIcon } from './ToolIcon';

interface ToolLayoutProps {
  tool: ToolMeta;
  children: React.ReactNode;
}

export function ToolLayout({ tool, children }: ToolLayoutProps) {
  const category = getCategoryById(tool.categoryId);

  const structuredData = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: `${tool.name} – ToolNest`,
      url: buildCanonicalUrl(tool.path),
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'All',
      description: tool.seoDescription,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    }),
    [tool]
  );

  useSeo({
    title: tool.seoTitle,
    description: tool.seoDescription,
    path: tool.path,
    structuredData,
  });

  const relatedTools = TOOLS.filter((t) => t.id !== tool.id).slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B] dark:text-slate-400">
        <Link to="/" className="hover:text-[#2563EB] dark:hover:text-blue-400 transition-colors">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <Link
          to={category?.path ?? '/tools'}
          className="hover:text-[#2563EB] dark:hover:text-blue-400 transition-colors"
        >
          {tool.categoryName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="font-medium text-[#0F172A] dark:text-slate-200">{tool.name}</span>
      </nav>

      <div className="mb-8 flex flex-col gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 md:flex-row md:items-end md:justify-between">
        <div className="max-w-3xl space-y-2.5">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white shadow-sm">
              <ToolIcon name={tool.iconName} className="h-5 w-5" />
            </span>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl dark:text-white">
              {tool.name}
            </h1>
          </div>
          <p className="text-sm leading-relaxed text-[#64748B] sm:text-base dark:text-slate-300">
            {tool.introDescription}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#64748B] shrink-0 dark:text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{tool.processingNote} · 100% Free</span>
        </div>
      </div>

      <section aria-label={`${tool.name} workspace`} className="mb-10">
        {children}
      </section>

      <AdSlot placement="toolBottom" format="horizontal" className="my-10" />

      <section aria-labelledby="related-tools-heading" className="border-t border-slate-200 pt-10 dark:border-slate-800">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2
            id="related-tools-heading"
            className="font-display text-lg font-bold text-[#0F172A] dark:text-white"
          >
            More Free Tools on ToolNest
          </h2>
          <Link
            to="/tools"
            className="text-sm font-medium text-[#2563EB] hover:underline dark:text-blue-400 whitespace-nowrap"
          >
            View all tools
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {relatedTools.map((rel) => (
            <Link
              key={rel.id}
              to={rel.path}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2563EB]/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-blue-500/40"
            >
              <div>
                <div className="mb-3 flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F8FAFC] text-[#2563EB] border border-slate-200/80 dark:bg-slate-800 dark:border-slate-700 dark:text-blue-400">
                    <ToolIcon name={rel.iconName} className="h-4 w-4" />
                  </span>
                  <h3 className="font-display text-base font-semibold text-[#0F172A] group-hover:text-[#2563EB] dark:text-white dark:group-hover:text-blue-400">
                    {rel.name}
                  </h3>
                </div>
                <p className="text-sm text-[#64748B] dark:text-slate-400 line-clamp-2">
                  {rel.shortDescription}
                </p>
              </div>
              <p className="mt-4 text-xs text-[#64748B] dark:text-slate-500">
                {rel.categoryName} · {rel.processingNote}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
