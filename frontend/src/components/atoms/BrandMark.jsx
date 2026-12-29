export function BrandMark({ size = 26, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect width="28" height="28" rx="7" fill="#6b5ce7" />
      <circle cx="14" cy="14" r="7.5" stroke="#ffffff" strokeWidth="1.75" strokeOpacity="0.92" />
      <circle cx="14" cy="14" r="2.25" fill="#ffffff" />
      <path d="M14 6.5V4M14 14L19.2 8.8" stroke="#ffffff" strokeWidth="1.65" strokeLinecap="round" />
    </svg>
  );
}
