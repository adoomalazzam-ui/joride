'use client';

import { Booking } from '@/types';
import { formatTime } from '@/lib/utils';
import { Clock, MapPin, Navigation } from 'lucide-react';

interface RouteTimelineProps {
  bookings: Booking[];
  driverName: string;
}

export default function RouteTimeline({ bookings, driverName }: RouteTimelineProps) {
  const sorted = [...bookings].sort((a, b) => (a.stopOrder ?? 99) - (b.stopOrder ?? 99));

  return (
    <div className="flex flex-col gap-0">
      {/* Driver start */}
      <div className="flex items-start gap-3">
        <div className="flex flex-col items-center">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #3f5ef8, #6289ff)' }}>
            <Navigation size={14} />
          </div>
          {sorted.length > 0 && (
            <div className="w-0.5 h-8 mt-1" style={{ background: 'var(--border)' }} />
          )}
        </div>
        <div className="pb-6 pt-1">
          <div className="font-semibold text-sm text-white">{driverName}</div>
          <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>نقطة انطلاق السائق</div>
        </div>
      </div>

      {/* Passenger stops */}
      {sorted.map((booking, i) => {
        const isLast = i === sorted.length - 1;
        return (
          <div key={booking.id} className="flex items-start gap-3">
            <div className="flex flex-col items-center">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0 border-2"
                style={{
                  background: 'rgba(34,197,94,0.15)',
                  borderColor: '#22c55e',
                  color: '#22c55e',
                }}
              >
                {booking.stopOrder}
              </div>
              {!isLast && (
                <div className="w-0.5 h-8 mt-1" style={{ background: 'var(--border)' }} />
              )}
            </div>
            <div className={`pb-6 pt-1 flex-1 ${isLast ? '' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="font-semibold text-sm text-white">
                    {booking.passenger?.name || 'راكب'}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    <MapPin size={11} />
                    <span className="text-xs">{booking.pickupAddress || `${booking.pickupLat?.toFixed(3)}, ${booking.pickupLng?.toFixed(3)}`}</span>
                  </div>
                </div>
                {booking.estimatedPickupTime && (
                  <div
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-sm flex-shrink-0"
                    style={{
                      background: 'rgba(34,197,94,0.12)',
                      border: '1px solid rgba(34,197,94,0.35)',
                      color: '#22c55e',
                    }}
                  >
                    <Clock size={12} />
                    {formatTime(booking.estimatedPickupTime)}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
