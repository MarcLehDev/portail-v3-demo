import type { JSX } from 'react';

interface TrustedHtmlProps {
  /** Markup produced and escaped by our own BFF; never text typed by a user or read from a third party. */
  html: string;
  as?: 'div' | 'span';
  className?: string;
  /** True when the markup is only decoration (an icon next to a label): hidden from assistive technology. */
  decorative?: boolean;
}

/**
 * The only place of the front allowed to inject markup (ESLint forbids dangerouslySetInnerHTML anywhere else).
 * Safe because the source is the BFF, which escapes every input, and because the CSP refuses inline scripts.
 */
export function TrustedHtml({ html, as = 'div', className, decorative = false }: TrustedHtmlProps): JSX.Element {
  const Host = as;
  return <Host className={className} aria-hidden={decorative ? true : undefined} dangerouslySetInnerHTML={{ __html: html }} />;
}
