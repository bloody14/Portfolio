import type { ReactNode } from 'react';
import { sanitizeExternalUrl } from '../../lib/urlSafety.ts';

export interface ExternalLinkProps {
  readonly href: string;
  readonly children: ReactNode;
  readonly className?: string;
}

export function ExternalLink({ href, children, className }: ExternalLinkProps) {
  const safeHref = sanitizeExternalUrl(href);
  if (safeHref === null) {
    return <span className={className}>{children}</span>;
  }
  return (
    <a href={safeHref} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
