import { useState } from 'react';
import { DottedPortraitPlaceholder } from '../icons/OsIcons.tsx';
import { resolveAppAssetUrl } from '../../lib/urlSafety.ts';

export interface OwnerPortraitFrameProps {
  readonly src: string | null;
  readonly alt: string;
  readonly sizeClass?: string;
  readonly loading?: 'lazy' | 'eager';
  readonly width?: number;
  readonly height?: number;
}

export function OwnerPortraitFrame({
  src,
  alt,
  sizeClass = 'h-24 w-24',
  loading = 'eager',
  width = 224,
  height = 224
}: OwnerPortraitFrameProps) {
  const [hasError, setHasError] = useState(false);

  if (src === null || hasError) {
    return <DottedPortraitPlaceholder className={sizeClass} />;
  }

  return (
    <img
      src={resolveAppAssetUrl(src)}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      onError={() => setHasError(true)}
      className={`${sizeClass} rounded-[8px] border border-[var(--color-border-strong)] bg-[#1D2A35] object-cover object-top`}
    />
  );
}
