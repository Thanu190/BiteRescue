export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatTimeOnly(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.round(diffMs / 60000);

  if (Math.abs(diffMins) < 1) return 'Just now';
  if (diffMins > 0) {
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.round(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.round(diffHours / 24);
    return `${diffDays}d ago`;
  }
  const absMins = Math.abs(diffMins);
  if (absMins < 60) return `In ${absMins}m`;
  const absHours = Math.round(absMins / 60);
  if (absHours < 24) return `In ${absHours}h`;
  return `In ${Math.round(absHours / 24)}d`;
}

export function isExpiringSoon(expiryIso, hoursThreshold = 4) {
  if (!expiryIso) return false;
  const expiry = new Date(expiryIso).getTime();
  const now = Date.now();
  const diff = expiry - now;
  return diff > 0 && diff <= hoursThreshold * 60 * 60 * 1000;
}

export function isExpired(expiryIso) {
  if (!expiryIso) return false;
  return new Date(expiryIso).getTime() <= Date.now();
}

export function toDatetimeLocalValue(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

export function formatQuantity(quantity, unit) {
  if (quantity === undefined || quantity === null) return '—';
  return `${quantity} ${unit || ''}`.trim();
}
