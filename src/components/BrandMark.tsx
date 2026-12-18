import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = '' }: BrandMarkProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="toolnest-brand-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="8" fill="url(#toolnest-brand-grad)" />
        <path
          d="M8.5 10.5C8.5 9.67157 9.17157 9 10 9H22C22.8284 9 23.5 9.67157 23.5 10.5V12C23.5 12.8284 22.8284 13.5 22 13.5H18V21.5C18 22.3284 17.3284 23 16.5 23H15.5C14.6716 23 14 22.3284 14 21.5V13.5H10C9.17157 13.5 8.5 12.8284 8.5 12V10.5Z"
          fill="white"
        />
        <rect x="8.5" y="16.5" width="3.5" height="6.5" rx="1.25" fill="white" fillOpacity="0.72" />
        <rect x="20" y="16.5" width="3.5" height="6.5" rx="1.25" fill="white" fillOpacity="0.72" />
      </svg>
      <span className="font-display text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-white">
        Tool<span className="text-[#2563EB] dark:text-blue-400">Nest</span>
      </span>
    </span>
  );
}
