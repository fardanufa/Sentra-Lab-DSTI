import { useId } from 'react';
import { DataOriginBadge, Icon } from '../atoms';

const TONE_MAP = {
  indigo: {
    cardStyle: {
      background: 'linear-gradient(135deg, #5e5ce6 0%, #4b49c6 100%)',
    },
    borderClass: 'border-[#4543b8]',
    textClass: 'text-white',
    mutedTextClass: 'text-white/85',
    iconWrap: 'border-white/25 bg-white/15 text-white',
    badgeSurface: 'on-dark',
    strokeColor: 'rgba(255, 255, 255, 0.72)',
    dotFill: '#5452d6',
    areaTopColor: 'rgba(255, 255, 255, 0.32)',
    areaBottomColor: 'rgba(255, 255, 255, 0.06)',
    barColor: 'rgba(255, 255, 255, 0.28)',
    barPeakColor: 'rgba(255, 255, 255, 0.5)',
  },
  blue: {
    cardStyle: {
      background: 'linear-gradient(135deg, #2585e8 0%, #1769c7 100%)',
    },
    borderClass: 'border-[#155fb4]',
    textClass: 'text-white',
    mutedTextClass: 'text-white/85',
    iconWrap: 'border-white/25 bg-white/15 text-white',
    badgeSurface: 'on-dark',
    strokeColor: 'rgba(255, 255, 255, 0.74)',
    dotFill: '#1d75d6',
    areaTopColor: 'rgba(255, 255, 255, 0.32)',
    areaBottomColor: 'rgba(255, 255, 255, 0.06)',
    barColor: 'rgba(255, 255, 255, 0.28)',
    barPeakColor: 'rgba(255, 255, 255, 0.5)',
  },
  amber: {
    cardStyle: {
      background: 'linear-gradient(135deg, #f5b82e 0%, #e49e12 100%)',
    },
    borderClass: 'border-[#d4910c]',
    textClass: 'text-[#231a05]',
    mutedTextClass: 'text-[#231a05]/80',
    iconWrap: 'border-[#231a05]/18 bg-[#231a05]/10 text-[#231a05]',
    badgeSurface: 'on-amber',
    strokeColor: 'rgba(255, 255, 255, 0.78)',
    dotFill: '#eaa61a',
    areaTopColor: 'rgba(255, 255, 255, 0.36)',
    areaBottomColor: 'rgba(255, 255, 255, 0.08)',
    barColor: 'rgba(35, 26, 5, 0.18)',
    barPeakColor: 'rgba(35, 26, 5, 0.32)',
  },
  coral: {
    cardStyle: {
      background: 'linear-gradient(135deg, #df5050 0%, #c63939 100%)',
    },
    borderClass: 'border-[#b53232]',
    textClass: 'text-white',
    mutedTextClass: 'text-white/85',
    iconWrap: 'border-white/25 bg-white/15 text-white',
    badgeSurface: 'on-dark',
    strokeColor: 'rgba(255, 255, 255, 0.74)',
    dotFill: '#d14343',
    areaTopColor: 'rgba(255, 255, 255, 0.32)',
    areaBottomColor: 'rgba(255, 255, 255, 0.06)',
    barColor: 'rgba(255, 255, 255, 0.25)',
    barPeakColor: 'rgba(255, 255, 255, 0.45)',
  },
};

const TONE_ALIAS = {
  navy: 'indigo',
  teal: 'blue',
  critical: 'coral',
};

const DEFAULT_SERIES = {
  'line-dots': [48, 40, 62, 60, 42, 30, 36, 26],
  'smooth-dots': [22, 34, 29, 44, 58, 46, 52],
  area: [24, 42, 38, 72, 60, 88, 64, 78, 56, 68],
  bars: [58, 72, 44, 66, 38, 78, 52, 86, 62, 74, 48, 82, 54, 68],
};

function buildCoords(values, width, height, padX, padTop, padBottom) {
  const safeValues = values.length >= 2 ? values : [0, ...values, 0];
  const min = Math.min(...safeValues);
  const max = Math.max(...safeValues);
  const span = max - min || 1;
  const usableW = width - padX * 2;
  const usableH = height - padTop - padBottom;

  return safeValues.map((val, idx) => {
    const x = padX + (idx / (safeValues.length - 1)) * usableW;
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

function TelemetrySparkline({ chartType, series, palette }) {
  const gradientId = useId();
  const data = series?.length >= 2 ? series : DEFAULT_SERIES[chartType] || DEFAULT_SERIES['line-dots'];

  if (chartType === 'bars') {
    const width = 260;
    const height = 54;
    const max = Math.max(...data, 1);
    const gap = 5;
    const barW = (width - gap * (data.length - 1)) / data.length;

    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="block h-13 w-full"
        aria-hidden="true"
      >
        {data.map((val, idx) => {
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
              fill={isPeak ? palette.barPeakColor : palette.barColor}
            />
          );
        })}
      </svg>
    );
  }

  if (chartType === 'area') {
    const width = 260;
    const height = 56;
    const points = buildCoords(data, width, height, 0, 10, 6);
    const linePath = buildSmoothPath(points);
    const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="block h-14 w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.areaTopColor} />
            <stop offset="100%" stopColor={palette.areaBottomColor} />
          </linearGradient>
        </defs>
        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={palette.strokeColor}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  const width = 280;
  const height = 54;
  const points = buildCoords(data, width, height, 10, 10, 10);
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
        stroke={palette.strokeColor}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {points.map((pt, idx) => (
        <circle
          key={idx}
          cx={pt.x}
          cy={pt.y}
          r="3.2"
          fill={palette.dotFill}
          stroke="rgba(255, 255, 255, 0.88)"
          strokeWidth="1.5"
        />
      ))}
    </svg>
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
  origin,
  chartType = 'line-dots',
  series,
  delayMs = 0,
}) {
  const resolvedTone = TONE_ALIAS[tone] || tone;
  const palette = TONE_MAP[resolvedTone] || TONE_MAP.indigo;
  const hasFullBleedSparkline = chartType === 'area' || chartType === 'bars';

  return (
    <article
      className={`animate-enter relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border shadow-[0_6px_18px_-8px_rgba(17,36,50,0.32)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_26px_-10px_rgba(17,36,50,0.38)] ${palette.borderClass} ${palette.textClass}`}
      style={{
        ...palette.cardStyle,
        '--enter-delay': `${delayMs}ms`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/15"
        aria-hidden="true"
      />

      <div className="relative z-10 px-5 pt-5 pb-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="tabular-nums text-[30px] font-bold leading-none tracking-[-0.03em]">
                {value}
              </span>
              {unit && (
                <span className={`text-[13.5px] font-semibold ${palette.mutedTextClass}`}>
                  {unit}
                </span>
              )}
              {delta && (
                <span className={`text-[12.5px] font-semibold ${palette.mutedTextClass}`}>
                  ({delta})
                </span>
              )}
            </div>

            <p className={`mt-1.5 text-[13.5px] font-semibold leading-snug ${palette.mutedTextClass}`}>
              {label}
            </p>
          </div>

          <span
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${palette.iconWrap}`}
          >
            <Icon name={icon} size={18} strokeWidth={2} />
          </span>
        </div>

        {(origin || hint) && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {origin && <DataOriginBadge origin={origin} surface={palette.badgeSurface} />}
            {hint && (
              <span className={`text-[11.5px] font-medium ${palette.mutedTextClass}`}>
                {hint}
              </span>
            )}
          </div>
        )}
      </div>

      <div className={`relative z-10 mt-2 ${hasFullBleedSparkline ? 'px-0 pt-1' : 'px-3 pb-2'}`}>
        <TelemetrySparkline chartType={chartType} series={series} palette={palette} />
      </div>
    </article>
  );
}
