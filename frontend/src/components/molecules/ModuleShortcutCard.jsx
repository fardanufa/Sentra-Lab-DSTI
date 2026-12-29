import { Link } from 'react-router-dom';
import { Icon } from '../atoms';

export function ModuleShortcutCard({ to, icon, title, description }) {
  return (
    <Link
      to={to}
      className="group flex h-full items-start justify-between gap-3 bg-surface-card px-5 py-[18px] transition-colors duration-150 hover:bg-surface-elevated/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500/60"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-elevated text-ink-secondary transition-colors duration-150 group-hover:border-teal-100 group-hover:bg-teal-50 group-hover:text-teal-700">
          <Icon name={icon} size={16} strokeWidth={1.65} />
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-medium leading-snug tracking-[-0.01em] text-ink">
            {title}
          </p>
          <p className="mt-1 text-[12px] leading-snug text-ink-muted">
            {description}
          </p>
        </div>
      </div>

      <Icon
        name="ArrowUpRight"
        size={15}
        strokeWidth={1.65}
        className="mt-1 shrink-0 text-ink-muted transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal-700"
      />
    </Link>
  );
}
