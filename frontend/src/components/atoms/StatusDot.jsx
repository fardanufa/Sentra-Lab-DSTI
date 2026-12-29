const DOT_COLORS = {
  teal: 'bg-status-online',
  red: 'bg-status-offline',
  amber: 'bg-risk-high',
  blue: 'bg-risk-medium',
  neutral: 'bg-ink-muted',
};

const TEXT_COLORS = {
  teal: 'text-risk-low-ink',
  red: 'text-risk-critical-ink',
  amber: 'text-risk-high-ink',
  blue: 'text-risk-medium-ink',
  neutral: 'text-ink-secondary',
};

export function StatusDot({ tone = 'neutral', label, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-2 whitespace-nowrap text-[12.5px] font-semibold leading-none ${TEXT_COLORS[tone] || TEXT_COLORS.neutral} ${className}`}
    >
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${DOT_COLORS[tone] || DOT_COLORS.neutral}`}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}
