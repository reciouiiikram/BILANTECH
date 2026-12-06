export const severityColors = {
  normal: {
    badge: 'bg-emerald-50 text-emerald-700',
    border: 'border-emerald-300',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    dot: 'bg-emerald-500',
  },
  abnormal: {
    badge: 'bg-amber-50 text-amber-700',
    border: 'border-amber-300',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    dot: 'bg-amber-500',
  },
  critical: {
    badge: 'bg-rose-50 text-rose-700',
    border: 'border-rose-300',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    dot: 'bg-rose-500',
  },
} as const;
