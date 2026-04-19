/**
 * Format a date string as Arabic time (HH:MM ص/م)
 */
export function formatTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleTimeString('ar-JO', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Format a date string as Arabic date
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('ar-JO', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format a date string as short date (dd/mm)
 */
export function formatShortDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('ar-JO', {
    day: '2-digit',
    month: '2-digit',
  });
}

/**
 * Get relative time (e.g. "بعد 3 ساعات")
 */
export function formatRelativeTime(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = date.getTime() - now.getTime();
  const diffMins = Math.round(diffMs / 60000);

  if (diffMins < 0) return 'مضى';
  if (diffMins < 60) return `بعد ${diffMins} دقيقة`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `بعد ${diffHours} ساعة`;
  const diffDays = Math.floor(diffHours / 24);
  return `بعد ${diffDays} يوم`;
}

/**
 * Get star rating display
 */
export function getStars(rating: number): string {
  const full = Math.floor(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

/**
 * Get trip direction label
 */
export function getTripDirection(origin: string, destination: string): string {
  return `${origin} → ${destination}`;
}

/**
 * Return badge class based on request status
 */
export function getStatusBadgeClass(status: string): string {
  switch (status) {
    case 'PENDING':   return 'badge-warning';
    case 'ACCEPTED':  return 'badge-success';
    case 'REJECTED':  return 'badge-danger';
    case 'SCHEDULED': return 'badge-blue';
    case 'ACTIVE':    return 'badge-success';
    case 'CANCELLED': return 'badge-danger';
    default:          return 'badge-blue';
  }
}

/**
 * Return Arabic label for status
 */
export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING:   'قيد الانتظار',
    ACCEPTED:  'مقبول',
    REJECTED:  'مرفوض',
    CANCELLED: 'ملغي',
    SCHEDULED: 'مجدول',
    ACTIVE:    'نشط',
    COMPLETED: 'مكتمل',
  };
  return labels[status] || status;
}

/**
 * Haversine distance calculation (also available on frontend for map display)
 */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
