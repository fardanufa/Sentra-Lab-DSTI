import { Icon } from '../atoms';

const TONE_MAP = {
  indigo: {
    bg: 'var(--stat-indigo-bg)',
    border: 'var(--stat-indigo-border)',
  },
  blue: {
    bg: 'var(--stat-blue-bg)',
    border: 'var(--stat-blue-border)',
  },
  slate: {
    bg: 'var(--stat-slate-bg)',
    border: 'var(--stat-slate-border)',
  },
  navy: {
    bg: 'var(--stat-navy-bg)',
    border: 'var(--stat-navy-border)',
  },
};

const TONE_ALIAS = {
  teal: 'blue',
  amber: 'slate',
  coral: 'navy',
  critical: 'navy',
};

function buildCoords(values, width, height, padX, padTop, padBottom) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const usableW = width - padX * 2;
  const usableH = height - padTop - padBottom;

  return values.map((val, idx) => {
    const x = padX + (idx / (values.length - 1)) * usableW;
    const y = padTop + (1 - (val - min) / span) * usableH;
    return { x, y };
  });
}

function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return path;
}

function TelemetrySparkline({ chartType, series, bgColor }) {
  if (!Array.isArray(series) || series.length < 2) return null;

  if (chartType === 'bars') {
    const width = 260;
    const height = 52;
    const max = Math.max(...series, 1);
    const gap = 5;
    const barW = (width - gap * (series.length - 1)) / series.length;

    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="block h-13 w-full"
        aria-hidden="true"
      >
        {series.map((val, idx) => {
          const ratio = Math.max(0.18, val / max);
          const barH = Math.round(ratio * (height - 8));
          const x = idx * (barW + gap);
          const y = height - barH;
          const isPeak = val >= max * 0.85;
          return (
            <rect
              key={idx}
              x={x}
              y={y}
              width={barW}
              height={barH}
              rx={2}
              fill={isPeak ? 'rgba(255, 255, 255, 0.78)' : 'rgba(255, 255, 255, 0.28)'}
            />
          );
        })}
      </svg>
    );
  }

  if (chartType === 'area') {
    const width = 260;
    const height = 54;
    const points = buildCoords(series, width, height, 0, 10, 6);
    const linePath = buildSmoothPath(points);
    const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="block h-14 w-full"
        aria-hidden="true"
      >
        <path d={areaPath} fill="rgba(255, 255, 255, 0.22)" />
        <path
          d={linePath}
          fill="none"
          stroke="rgba(255, 255, 255, 0.88)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  const width = 280;
  const height = 52;
  const points = buildCoords(series, width, height, 10, 10, 10);
  const path =
    chartType === 'smooth-dots'
      ? buildSmoothPath(points)
      : points.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      className="block h-13 w-full"
      aria-hidden="true"
    >
      <path
        d={path}
        fill="none"
        stroke="rgba(255, 255, 255, 0.85)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {points.map((pt, idx) => (
        <circle
          key={idx}
          cx={pt.x}
          cy={pt.y}
          r="3.2"
          fill={bgColor}
          stroke="white"
          strokeWidth="1.75"
        />
      ))}
    </svg>
  );
}

function StatCardBackdrop({ backdrop, chartType, series, bgColor, progress }) {
  const hasSparkline = Array.isArray(series) && series.length >= 2;
  const clampedProgress =
    typeof progress === 'number' && Number.isFinite(progress)
      ? Math.max(0, Math.min(100, progress))
      : null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Soft top-right light wash to give depth without distracting from text */}
      <div
        className="absolute -right-12 -top-12 h-40 w-40 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 70%)',
        }}
      />

      {backdrop === 'assets' && (
        <svg
          viewBox="0 0 320 156"
          preserveAspectRatio="xMaxYMax slice"
          className="absolute inset-0 h-full w-full"
        >
          <g fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2">
            <circle cx="268" cy="128" r="34" />
            <circle cx="268" cy="128" r="58" strokeDasharray="3 4" />
            <circle cx="268" cy="128" r="84" strokeOpacity="0.55" />
            <ellipse cx="268" cy="128" rx="58" ry="22" strokeOpacity="0.6" />
            <ellipse cx="268" cy="128" rx="22" ry="58" strokeOpacity="0.55" />
            <line x1="184" y1="128" x2="320" y2="128" strokeOpacity="0.35" />
            <line x1="268" y1="44" x2="268" y2="156" strokeOpacity="0.35" />
          </g>
          <g fill="rgba(255,255,255,0.34)">
            <circle cx="215" cy="106" r="2.6" />
            <circle cx="246" cy="74" r="2.2" />
            <circle cx="294" cy="96" r="2.8" />
            <circle cx="268" cy="128" r="3.4" />
          </g>
        </svg>
      )}

      {backdrop === 'services' && (
        <>
          <svg
            viewBox="0 0 320 156"
            preserveAspectRatio="xMaxYMax slice"
            className="absolute inset-0 h-full w-full"
          >
            {/* Concentric uptime signal arcs */}
            <g fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.25">
              <path d="M 218 156 A 56 56 0 0 1 320 112" />
              <path d="M 192 156 A 84 84 0 0 1 320 82" strokeDasharray="4 4" />
              <path d="M 168 156 A 110 110 0 0 1 320 56" strokeOpacity="0.5" />
            </g>
            {/* Minimal server-rack blade silhouettes */}
            <g transform="translate(220 82)">
              <rect
                x="0"
                y="0"
                width="82"
                height="16"
                rx="4"
                fill="rgba(255,255,255,0.08)"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="1"
              />
              <circle cx="10" cy="8" r="2.2" fill="rgba(255,255,255,0.45)" />
              <line x1="18" y1="8" x2="54" y2="8" stroke="rgba(255,255,255,0.22)" strokeWidth="1.8" strokeLinecap="round" />

              <rect
                x="0"
                y="21"
                width="82"
                height="16"
                rx="4"
                fill="rgba(255,255,255,0.08)"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="1"
              />
              <circle cx="10" cy="29" r="2.2" fill="rgba(255,255,255,0.45)" />
              <line x1="18" y1="29" x2="62" y2="29" stroke="rgba(255,255,255,0.22)" strokeWidth="1.8" strokeLinecap="round" />

              <rect
                x="0"
                y="42"
                width="82"
                height="16"
                rx="4"
                fill="rgba(255,255,255,0.06)"
                stroke="rgba(255,255,255,0.13)"
                strokeWidth="1"
              />
              <circle cx="10" cy="50" r="2.2" fill="rgba(255,255,255,0.32)" />
              <line x1="18" y1="50" x2="46" y2="50" stroke="rgba(255,255,255,0.18)" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          </svg>
          {clampedProgress !== null && (
            <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/14">
              <div
                className="h-full bg-white/75 transition-[width] duration-500"
                style={{ width: `${clampedProgress}%` }}
              />
            </div>
          )}
        </>
      )}

      {backdrop === 'traffic' && (
        <>
          <svg
            viewBox="0 0 320 156"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <g stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="3 5">
              <line x1="0" y1="96" x2="320" y2="96" />
              <line x1="0" y1="122" x2="320" y2="122" />
            </g>
          </svg>
          {hasSparkline && (
            <div className="absolute inset-x-0 bottom-0 opacity-75">
              <TelemetrySparkline chartType={chartType} series={series} bgColor={bgColor} />
            </div>
          )}
        </>
      )}

      {backdrop === 'risk' && (
        <svg
          viewBox="0 0 320 156"
          preserveAspectRatio="xMaxYMax slice"
          className="absolute inset-0 h-full w-full"
        >
          {/* Subtle diagonal security scan lines clipped bottom-right */}
          <g stroke="rgba(255,255,255,0.07)" strokeWidth="1.1">
            <line x1="210" y1="156" x2="320" y2="46" />
            <line x1="232" y1="156" x2="320" y2="68" />
            <line x1="254" y1="156" x2="320" y2="90" />
            <line x1="276" y1="156" x2="320" y2="112" />
          </g>
          {/* Geometric shield silhouette watermark */}
          <g fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" strokeLinejoin="round">
            <path
              d="M268 58 L302 72 V102 C302 126 287 142 268 150 C249 142 234 126 234 102 V72 Z"
              fill="rgba(255,255,255,0.04)"
            />
            <path
              d="M268 70 L292 80 V102 C292 119 281 131 268 138 C255 131 244 119 244 102 V80 Z"
              strokeOpacity="0.6"
              strokeDasharray="3 3"
            />
            <line x1="268" y1="88" x2="268" y2="108" stroke="rgba(255,255,255,0.28)" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="268" cy="117" r="2" fill="rgba(255,255,255,0.34)" stroke="none" />
          </g>
        </svg>
      )}

      {!backdrop && hasSparkline && (
        <div className="absolute inset-x-0 bottom-0 opacity-90">
          <TelemetrySparkline chartType={chartType} series={series} bgColor={bgColor} />
        </div>
      )}
    </div>
  );
}

export function StatCard({
  label,
  value,
  unit,
  delta,
  tone = 'indigo',
  icon = 'Globe',
  hint,
  chartType = 'line-dots',
  backdrop,
  progress,
  series,
  delayMs = 0,
}) {
  const resolvedTone = TONE_ALIAS[tone] || tone;
  const palette = TONE_MAP[resolvedTone] || TONE_MAP.indigo;

  return (
    <article
      className="animate-enter relative flex h-full min-h-[146px] flex-col justify-between overflow-hidden rounded-2xl border p-5 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]"
      style={{
        backgroundColor: palette.bg,
        borderColor: palette.border,
        '--enter-delay': `${delayMs}ms`,
      }}
    >
      <StatCardBackdrop
        backdrop={backdrop}
        chartType={chartType}
        series={series}
        bgColor={palette.bg}
        progress={progress}
      />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12.5px] font-semibold leading-snug text-white/90">
            {label}
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="tabular-nums text-[30px] font-bold leading-none tracking-[-0.03em] text-white">
              {value}
            </span>
            {unit && (
              <span className="text-[13px] font-semibold text-white/90">
                {unit}
              </span>
            )}
          </div>
        </div>

        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/16 text-white backdrop-blur-[2px] dark:bg-white/10 dark:text-white/88">
          <Icon name={icon} size={18} strokeWidth={2} />
        </span>
      </div>

      {(delta || hint) && (
        <div className="relative z-10 mt-auto flex flex-wrap items-center justify-between gap-2 pt-5">
          {delta ? (
            <span className="inline-flex items-center rounded-full border border-white/18 bg-black/22 px-2.5 py-0.5 text-[11px] font-semibold leading-tight text-white backdrop-blur-[4px] dark:border-white/14 dark:bg-black/32 dark:text-white/95">
              {delta}
            </span>
          ) : (
            <span />
          )}
          {hint && (
            <span className="text-xs font-medium text-white/88">
              {hint}
            </span>
          )}
        </div>
      )}
    </article>
  );
}
