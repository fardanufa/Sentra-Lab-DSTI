const VARIANT_CLASSES = {
  primary:
    'bg-teal-600 text-white hover:bg-teal-700 border border-teal-600 focus-visible:ring-teal-500/40',
  secondary:
    'bg-surface-card text-ink border border-line-strong hover:bg-surface-muted focus-visible:ring-teal-500/30',
  ghost:
    'bg-transparent text-ink-secondary hover:bg-surface-muted hover:text-ink border border-transparent focus-visible:ring-teal-500/30',
  danger:
    'bg-risk-critical text-white hover:opacity-90 border border-risk-critical focus-visible:ring-risk-critical/40',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
};

export function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-55 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
