export function Input({
  id,
  type = 'text',
  className = '',
  hasError = false,
  ...rest
}) {
  const borderClass = hasError
    ? 'border-risk-critical focus:border-risk-critical focus:ring-risk-critical/20'
    : 'border-line-strong focus:border-teal-600 focus:ring-teal-500/20';

  return (
    <input
      id={id}
      type={type}
      className={`h-10 w-full rounded-md border bg-surface-card px-3 text-sm text-ink placeholder:text-ink-muted transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-surface-muted ${borderClass} ${className}`}
      {...rest}
    />
  );
}
