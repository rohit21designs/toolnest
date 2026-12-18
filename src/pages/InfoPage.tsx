import { CheckCircle2 } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from '../lib/router';
import { useSeo } from '../lib/seo';

export type InfoPageKind =
  | 'about'
  | 'contact'
  | 'privacy-policy'
  | 'terms-of-service'
  | 'disclaimer';

const PAGE_META: Record<
  InfoPageKind,
  { title: string; seoTitle: string; seoDescription: string; path: string }
> = {
  about: {
    title: 'About ToolNest',
    seoTitle: 'About Us – ToolNest',
    seoDescription:
      'Learn about ToolNest, our mission to provide fast, free, and privacy-first browser utilities for everyone.',
    path: '/about',
  },
  contact: {
    title: 'Contact Us',
    seoTitle: 'Contact Us – ToolNest',
    seoDescription:
      'Send feedback, suggest a new online tool, or report an issue to the ToolNest team.',
    path: '/contact',
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    seoTitle: 'Privacy Policy – ToolNest',
    seoDescription:
      'Read how ToolNest protects your privacy with 100% browser-side image and text processing.',
    path: '/privacy-policy',
  },
  'terms-of-service': {
    title: 'Terms of Service',
    seoTitle: 'Terms of Service – ToolNest',
    seoDescription:
      'Review the terms and acceptable use guidelines for ToolNest free online tools.',
    path: '/terms-of-service',
  },
  disclaimer: {
    title: 'Disclaimer',
    seoTitle: 'Disclaimer – ToolNest',
    seoDescription:
      'Important accuracy and usage disclaimer for ToolNest calculators, text tools, and image utilities.',
    path: '/disclaimer',
  },
};

export default function InfoPage({ kind }: { kind: InfoPageKind }) {
  const meta = PAGE_META[kind];
  useSeo({
    title: meta.seoTitle,
    description: meta.seoDescription,
    path: meta.path,
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setFormError('Please enter a message of at least 10 characters.');
      return;
    }
    setFormError(null);
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl dark:text-white">
        {meta.title}
      </h1>

      {kind === 'about' && (
        <div className="mt-6 space-y-5 text-base leading-relaxed text-[#64748B] dark:text-slate-300">
          <p>
            <strong className="text-[#0F172A] dark:text-white">ToolNest</strong> was created with a
            straightforward goal: make everyday digital utilities fast, clean, and genuinely free for
            everyone around the world.
          </p>
          <p>
            Instead of forcing visitors through sign-up walls, bloated downloads, or intrusive
            workflows, ToolNest focuses on reliable browser-side tools that load in milliseconds and
            keep your files private on your own device.
          </p>
          <h2 className="pt-2 font-display text-xl font-bold text-[#0F172A] dark:text-white">
            What guides Version 1
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Zero mandatory registration or paid tiers for core tools.</li>
            <li>Local browser processing for image compression, resizing, text editing, and math.</li>
            <li>Accessible, mobile-first interfaces with light and dark reading modes.</li>
          </ul>
          <div className="pt-4">
            <Link
              to="/tools"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Explore All Tools
            </Link>
          </div>
        </div>
      )}

      {kind === 'contact' && (
        <div className="mt-6">
          <p className="mb-6 text-base leading-relaxed text-[#64748B] dark:text-slate-300">
            Have a suggestion for a new utility or feedback on an existing tool? Send us a note
            using the form below.
          </p>

          {submitted ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold">Message prepared</h2>
              </div>
              <p className="mt-2 text-sm text-emerald-800 dark:text-emerald-200">
                Thank you, {name}. Your feedback has been validated locally. Because ToolNest runs
                without storing personal data on external servers, you can also reach us directly
                at <span className="font-mono font-medium">hello@toolnest.app</span>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="mt-4 inline-flex min-h-[40px] items-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleContactSubmit}
              noValidate
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70"
            >
              {formError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                >
                  {formError}
                </div>
              )}
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us which tool you used or what feature you would like to see next..."
                  className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      )}

      {kind === 'privacy-policy' && (
        <div className="mt-6 space-y-5 text-base leading-relaxed text-[#64748B] dark:text-slate-300">
          <p>
            Your privacy is central to ToolNest. All text processing, calculations, image
            compression, and image resizing execute locally inside your web browser.
          </p>
          <h2 className="pt-2 font-display text-xl font-bold text-[#0F172A] dark:text-white">
            1. Files and Input Data
          </h2>
          <p>
            Images selected in the Image Compressor or Image Resizer are never uploaded to any
            external server. Text entered in the Word Counter or Case Converter stays strictly within
            your browser session.
          </p>
          <h2 className="pt-2 font-display text-xl font-bold text-[#0F172A] dark:text-white">
            2. Local Preferences
          </h2>
          <p>
            ToolNest stores only your light or dark theme preference in browser{' '}
            <code className="font-mono text-sm">localStorage</code> so the interface remembers your
            display setting across visits.
          </p>
          <h2 className="pt-2 font-display text-xl font-bold text-[#0F172A] dark:text-white">
            3. Personal Information
          </h2>
          <p>
            ToolNest does not require user registration and does not collect personal profiles,
            passwords, or payment details.
          </p>
        </div>
      )}

      {kind === 'terms-of-service' && (
        <div className="mt-6 space-y-5 text-base leading-relaxed text-[#64748B] dark:text-slate-300">
          <p>
            By accessing and using ToolNest, you agree to use the provided utilities responsibly and
            in accordance with applicable laws.
          </p>
          <h2 className="pt-2 font-display text-xl font-bold text-[#0F172A] dark:text-white">
            1. Free Access
          </h2>
          <p>
            ToolNest provides free browser-based tools for personal, educational, and commercial
            productivity workflows without warranties of uninterrupted availability.
          </p>
          <h2 className="pt-2 font-display text-xl font-bold text-[#0F172A] dark:text-white">
            2. User Responsibility
          </h2>
          <p>
            You retain full ownership and responsibility for any text, images, or data you process
            using ToolNest in your browser.
          </p>
        </div>
      )}

      {kind === 'disclaimer' && (
        <div className="mt-6 space-y-5 text-base leading-relaxed text-[#64748B] dark:text-slate-300">
          <p>
            ToolNest utilities are provided on an &ldquo;as is&rdquo; basis for general productivity
            and informational convenience.
          </p>
          <p>
            While our Percentage Calculator, Age Calculator, Word Counter, and Image tools are
            carefully tested for accuracy, always double-check critical financial, legal, medical,
            or compliance calculations before making formal decisions.
          </p>
        </div>
      )}
    </div>
  );
}
