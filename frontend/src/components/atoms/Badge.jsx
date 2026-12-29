const TONE_CLASSES = {
  neutral: 'bg-surface-muted text-ink-secondary border-line',
  teal: 'bg-risk-low-bg text-risk-low border-teal-100',
  amber: 'bg-risk-high-bg text-risk-high border-[#f0d9bc]',
  blue: 'bg-risk-medium-bg text-risk-medium border-[#cfe0ee]',
  red: 'bg-risk-critical-bg text-risk-critical border-[#e9c8c8]',
};

export function Badge({ children, tone = 'neutral', className = '', title }) {
  return (
    <span
      title={title}
      className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
