import { type CSSProperties, useEffect, useRef } from 'react';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export const ADSENSE_CLIENT_ID = 'ca-pub-9367029076082885';

interface AdSlotProps {
  id: string;
  variant: 'banner' | 'rail';
  slotId?: string;
  style?: CSSProperties;
}

/**
 * Renders an AdSense-ready container that stays collapsed unless Auto Ads
 * or a configured manual ad unit (`slotId`) fills it.
 */
export function AdSlot({ id, variant, slotId, style }: AdSlotProps) {
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!slotId || pushedRef.current) return;
    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore AdSense initialization errors when blocked by extensions or offline.
    }
  }, [slotId]);

  const className = `ad-slot ad-${variant}`;
  const isRail = variant === 'rail';

  const content = slotId ? (
    <ins
      className="adsbygoogle"
      style={{ display: 'block', width: '100%' }}
      data-ad-client={ADSENSE_CLIENT_ID}
      data-ad-slot={slotId}
      data-ad-format={isRail ? 'vertical' : 'auto'}
      data-full-width-responsive={isRail ? 'false' : 'true'}
    />
  ) : null;

  if (isRail) {
    return (
      <aside className={className} id={id} aria-label="Advertisement" style={style}>
        {content}
      </aside>
    );
  }

  return (
    <div className={className} id={id} aria-label="Advertisement" style={style}>
      {content}
    </div>
  );
}
