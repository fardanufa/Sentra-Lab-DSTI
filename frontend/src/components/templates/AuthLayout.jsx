import { APP_ENV_LABEL, APP_NAME } from '../../utils/constants';
import { Icon } from '../atoms';

export function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-surface-app lg:grid-cols-[minmax(360px,42%)_1fr]">
      <section className="hidden flex-col justify-between bg-navy-900 p-10 text-white lg:flex">
        <div className="flex items-center gap-2.5">
          <Icon name="Shield" size={20} className="text-teal-500" strokeWidth={2} />
          <span className="text-sm font-semibold tracking-wider">{APP_NAME}</span>
        </div>

        <div className="max-w-md space-y-4">
          <span className="inline-flex rounded border border-navy-700 bg-navy-800 px-2.5 py-1 font-mono text-[11px] text-slate-200">
            {APP_ENV_LABEL}
          </span>
          <h1 className="text-3xl font-semibold leading-tight text-white">
            Sistem Manajemen Aset Digital dan Risiko Keamanan Siber
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Platform pemantauan aset, log layanan, dan skor risiko berbasis virtual machine dummy
            di jaringan laboratorium terisolasi.
          </p>
        </div>

        <div className="border-t border-navy-800 pt-5 text-xs text-slate-400">
          Seluruh data berlabel <span className="font-mono text-slate-200">OBSERVED_LAB</span>,{' '}
          <span className="font-mono text-slate-200">SYNTHETIC</span>, atau{' '}
          <span className="font-mono text-slate-200">DERIVED_LAB</span>. Tidak terhubung ke server
          produksi.
        </div>
      </section>

      <main className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md rounded-lg border border-line bg-surface-card p-7 sm:p-8">
          <div className="mb-6 flex items-center gap-2 lg:hidden">
            <Icon name="Shield" size={18} className="text-teal-600" strokeWidth={2} />
            <span className="text-sm font-semibold tracking-wider text-ink">{APP_NAME}</span>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
