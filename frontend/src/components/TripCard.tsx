'use client';

import { Trip } from '@/types';
import { formatTime, formatShortDate, formatRelativeTime, getStars } from '@/lib/utils';
import { MapPin, Clock, Users, Star } from 'lucide-react';
import Link from 'next/link';

interface TripCardProps {
  trip: Trip;
  onBook?: (trip: Trip) => void;
}

export default function TripCard({ trip, onBook }: TripCardProps) {
  const pct = Math.round(((trip.totalSeats - trip.availableSeats) / trip.totalSeats) * 100);

  return (
    <div className="glass-card p-5 flex flex-col gap-4">
      {/* Header: Direction + Time */}
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="direction-pill text-sm">
            {trip.originCity} ← {trip.destinationCity}
          </span>
          <div className="flex items-center gap-1.5 mt-1" style={{ color: 'var(--text-secondary)' }}>
            <Clock size={14} />
            <span className="text-sm font-medium">{formatTime(trip.departureTime)}</span>
            <span className="text-xs opacity-60">•</span>
            <span className="text-xs">{formatShortDate(trip.departureTime)}</span>
          </div>
        </div>
        <div className="text-left rtl:text-right">
          <div className="text-2xl font-black text-white">{trip.basePrice} JD</div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>للراكب</div>
        </div>
      </div>

      {/* Driver Info */}
      <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(15,22,40,0.6)' }}>
        <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm"
          style={{ background: 'linear-gradient(135deg, #3f5ef8, #6289ff)' }}>
          {trip.driver.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-white truncate">{trip.driver.name}</div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{trip.driver.driverProfile?.carType}</div>
        </div>
        <div className="flex items-center gap-1" style={{ color: '#f59e0b' }}>
          <Star size={12} fill="currentColor" />
          <span className="text-xs font-bold">{trip.driver.driverProfile?.rating?.toFixed(1)}</span>
        </div>
      </div>

      {/* Seats Availability */}
      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
            <Users size={14} />
            <span className="text-sm">{trip.availableSeats} مقعد متاح من {trip.totalSeats}</span>
          </div>
          <span className="text-xs font-semibold" style={{ color: trip.availableSeats === 0 ? 'var(--danger)' : 'var(--success)' }}>
            {trip.availableSeats === 0 ? 'مكتملة' : formatRelativeTime(trip.departureTime)}
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${pct}%`,
              background: pct >= 75 ? 'var(--danger)' : pct >= 50 ? 'var(--warning)' : 'var(--success)',
            }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 mt-1">
        <Link href={`/trips/${trip.id}`} className="flex-1">
          <button className="btn-ghost w-full text-center text-sm py-2.5">
            التفاصيل
          </button>
        </Link>
        {trip.availableSeats > 0 && (
          onBook ? (
            <button
              className="btn-primary flex-1 text-sm py-2.5"
              onClick={() => onBook?.(trip)}
            >
              احجز الآن
            </button>
          ) : (
            <Link href={`/trips/${trip.id}`} className="flex-1">
              <button className="btn-primary w-full text-center text-sm py-2.5">
                احجز الآن
              </button>
            </Link>
          )
        )}
      </div>
    </div>
  );
}
