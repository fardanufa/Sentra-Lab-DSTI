const DOT_TONE_CLASSES = {
  neutral: 'bg-ink-muted',
  navy: 'bg-navy-800',
  teal: 'bg-risk-low',
  amber: 'bg-risk-high',
  blue: 'bg-risk-medium',
  red: 'bg-risk-critical',
};

const SUBTLE_TONE_CLASSES = {
  neutral: 'border-line bg-surface-elevated text-ink-secondary',
  navy: 'border-[#cad4dc] bg-[#edf2f5] text-navy-900',
  teal: 'border-risk-low-border bg-risk-low-bg text-risk-low-ink',
  amber: 'border-risk-high-border bg-risk-high-bg text-risk-high-ink',
  blue: 'border-risk-medium-border bg-risk-medium-bg text-risk-medium-ink',
  red: 'border-risk-critical-border bg-risk-critical-bg text-risk-critical-ink',
};

const SOLID_TONE_CLASSES = {
  neutral: 'border-navy-800 bg-navy-900 text-white',
  navy: 'border-navy-800 bg-navy-900 text-white',
  teal: 'border-teal-700 bg-teal-600 text-white',
  amber: 'border-risk-high bg-risk-high text-white',
  blue: 'border-risk-medium bg-risk-medium text-white',
  red: 'border-risk-critical bg-risk-critical text-white',
};

const PLAIN_TONE_CLASSES = {
  neutral: 'text-ink-secondary',
  navy: 'text-navy-900',
  teal: 'text-risk-low-ink',
  amber: 'text-risk-high-ink',
  blue: 'text-risk-medium-ink',
  red: 'text-risk-critical-ink',
};

export function Badge({
  children,
  tone = 'neutral',
  variant = 'subtle',
  showDot = false,
  className = '',
  title,
}) {
  let toneClass;
  if (variant === 'plain') {
    toneClass = `bg-transparent px-0 py-0 ${PLAIN_TONE_CLASSES[tone] || PLAIN_TONE_CLASSES.neutral}`;
  } else if (variant === 'solid') {
    toneClass = `rounded-full border px-2.5 py-1 ${SOLID_TONE_CLASSES[tone] || SOLID_TONE_CLASSES.neutral}`;
  } else if (variant === 'outline') {
    toneClass = 'rounded-full border border-line-strong bg-surface-card px-2.5 py-1 text-ink-secondary';
  } else {
    toneClass = `rounded-full border px-2.5 py-1 ${SUBTLE_TONE_CLASSES[tone] || SUBTLE_TONE_CLASSES.neutral}`;
  }

  const dotClass =
    variant === 'solid'
      ? 'bg-white/90'
      : DOT_TONE_CLASSES[tone] || DOT_TONE_CLASSES.neutral;

  return (
    <span
      title={title}
      className={`inline-flex max-w-full shrink-0 items-center gap-1.5 font-sans text-[11.5px] font-semibold leading-none whitespace-nowrap ${toneClass} ${className}`}
    >
      {showDot && (
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`} aria-hidden="true" />
      )}
      <span className="truncate">{children}</span>
    </span>
  );
}
