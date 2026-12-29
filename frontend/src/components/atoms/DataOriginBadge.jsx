import { DATA_ORIGIN_META } from '../../utils/constants';

const TAG_STYLE_MAP = {
  teal: {
    container: 'border-risk-low-border bg-risk-low-bg text-risk-low-ink',
    dot: 'bg-risk-low',
  },
  amber: {
    container: 'border-risk-high-border bg-risk-high-bg text-risk-high-ink',
    dot: 'bg-risk-high',
  },
  blue: {
    container: 'border-risk-medium-border bg-risk-medium-bg text-risk-medium-ink',
    dot: 'bg-risk-medium',
  },
};

export function DataOriginBadge({
  origin,
  showCode = false,
  surface = 'default',
  className = '',
}) {
  const meta = DATA_ORIGIN_META[origin];
  if (!meta) return null;

  let palette = TAG_STYLE_MAP[meta.tone] || {
    container: 'border-line bg-surface-elevated text-ink-secondary',
    dot: 'bg-ink-muted',
  };

  if (surface === 'on-dark') {
    palette = {
      container: 'border-white/25 bg-white/14 text-white backdrop-blur-[2px]',
      dot: 'bg-white/90',
    };
  } else if (surface === 'on-amber') {
    palette = {
      container: 'border-[#231a05]/20 bg-[#231a05]/10 text-[#231a05]',
      dot: 'bg-[#231a05]/80',
    };
  }

  return (
    <span
      title={meta.description}
      className={`inline-flex max-w-full shrink-0 items-center gap-1.5 rounded-[6px] border px-2.5 py-1 whitespace-nowrap font-sans text-[11px] font-semibold leading-none ${palette.container} ${className}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-[2px] ${palette.dot}`} aria-hidden="true" />
      <span>{meta.label}</span>
      {showCode && (
        <span className="font-mono text-[10px] font-medium opacity-75">({meta.code})</span>
      )}
    </span>
  );
}
