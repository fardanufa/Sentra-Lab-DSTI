import { APP_ENV_LABEL, APP_NAME } from '../../utils/constants';

const SPACE_STARS = [
  { x: 110, y: 120, r: 1.3, o: 0.45 },
  { x: 240, y: 80, r: 1.0, o: 0.35 },
  { x: 380, y: 190, r: 1.4, o: 0.4 },
  { x: 520, y: 65, r: 1.1, o: 0.3 },
  { x: 1320, y: 110, r: 1.4, o: 0.45 },
  { x: 1470, y: 220, r: 1.1, o: 0.35 },
  { x: 1190, y: 740, r: 1.3, o: 0.4 },
  { x: 1430, y: 810, r: 1.5, o: 0.45 },
  { x: 180, y: 760, r: 1.2, o: 0.35 },
  { x: 340, y: 830, r: 1.0, o: 0.3 },
  { x: 960, y: 95, r: 1.2, o: 0.35 },
  { x: 640, y: 835, r: 1.1, o: 0.3 },
];

const RADAR_BLIPS = [
  { cx: 1030, cy: 295, r: 4, ring: 11 },
  { cx: 470, cy: 610, r: 3.5, ring: 9 },
  { cx: 1140, cy: 635, r: 3, ring: 8 },
  { cx: 560, cy: 240, r: 3, ring: 8 },
];

function SpaceRadarBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden bg-[#07121b]"
      aria-hidden="true"
    >
      {/* Deep-space navy & teal atmospheric depth (no purple/neon) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 78% 22%, rgba(13, 122, 114, 0.22) 0%, rgba(17, 36, 50, 0.45) 38%, rgba(7, 18, 27, 0.96) 76%), radial-gradient(circle at 18% 82%, rgba(20, 147, 138, 0.16) 0%, transparent 52%)',
        }}
      />

      {/* Fine orbital coordinate grid */}
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(220, 227, 231, 0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(220, 227, 231, 0.45) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />

      {/* Space Radar Rings, Sweep & Telemetry Blips */}
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        fill="none"
      >
        <defs>
          <radialGradient id="spaceRadarSweepGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#14938a" stopOpacity="0.26" />
            <stop offset="65%" stopColor="#0d7a72" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#0d7a72" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Starfield */}
        {SPACE_STARS.map((s, idx) => (
          <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill="#dce3e7" fillOpacity={s.o} />
        ))}

        {/* Concentric orbital radar circles centered behind the auth frame */}
        <g transform="translate(800 450)">
          <circle r="170" stroke="#14938a" strokeOpacity="0.22" strokeWidth="1" />
          <circle
            r="270"
            stroke="#14938a"
            strokeOpacity="0.28"
            strokeWidth="1"
            strokeDasharray="4 7"
          />
          <circle r="380" stroke="#dce3e7" strokeOpacity="0.12" strokeWidth="1" />
          <circle
            r="500"
            stroke="#14938a"
            strokeOpacity="0.22"
            strokeWidth="1"
            strokeDasharray="2 8"
          />
          <circle r="630" stroke="#dce3e7" strokeOpacity="0.09" strokeWidth="1" />
          <circle r="760" stroke="#14938a" strokeOpacity="0.14" strokeWidth="1" />

          {/* Azimuth crosshairs & orbital diagonals */}
          <line x1="-780" y1="0" x2="780" y2="0" stroke="#14938a" strokeOpacity="0.16" strokeWidth="1" />
          <line x1="0" y1="-480" x2="0" y2="480" stroke="#14938a" strokeOpacity="0.16" strokeWidth="1" />
          <line
            x1="-540"
            y1="-540"
            x2="540"
            y2="540"
            stroke="#dce3e7"
            strokeOpacity="0.07"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
          <line
            x1="540"
            y1="-540"
            x2="-540"
            y2="540"
            stroke="#dce3e7"
            strokeOpacity="0.07"
            strokeWidth="1"
            strokeDasharray="4 8"
          />

          {/* Animated radar sweep sector */}
          <g className="animate-radar-sweep">
            <path
              d="M 0 0 L 0 -620 A 620 620 0 0 1 438 -438 Z"
              fill="url(#spaceRadarSweepGrad)"
            />
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="-620"
              stroke="#5fd1c7"
              strokeOpacity="0.38"
              strokeWidth="1.25"
            />
          </g>
        </g>

        {/* Orbital satellite / node blips */}
        {RADAR_BLIPS.map((b, idx) => (
          <g key={idx}>
            <circle cx={b.cx} cy={b.cy} r={b.ring} stroke="#14938a" strokeOpacity="0.35" strokeWidth="1" />
            <circle cx={b.cx} cy={b.cy} r={b.r} fill="#5fd1c7" fillOpacity="0.85" />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function AuthLayout({ children }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-8 text-ink sm:px-6">
      <SpaceRadarBackdrop />

      <main className="relative z-10 w-full max-w-[456px]">
        {/* Soft framed outer bezel matching reference structure */}
        <div className="animate-enter rounded-[20px] border border-white/15 bg-[#e9eff2] p-3 shadow-[0_28px_70px_-18px_rgba(3,10,18,0.72)] sm:p-4">
          <div className="rounded-[14px] border border-line bg-surface-card p-6 shadow-[0_2px_10px_rgba(17,36,50,0.05)] sm:p-8">
            {children}
          </div>
        </div>
      </main>

      <footer className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-[11.5px] font-medium text-slate-400/85">
        <span className="font-semibold text-slate-300">{APP_NAME}</span>
        <span aria-hidden="true">·</span>
        <span>{APP_ENV_LABEL}</span>
        <span aria-hidden="true">·</span>
        <span>Observasi Lab · Simulasi Lab · Kalkulasi Sistem</span>
      </footer>
    </div>
  );
}
