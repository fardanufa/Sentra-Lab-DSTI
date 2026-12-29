import { APP_NAME } from '../../utils/constants';
import { BrandMark } from '../atoms';

const SPACE_STARS = [
  { x: 90, y: 110, r: 1.4, o: 0.55 },
  { x: 210, y: 72, r: 1.0, o: 0.4 },
  { x: 340, y: 165, r: 1.3, o: 0.45 },
  { x: 480, y: 85, r: 1.1, o: 0.35 },
  { x: 610, y: 140, r: 1.5, o: 0.5 },
  { x: 740, y: 210, r: 1.1, o: 0.35 },
  { x: 165, y: 390, r: 1.2, o: 0.4 },
  { x: 420, y: 460, r: 1.6, o: 0.55 },
  { x: 670, y: 510, r: 1.2, o: 0.4 },
  { x: 130, y: 690, r: 1.3, o: 0.45 },
  { x: 310, y: 760, r: 1.1, o: 0.35 },
  { x: 590, y: 740, r: 1.4, o: 0.45 },
  { x: 780, y: 660, r: 1.2, o: 0.35 },
];

function SpaceOrbitalScene() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Space-Navy atmospheric glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 22% 24%, rgba(107, 92, 231, 0.3) 0%, rgba(30, 41, 79, 0.55) 42%, rgba(11, 17, 32, 0.98) 80%)',
        }}
      />

      <svg
        viewBox="0 0 900 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        fill="none"
      >
        <defs>
          <radialGradient id="sentraPlanetGrad" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#c4b5fd" />
            <stop offset="45%" stopColor="#6b5ce7" />
            <stop offset="82%" stopColor="#2e256d" />
            <stop offset="100%" stopColor="#0b1120" />
          </radialGradient>
          <radialGradient id="sentraMoonGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.85" />
            <stop offset="65%" stopColor="#1e293b" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#0b1120" stopOpacity="0.95" />
          </radialGradient>
          <linearGradient id="sentraCometGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="0" />
            <stop offset="100%" stopColor="#e0e7ff" stopOpacity="0.65" />
          </linearGradient>
        </defs>

        {SPACE_STARS.map((s, idx) => (
          <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill="#dce3e7" fillOpacity={s.o} />
        ))}

        {/* Shooting telemetry streaks */}
        <line x1="650" y1="90" x2="770" y2="210" stroke="url(#sentraCometGrad)" strokeWidth="1.5" />
        <line x1="120" y1="530" x2="210" y2="620" stroke="url(#sentraCometGrad)" strokeWidth="1.2" />
        <line x1="560" y1="670" x2="640" y2="750" stroke="url(#sentraCometGrad)" strokeWidth="1.1" />

        {/* Main Teal Space Planet (upper-left like reference) */}
        <circle cx="155" cy="185" r="235" fill="url(#sentraPlanetGrad)" opacity="0.92" />
        <ellipse
          cx="175"
          cy="210"
          rx="320"
          ry="74"
          transform="rotate(-18 175 210)"
          stroke="#a78bfa"
          strokeOpacity="0.28"
          strokeWidth="1.4"
        />
        <ellipse
          cx="175"
          cy="210"
          rx="365"
          ry="88"
          transform="rotate(-18 175 210)"
          stroke="#e0e7ff"
          strokeOpacity="0.14"
          strokeWidth="1"
          strokeDasharray="4 8"
        />

        {/* Secondary Deep-Navy Orbital Sphere */}
        <circle cx="515" cy="410" r="82" fill="url(#sentraMoonGrad)" />
        <circle cx="515" cy="410" r="108" stroke="#6b5ce7" strokeOpacity="0.24" strokeWidth="1" strokeDasharray="3 6" />

        {/* Radar signal node */}
        <circle cx="715" cy="310" r="12" stroke="#6b5ce7" strokeOpacity="0.4" strokeWidth="1" />
        <circle cx="715" cy="310" r="3.5" fill="#a78bfa" />
      </svg>

      {/* Smooth edge fade into right / bottom form area */}
      <div
        className="absolute inset-0 hidden lg:block"
        style={{
          background: 'linear-gradient(90deg, transparent 58%, #07121b 100%)',
        }}
      />
      <div
        className="absolute inset-0 lg:hidden"
        style={{
          background: 'linear-gradient(180deg, transparent 35%, #07121b 100%)',
        }}
      />
    </div>
  );
}

export function AuthLayout({ children }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#07121b] text-white lg:flex-row">
      {/* Left / Top Space Artwork Panel */}
      <section className="relative flex min-h-[220px] flex-col justify-between px-6 pt-6 pb-8 sm:min-h-[260px] sm:px-10 lg:min-h-screen lg:w-[56%] lg:p-12">
        <SpaceOrbitalScene />

        {/* Prominent Project / Web Name */}
        <div className="relative z-10 flex items-center gap-3.5">
          <BrandMark size={40} />
          <div>
            <span className="block font-display text-2xl font-extrabold tracking-[-0.025em] text-white sm:text-[28px]">
              {APP_NAME}
            </span>
            <span className="block text-xs font-medium text-slate-300/90 sm:text-[13px]">
              Manajemen Aset Digital &amp; Risiko Siber
            </span>
          </div>
        </div>

        {/* Bottom-left bold statement on desktop */}
        <div className="relative z-10 hidden max-w-md lg:block">
          <p className="font-display text-3xl font-extrabold uppercase leading-[1.1] tracking-[-0.02em] text-white xl:text-[38px]">
            PANTAU ASET &amp;
            <span className="block text-[#a78bfa]">RISIKO SIBER.</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-300/85">
            Platform pemantauan layanan dan penilaian risiko keamanan laboratorium terisolasi.
          </p>
        </div>
      </section>

      {/* Right / Bottom Form Panel */}
      <main className="relative z-10 flex flex-1 flex-col justify-center px-6 pb-10 pt-2 sm:px-10 lg:w-[44%] lg:border-l lg:border-white/8 lg:bg-[#08141e]/95 lg:px-14 lg:py-12">
        <div className="mx-auto w-full max-w-[390px] animate-enter">{children}</div>
      </main>
    </div>
  );
}
