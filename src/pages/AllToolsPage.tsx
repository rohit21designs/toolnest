import { ArrowRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AdSlot } from '../components/AdSlot';
import { ToolIcon } from '../components/ToolIcon';
import { CATEGORIES, CategoryId, getCategoryById, TOOLS } from '../config/tools';
import { Link, useRouter } from '../lib/router';
import { useSeo } from '../lib/seo';

interface AllToolsPageProps {
  initialCategory?: CategoryId;
}

export default function AllToolsPage({ initialCategory }: AllToolsPageProps) {
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');

  const activeCategory: CategoryId | 'all' = initialCategory ?? 'all';
  const categoryMeta = initialCategory ? getCategoryById(initialCategory) : undefined;

  const pageTitle = categoryMeta
    ? `${categoryMeta.name} – Free Online Tools | ToolNest`
    : 'All Free Online Tools | ToolNest';
  const pageDescription = categoryMeta
    ? `${categoryMeta.description} Use fast, privacy-friendly browser tools for free on ToolNest.`
    : 'Browse every free online tool on ToolNest, including text analyzers, browser-side image optimizers, and step-by-step calculators.';

  useSeo({
    title: pageTitle,
    description: pageDescription,
    path: categoryMeta ? categoryMeta.path : '/tools',
  });

  const visibleTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const matchesCat = activeCategory === 'all' || tool.categoryId === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.shortDescription.toLowerCase().includes(q) ||
        tool.categoryName.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-col gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            {categoryMeta ? categoryMeta.name : 'All Tools'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#64748B] sm:text-base dark:text-slate-400">
            {categoryMeta
              ? categoryMeta.description
              : 'Every tool runs fast and privately inside your browser. Zero registration required.'}
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tools..."
            aria-label="Filter tools"
            className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-[#F8FAFC] pl-10 pr-4 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="mb-8 flex flex-wrap items-center gap-2" role="navigation" aria-label="Tool categories">
        <button
          type="button"
          onClick={() => navigate('/tools')}
          className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
            activeCategory === 'all'
              ? 'bg-[#2563EB] text-white'
              : 'border border-slate-200 bg-white text-[#64748B] hover:text-[#0F172A] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          All Tools ({TOOLS.length})
        </button>
        {CATEGORIES.map((cat) => {
          const count = TOOLS.filter((t) => t.categoryId === cat.id).length;
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate(cat.path)}
              className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-slate-200 bg-white text-[#64748B] hover:text-[#0F172A] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {visibleTools.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTools.map((tool) => (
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
                    className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#2563EB]"
                    aria-hidden="true"
                  />
                </div>
                <h2 className="font-display text-lg font-bold text-[#0F172A] group-hover:text-[#2563EB] dark:text-white dark:group-hover:text-blue-400">
                  {tool.name}
                </h2>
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
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-10 text-center dark:border-slate-800 dark:bg-slate-900/50">
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
            {categoryMeta && TOOLS.filter((t) => t.categoryId === categoryMeta.id).length === 0
              ? `${categoryMeta.name} are on the roadmap`
              : 'No tools match your search'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#64748B] dark:text-slate-400">
            {categoryMeta && TOOLS.filter((t) => t.categoryId === categoryMeta.id).length === 0
              ? `Version 1 of ToolNest launches with six live utilities across Text Tools, Image Tools, and Calculators. Browser-side ${categoryMeta.name} are planned for our next release.`
              : 'Try clearing your search filter or browsing all six live tools.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQuery('');
                navigate('/tools');
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              View All 6 Active Tools
            </button>
          </div>
        </div>
      )}

      <AdSlot placement="directoryBottom" format="horizontal" className="mt-10" />
    </div>
  );
}
