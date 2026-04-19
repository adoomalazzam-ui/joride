'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import { Booking } from '@/types';
import { MOCK_TRIPS, MOCK_PASSENGER } from '@/lib/mockData';
import { formatTime, formatShortDate, getStatusBadgeClass, getStatusLabel } from '@/lib/utils';
import { MapPin, Clock, Car, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API call to fetch bookings for current passenger
    setTimeout(() => {
      const myBookings: Booking[] = [];
      MOCK_TRIPS.forEach(trip => {
        trip.bookings?.forEach(b => {
          if (b.passengerId === MOCK_PASSENGER.id) {
            myBookings.push({ ...b, trip });
          }
        });
      });
      setBookings(myBookings);
      setLoading(false);
    }, 500);
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar role="PASSENGER" />
      <div className="max-w-3xl mx-auto px-4 py-8">
        
        <div className="mb-8 animate-fade-in-up">
          <h1 className="text-3xl font-black text-white mb-2">حجوزاتي</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            تتبع رحلاتك القادمة ومواعيد الالتقاط الخاصة بك
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map(i => (
              <div key={i} className="glass-card p-6 h-32 animate-pulse">
                <div className="skeleton h-4 w-1/3 mb-4" />
                <div className="skeleton h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="glass-card p-12 text-center animate-fade-in-up">
            <div className="text-5xl mb-4">🎫</div>
            <h2 className="text-xl font-bold text-white mb-2">لا توجد حجوزات حالياً</h2>
            <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
              ابدأ بالبحث عن رحلة أو اطلب رحلة جديدة
            </p>
            <Link href="/">
              <button className="btn-primary">استكشف الرحلات</button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4 stagger">
            {bookings.map((booking) => (
              <Link key={booking.id} href={`/trips/${booking.tripId}`}>
                <div className="glass-card p-5 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex flex-col gap-1">
                      <div className="direction-pill text-xs">
                        {booking.trip?.originCity} ← {booking.trip?.destinationCity}
                      </div>
                      <div className="flex items-center gap-2 mt-1" style={{ color: 'var(--text-secondary)' }}>
                        <Clock size={14} />
                        <span className="text-sm font-bold">{formatTime(booking.trip?.departureTime || '')}</span>
                        <span className="text-xs opacity-50 px-1">•</span>
                        <span className="text-xs">{formatShortDate(booking.trip?.departureTime || '')}</span>
                      </div>
                    </div>
                    <span className={getStatusBadgeClass(booking.trip?.status || 'SCHEDULED')}>
                      {getStatusLabel(booking.trip?.status || 'SCHEDULED')}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl mb-4" style={{ background: 'rgba(15,22,40,0.6)' }}>
                    <div className="flex items-start gap-2.5">
                      <div className="mt-1 w-2 h-2 rounded-full flex-shrink-0" style={{ background: 'var(--success)' }} />
                      <div>
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>موقع الالتقاط</div>
                        <div className="text-sm text-white truncate max-w-[200px]">
                          {booking.pickupAddress}
                        </div>
                      </div>
                    </div>
                    {booking.estimatedPickupTime && (
                      <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)' }}>
                        <Clock size={14} className="text-success" />
                        <div className="text-xs font-bold text-success">
                          موعد التقاطك: {formatTime(booking.estimatedPickupTime)}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                    <div className="flex items-center gap-2">
                       <div className="w-8 h-8 rounded-full flex items-center justify-center bg-brand-500 text-white font-bold text-xs">
                          {booking.trip?.driver.name.charAt(0)}
                       </div>
                       <span className="text-sm font-medium text-white">{booking.trip?.driver.name}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-brand-400 font-bold">
                       عرض التفاصيل <ChevronRight size={14} />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
