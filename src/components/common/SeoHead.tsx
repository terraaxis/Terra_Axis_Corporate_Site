import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_METADATA, COMPANY } from '../../config/company';

interface SeoHeadProps {
  title: string;
  description: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead({ title, description, jsonLd }: SeoHeadProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = title;
    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', 'website');
    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');

    const canonicalHref = `${window.location.origin}${pathname}`;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref);

    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalHref);
    setMetaTag(
      'meta[property="og:image"]',
      'property',
      'og:image',
      `${window.location.origin}${SITE_METADATA.shareImage}`
    );

    const scriptId = 'terra-axis-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const baseOrganization = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: COMPANY.name,
      url: window.location.origin,
      email: COMPANY.corporateEmail,
      telephone: COMPANY.phoneDisplay,
      address: [
        {
          '@type': 'PostalAddress',
          streetAddress: 'C3-09, M-Floor, Residence 1072, Al Muteena',
          addressLocality: 'Dubai',
          addressCountry: 'AE',
        },
        {
          '@type': 'PostalAddress',
          streetAddress: 'North Al Batinah Governorate, P.O. Box 80',
          postalCode: '327',
          addressLocality: 'Sohar',
          addressCountry: 'OM',
        },
      ],
    };

    const payload = jsonLd
      ? Array.isArray(jsonLd)
        ? [baseOrganization, ...jsonLd]
        : [baseOrganization, jsonLd]
      : [baseOrganization];

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(payload);
    document.head.appendChild(script);

    return () => {
      const node = document.getElementById(scriptId);
      if (node) node.remove();
    };
  }, [title, description, pathname, jsonLd]);

  return null;
}
