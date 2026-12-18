import { ADS_CONFIG } from '../config/ads';

interface AdSlotProps {
  placement: keyof typeof ADS_CONFIG.slots;
  format?: 'horizontal' | 'rectangle';
  className?: string;
}

/**
 * Reusable non-obstructive monetization container.
 * Renders nothing while `ADS_CONFIG.enabled` is false so no fake ads appear in Version 1.
 * When enabled later with verified ad tags, this preserves responsive dimensions and clear labeling.
 */
export function AdSlot({ placement, format = 'horizontal', className = '' }: AdSlotProps) {
  if (!ADS_CONFIG.enabled) {
    return null;
  }

  const slotId = ADS_CONFIG.slots[placement];
  const minHeightClass = format === 'rectangle' ? 'min-h-[250px]' : 'min-h-[90px]';

  return (
    <aside
      aria-label={ADS_CONFIG.providerLabel}
      data-ad-slot={slotId}
      className={`mx-auto w-full max-w-4xl rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 text-center dark:border-slate-800 dark:bg-slate-900/50 ${minHeightClass} flex flex-col items-center justify-center ${className}`}
    >
      <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
        {ADS_CONFIG.providerLabel}
      </span>
    </aside>
  );
}
