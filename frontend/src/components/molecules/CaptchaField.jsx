import { CAPTCHA_LENGTH } from '../../utils/captcha';
import { Icon } from '../atoms';

export function CaptchaField({
  id = 'captcha-input',
  captcha,
  value,
  onChange,
  onRefresh,
  error,
  inputClassName = '',
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[12.5px] font-semibold text-ink-secondary">
        Verifikasi keamanan
      </label>
      <div className="flex items-stretch gap-2">
        <div className="flex h-11 min-w-[144px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line-strong bg-surface-muted px-1 select-none dark:border-white/12 dark:bg-surface-input-dark">
          <svg
            viewBox="0 0 140 44"
            className="h-10 w-[136px]"
            role="img"
            aria-label="Kode verifikasi keamanan"
          >
            {captcha.lines.map((line, idx) => (
              <path
                key={idx}
                d={`M ${line.x1} ${line.y1} Q ${line.cx} ${line.cy} ${line.x2} ${line.y2}`}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth="1.4"
                className="text-brand-600 dark:text-brand-400"
              />
            ))}
            {captcha.chars.map((item, idx) => {
              const x = 18 + idx * 26;
              const y = 27 + item.yOffset;
              return (
                <text
                  key={`${item.char}-${idx}`}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  transform={`rotate(${item.rotate} ${x} ${y})`}
                  fill="currentColor"
                  fontSize="20"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  className="text-brand-700 dark:text-brand-300"
                >
                  {item.char}
                </text>
              );
            })}
          </svg>
        </div>

        <input
          id={id}
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={CAPTCHA_LENGTH}
          aria-invalid={Boolean(error)}
          placeholder="Kode"
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className={`${inputClassName} min-w-0 flex-1 px-3 text-center font-mono text-[14px] font-semibold uppercase tracking-[0.18em] ${
            error
              ? 'border-risk-critical focus:border-risk-critical focus:ring-risk-critical/25'
              : 'border-line-strong focus:border-brand-600 focus:ring-brand-500/20 dark:border-white/12 dark:focus:border-brand-500'
          }`}
        />

        <button
          type="button"
          onClick={onRefresh}
          aria-label="Muat ulang kode verifikasi"
          title="Ganti kode verifikasi"
          className="touch-target inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-surface-elevated text-ink-secondary transition-colors hover:border-brand-500/50 hover:bg-surface-card hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:border-white/12 dark:bg-surface-input-dark dark:hover:text-brand-300"
        >
          <Icon name="RefreshCw" size={16} />
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-risk-critical-ink">
          {error}
        </p>
      )}
    </div>
  );
}
