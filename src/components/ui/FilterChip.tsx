import { getLineBg, getLineTextColor } from '@/lib/lineUtils';
import type { LineId } from './LineBadge';

interface FilterChipProps {
  label: string;
  active?: boolean;
  /** Se presente, usa il colore della linea come background quando active */
  line?: LineId;
  /** sm = h-[30px]  |  md = h-9 */
  size?: 'sm' | 'md';
  onClick?: () => void;
  className?: string;
}

export function FilterChip({
  label,
  active = false,
  line,
  size = 'md',
  onClick,
  className = '',
}: FilterChipProps) {
  const heightClass =
    size === 'sm' ? 'h-[30px] px-3 text-xs' : 'h-9 px-4 text-[13px]';

  const activeStyle = line
    ? { background: getLineBg(line), color: getLineTextColor(line) }
    : { background: '#EEF0FA', color: '#0C0E1A' };

  const inactiveStyle: React.CSSProperties = {
    background: '#1C1F30',
    color: '#8890B0',
    border: '1px solid rgba(255,255,255,0.07)',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center rounded-full
        font-semibold shrink-0 whitespace-nowrap cursor-pointer
        transition-all duration-100 active:scale-[0.97] ${heightClass} ${className}`}
      style={active ? activeStyle : inactiveStyle}
    >
      {label}
    </button>
  );
}
