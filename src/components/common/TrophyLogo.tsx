import { useEffect, useState } from 'react';
import { resolveTrophyVisual } from '../../data/trophyCatalog';

interface TrophyLogoProps {
  presetId?: string;
  name: string;
  imageUrl?: string;
  size?: '2xs' | 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  hideTitle?: boolean;
}

const SIZE_CLASSES: Record<
  NonNullable<TrophyLogoProps['size']>,
  { box: string; img: string; text: string }
> = {
  '2xs': {
    box: 'h-5 w-5 rounded-[2px] p-0.5',
    img: 'h-full w-full',
    text: 'text-[8px]',
  },
  xs: {
    box: 'h-7 w-7 rounded-sm p-1',
    img: 'h-full w-full',
    text: 'text-[9px]',
  },
  sm: {
    box: 'h-9 w-9 rounded-sm p-1.5',
    img: 'h-full w-full',
    text: 'text-[10px]',
  },
  md: {
    box: 'h-14 w-14 rounded-md p-2',
    img: 'h-full w-full',
    text: 'text-xs',
  },
  lg: {
    box: 'h-20 w-20 rounded-md p-2.5',
    img: 'h-full w-full',
    text: 'text-base',
  },
};

/**
 * Renders an official real-world trophy / competition logo on a clean high-contrast
 * Swiss plate (ensuring dark-ink logos remain crisp in both Light & Dark Mode).
 * Falls back to a sharp typographic monogram (e.g. UEL, USC) if no image exists or load fails.
 */
export function TrophyLogo({
  presetId,
  name,
  imageUrl,
  size = 'md',
  className = '',
  hideTitle = false,
}: TrophyLogoProps) {
  const { src, monogram } = resolveTrophyVisual({ presetId, name, imageUrl });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const dim = SIZE_CLASSES[size];

  if (!src || failed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center border border-line bg-elevated font-display font-bold tracking-wider text-ink-secondary select-none ${dim.box} ${dim.text} ${className}`}
        title={hideTitle ? undefined : name}
        aria-label={name}
      >
        {monogram}
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-line bg-logo-plate ${dim.box} ${className}`}
      title={hideTitle ? undefined : name}
    >
      <img
        src={src}
        alt={name}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`object-contain ${dim.img}`}
      />
    </div>
  );
}
