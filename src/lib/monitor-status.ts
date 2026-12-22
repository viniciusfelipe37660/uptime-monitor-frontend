export type MonitorState = 'pending' | 'stale' | 'up' | 'down';

interface LatestCheck {
  isUp: boolean;
  checkedAt: string;
}

const STALE_MARGIN_MS = 2 * 60_000;

/**
 * State of a monitor from its latest check. "stale" means the worker has
 * missed two checks in a row, so the last result says nothing about now.
 */
export function getMonitorState(
  lastCheck: LatestCheck | null | undefined,
  intervalSeconds: number,
  now = Date.now(),
): MonitorState {
  if (!lastCheck) return 'pending';
  const age = now - new Date(lastCheck.checkedAt).getTime();
  if (age > intervalSeconds * 2 * 1000 + STALE_MARGIN_MS) return 'stale';
  return lastCheck.isUp ? 'up' : 'down';
}

export const MONITOR_STATE: Record<
  MonitorState,
  { label: string; dot: string; badge: string }
> = {
  up: {
    label: 'Operacional',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-100 text-emerald-700',
  },
  down: {
    label: 'Indisponível',
    dot: 'bg-red-500',
    badge: 'bg-red-100 text-red-700',
  },
  stale: {
    label: 'Sem dados recentes',
    dot: 'bg-amber-400',
    badge: 'bg-amber-100 text-amber-800',
  },
  pending: {
    label: 'Aguardando primeira checagem',
    dot: 'bg-zinc-300',
    badge: 'bg-zinc-100 text-zinc-600',
  },
};
