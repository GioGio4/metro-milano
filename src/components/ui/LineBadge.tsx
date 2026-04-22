import { getLineBg, getLineTextColor, LINE_LABELS } from '@/lib/lineUtils';

export type LineId = 'm1' | 'm2' | 'm3' | 'm4' | 'm5';

interface LineBadgeProps {
  line: LineId;
  /** sm = 22px / 9px  |  md = 28px / 11px  |  lg = 36px / 14px */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap: Record<NonNullable<LineBadgeProps['size']>, string> = {
  sm: 'w-[22px] h-[22px] text-[9px]',
  md: 'w-7 h-7 text-[11px]',
  lg: 'w-9 h-9 text-[14px]',
};

export function LineBadge({ line, size = 'md', className = '' }: LineBadgeProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full font-bold shrink-0 ${sizeMap[size]} ${className}`}
      style={{
        background: getLineBg(line),
        color: getLineTextColor(line),
      }}
    >
      {LINE_LABELS[line]}
    </span>
  );
}
