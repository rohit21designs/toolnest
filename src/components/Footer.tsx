import { TOOLS } from '../config/tools';
import { Link } from '../lib/router';
import { BrandMark } from './BrandMark';

const LEGAL_LINKS = [
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms of Service', to: '/terms-of-service' },
  { label: 'Disclaimer', to: '/disclaimer' },
];

export function Footer() {
  const currentYear = new Date().getFullYear();
  const popularTools = TOOLS.filter((t) => t.isPopular);

  return (
    <footer className="border-t border-slate-200 bg-[#F8FAFC] text-[#64748B] dark:border-slate-800 dark:bg-[#080D1A] dark:text-slate-400">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <Link
              to="/"
              className="inline-block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <BrandMark />
            </Link>
            <p className="text-sm font-medium text-[#0F172A] dark:text-slate-200">
              Free tools. Simple solutions.
            </p>
            <p className="max-w-sm text-sm leading-relaxed">
              Fast, browser-side utilities for PDFs, images, text, code, and everyday calculations.
              Built for privacy and ease of use on desktop and mobile.
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white mb-3">
              Popular Tools
            </h3>
            <ul className="grid grid-cols-1 gap-2 text-sm">
              {popularTools.map((tool) => (
                <li key={tool.id}>
                  <Link
                    to={tool.path}
                    className="transition-colors hover:text-[#2563EB] dark:hover:text-blue-400"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/tools"
                  className="font-medium text-[#2563EB] hover:underline dark:text-blue-400"
                >
                  All {TOOLS.length} Tools →
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white mb-3">
              Company &amp; Legal
            </h3>
            <ul className="grid grid-cols-1 gap-2 text-sm">
              {LEGAL_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="transition-colors hover:text-[#2563EB] dark:hover:text-blue-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <p>© {currentYear} ToolNest. All rights reserved.</p>
          <p>Client-side processing · No registration required</p>
        </div>
      </div>
    </footer>
  );
}
