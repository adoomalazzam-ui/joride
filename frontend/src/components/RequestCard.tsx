'use client';

import { RideRequest } from '@/types';
import { formatTime, formatShortDate, getStatusBadgeClass, getStatusLabel } from '@/lib/utils';
import { MapPin, Clock, Users } from 'lucide-react';

interface RequestCardProps {
  request: RideRequest;
  isDriver?: boolean;
  onAccept?: (request: RideRequest) => void;
  onReject?: (request: RideRequest) => void;
}

export default function RequestCard({
  request,
  isDriver = false,
  onAccept,
  onReject,
}: RequestCardProps) {
  return (
    <div className="glass-card p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1.5">
          <span className="direction-pill text-xs">
            {request.originCity} ← {request.destCity}
          </span>
          <div className="flex items-center gap-2 mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            <Clock size={13} />
            <span className="text-sm">{formatTime(request.requestedTime)}</span>
            <span className="opacity-40">•</span>
            <span className="text-xs">{formatShortDate(request.requestedTime)}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className={getStatusBadgeClass(request.status)}>
            {getStatusLabel(request.status)}
          </span>
          <div className="flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
            <Users size={12} />
            <span className="text-xs">{request.seats} مقعد</span>
          </div>
        </div>
      </div>

      {/* Passenger Name (for driver view) */}
      {isDriver && request.passenger && (
        <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(15,22,40,0.6)' }}>
          <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-sm"
            style={{ background: 'linear-gradient(135deg, #3f5ef8, #6289ff)' }}>
            {request.passenger.name.charAt(0)}
          </div>
          <div>
            <div className="font-semibold text-sm text-white">{request.passenger.name}</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{request.passenger.phone}</div>
          </div>
        </div>
      )}

      {/* Pickup / Dropoff */}
      <div className="flex flex-col gap-2">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 w-2 h-2 rounded-full flex-shrink-0" style={{ background: 'var(--success)' }} />
          <div>
            <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>نقطة الالتقاط</div>
            <div className="text-sm text-white">{request.pickupAddress || `${request.pickupLat.toFixed(4)}, ${request.pickupLng.toFixed(4)}`}</div>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 w-2 h-2 rounded-full flex-shrink-0" style={{ background: 'var(--danger)' }} />
          <div>
            <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>نقطة التوصيل</div>
            <div className="text-sm text-white">{request.dropoffAddress || `${request.dropoffLat.toFixed(4)}, ${request.dropoffLng.toFixed(4)}`}</div>
          </div>
        </div>
      </div>

      {/* Driver Actions */}
      {isDriver && request.status === 'PENDING' && (
        <div className="flex gap-2 pt-1">
          <button
            className="btn-success flex-1 py-2.5"
            onClick={() => onAccept?.(request)}
          >
            ✓ قبول
          </button>
          <button
            className="btn-danger flex-1 py-2.5"
            onClick={() => onReject?.(request)}
          >
            ✕ رفض
          </button>
        </div>
      )}
    </div>
  );
}
