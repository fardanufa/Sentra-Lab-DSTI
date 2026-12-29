import { DATA_ORIGIN_META } from '../../utils/constants';
import { Badge } from './Badge';

export function DataOriginBadge({ origin, className = '' }) {
  const meta = DATA_ORIGIN_META[origin];
  if (!meta) return null;
  return (
    <Badge
      tone={meta.tone}
      title={meta.description}
      className={`font-mono text-[10px] ${className}`}
    >
      {meta.label}
    </Badge>
  );
}
