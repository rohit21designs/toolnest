import { useEffect } from 'react';

export const SITE_URL = 'https://toolnest.rohit21designs.workers.dev';

export interface SeoConfig {
  title: string;
  description: string;
  path?: string;
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  const matches = Array.from(
    document.querySelectorAll(`meta[${attrName}="${attrValue}"]`)
  ) as HTMLMetaElement[];
  let el = matches[0] ?? null;
  if (matches.length > 1) {
    matches.slice(1).forEach((dup) => dup.remove());
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  const matches = Array.from(
    document.querySelectorAll('link[rel="canonical"]')
  ) as HTMLLinkElement[];
  let link = matches[0] ?? null;
  if (matches.length > 1) {
    matches.slice(1).forEach((dup) => dup.remove());
  }
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function buildCanonicalUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return normalized === '/' ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}

export function useSeo({ title, description, path, structuredData }: SeoConfig) {
  useEffect(() => {
    document.title = title;
    upsertMeta('name', 'robots', 'index, follow');
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);

    const currentPath = path ?? window.location.pathname;
    const canonicalUrl = buildCanonicalUrl(currentPath);
    upsertCanonical(canonicalUrl);
    upsertMeta('property', 'og:url', canonicalUrl);

    const existingScript = document.getElementById('toolnest-structured-data');
    if (existingScript) {
      existingScript.remove();
    }

    if (structuredData) {
      const script = document.createElement('script');
      script.id = 'toolnest-structured-data';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }

    return () => {
      const s = document.getElementById('toolnest-structured-data');
      if (s) s.remove();
    };
  }, [title, description, path, structuredData]);
}
