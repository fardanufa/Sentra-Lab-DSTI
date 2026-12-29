import { DATA_ORIGIN_META } from '../../utils/constants';

const DOT_MAP = {
  teal: 'bg-risk-low',
  amber: 'bg-risk-high',
  blue: 'bg-risk-medium',
};

const TEXT_MAP = {
  teal: 'text-ink-muted',
  amber: 'text-ink-muted',
  blue: 'text-ink-muted',
};

export function DataOriginBadge({
  origin,
  showCode = false,
  surface = 'default',
  className = '',
}) {
  const meta = DATA_ORIGIN_META[origin];
  if (!meta) return null;

  let containerClass = `${TEXT_MAP[meta.tone] || 'text-ink-muted'}`;
  let dotClass = DOT_MAP[meta.tone] || 'bg-ink-muted';

  if (surface === 'on-dark') {
    containerClass = 'text-white/85';
    dotClass = 'bg-white/90';
  } else if (surface === 'on-amber') {
    containerClass = 'text-[#231a05]/85';
    dotClass = 'bg-[#231a05]/80';
  }

  return (
    <span
      title={meta.description}
      className={`inline-flex max-w-full shrink-0 items-center gap-1.5 whitespace-nowrap font-sans text-[11.5px] font-medium leading-none ${containerClass} ${className}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`} aria-hidden="true" />
      <span>{meta.label}</span>
      {showCode && (
        <span className="text-[10.5px] opacity-70">({meta.code})</span>
      )}
    </span>
  );
}
