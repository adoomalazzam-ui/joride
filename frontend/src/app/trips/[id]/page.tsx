'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import MockMap from '@/components/MockMap';
import RouteTimeline from '@/components/RouteTimeline';
import { Trip } from '@/types';
import { MOCK_TRIPS, MOCK_PASSENGER } from '@/lib/mockData';
import { formatTime, formatDate, getStars } from '@/lib/utils';
import { Star, Users, Clock, MapPin, Phone, Car, ChevronUp, ChevronDown } from 'lucide-react';

export default function TripDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [booking, setBooking] = useState({
    seats: 1,
    pickupLat: 0,
    pickupLng: 0,
    pickupAddress: '',
    dropoffLat: 0,
    dropoffLng: 0,
    dropoffAddress: '',
  });
  const [step, setStep] = useState<'info' | 'pickup' | 'dropoff' | 'confirm' | 'done'>('info');

  useEffect(() => {
    const found = MOCK_TRIPS.find((t) => t.id === id);
    setTimeout(() => {
      setTrip(found || null);
      setLoading(false);
    }, 300);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
          <div className="skeleton h-8 w-48 rounded-xl" />
          <div className="skeleton h-64 rounded-2xl" />
          <div className="skeleton h-48 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <div className="text-5xl mb-4">🚫</div>
          <p className="text-white text-xl font-bold">الرحلة غير موجودة</p>
          <button className="btn-ghost mt-4" onClick={() => router.push('/')}>العودة للرئيسية</button>
        </div>
      </div>
    );
  }

  const mapPoints = [
    trip.startLat && trip.startLng
      ? { lat: trip.startLat, lng: trip.startLng, type: 'driver' as const, label: 'السائق' }
      : null,
    ...(trip.bookings?.map((b, i) => ({
      lat: b.pickupLat,
      lng: b.pickupLng,
      type: 'stop' as const,
      label: String(b.stopOrder ?? i + 1),
    })) ?? []),
  ].filter(Boolean) as any[];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">

        {/* Trip Header */}
        <div className="animate-fade-in-up">
          <div className="direction-pill text-sm mb-3">
            {trip.originCity} ← {trip.destinationCity}
          </div>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-3xl font-black text-white">
                <Clock size={22} style={{ color: '#3f5ef8' }} />
                {formatTime(trip.departureTime)}
              </div>
              <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                {formatDate(trip.departureTime)}
              </p>
            </div>
            <div className="text-left rtl:text-right">
              <div className="text-2xl font-black text-white">{trip.basePrice} JD</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>للراكب</div>
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="animate-fade-in-up">
          <MockMap points={mapPoints} height="260px" showRoute />
        </div>

        {/* Driver Card */}
        <div className="glass-card p-5 animate-fade-in-up">
          <h3 className="font-bold text-white mb-4 flex items-center gap-2">
            <Car size={16} style={{ color: '#3f5ef8' }} /> معلومات السائق
          </h3>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black text-white flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #3f5ef8, #6289ff)' }}>
              {trip.driver.name.charAt(0)}
            </div>
            <div className="flex-1">
              <div className="font-bold text-lg text-white">{trip.driver.name}</div>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <div className="flex items-center gap-1" style={{ color: '#f59e0b' }}>
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={12}
                      fill={i < Math.round(trip.driver.driverProfile?.rating ?? 4.5) ? 'currentColor' : 'none'}
                    />
                  ))}
                  <span className="text-xs font-bold ms-1 text-white">
                    {trip.driver.driverProfile?.rating?.toFixed(1)}
                  </span>
                </div>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {trip.driver.driverProfile?.carType}
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-1.5 text-sm font-medium"
                style={{ color: '#6289ff' }}>
                <Phone size={13} />
                {trip.driver.phone}
              </div>
            </div>
            <div className="text-left rtl:text-right">
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>لوحة السيارة</div>
              <div className="font-bold text-white mt-1 text-sm">{trip.driver.driverProfile?.carPlate}</div>
              <div className="flex items-center gap-1.5 mt-2">
                <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--success)' }} />
                <span className="text-xs" style={{ color: 'var(--success)' }}>
                  {trip.availableSeats} متاح
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Route Timeline (Pickup Orders & ETAs) */}
        {trip.bookings && trip.bookings.length > 0 && (
          <div className="glass-card p-5 animate-fade-in-up">
            <button
              className="w-full flex items-center justify-between text-right"
              onClick={() => setExpanded(!expanded)}
            >
              <h3 className="font-bold text-white flex items-center gap-2">
                <Clock size={16} style={{ color: '#22c55e' }} />
                مواقيت الالتقاط ({trip.bookings.length} راكب)
              </h3>
              {expanded ? <ChevronUp size={16} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />}
            </button>
            {expanded && (
              <div className="mt-4">
                <RouteTimeline bookings={trip.bookings} driverName={trip.driver.name} />
              </div>
            )}
          </div>
        )}

        {/* Booking Section */}
        {trip.availableSeats > 0 && step !== 'done' && (
          <div className="glass-card p-5 animate-fade-in-up">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <MapPin size={16} style={{ color: '#3f5ef8' }} /> احجز مقعداً
            </h3>

            {step === 'info' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>عدد المقاعد</label>
                  <div className="flex items-center gap-3">
                    {[1, 2, 3].map((n) => (
                      <button
                        key={n}
                        onClick={() => setBooking((b) => ({ ...b, seats: n }))}
                        className="w-12 h-12 rounded-xl font-bold text-sm transition-all"
                        style={{
                          background: booking.seats === n
                            ? 'linear-gradient(135deg, #3f5ef8, #6289ff)'
                            : 'rgba(15,22,40,0.8)',
                          color: booking.seats === n ? 'white' : 'var(--text-secondary)',
                          border: `1px solid ${booking.seats === n ? '#3f5ef8' : 'var(--border)'}`,
                        }}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
                <button className="btn-primary w-full py-3" onClick={() => setStep('pickup')}>
                  اختيار موقع الالتقاط
                </button>
              </div>
            )}

            {step === 'pickup' && (
              <div className="space-y-3">
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  انقر على موقعك في الخريطة
                </p>
                <MockMap
                  height="220px"
                  clickable
                  selectedLat={booking.pickupLat || undefined}
                  selectedLng={booking.pickupLng || undefined}
                  onPickLocation={(lat, lng) => {
                    setBooking((b) => ({
                      ...b,
                      pickupLat: lat,
                      pickupLng: lng,
                      pickupAddress: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
                    }));
                  }}
                />
                {booking.pickupLat > 0 && (
                  <div className="flex items-center gap-2 p-3 rounded-xl text-sm"
                    style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', color: '#22c55e' }}>
                    <MapPin size={13} />
                    <span>تم اختيار: {booking.pickupAddress}</span>
                  </div>
                )}
                <div className="flex gap-2">
                  <button className="btn-ghost flex-1" onClick={() => setStep('info')}>رجوع</button>
                  <button
                    className="btn-primary flex-1"
                    disabled={!booking.pickupLat}
                    onClick={() => setStep('dropoff')}
                    style={{ opacity: booking.pickupLat ? 1 : 0.5 }}
                  >
                    التالي: موقع التوصيل
                  </button>
                </div>
              </div>
            )}

            {step === 'dropoff' && (
              <div className="space-y-3">
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  انقر على وجهتك في الخريطة
                </p>
                <MockMap
                  height="220px"
                  clickable
                  selectedLat={booking.dropoffLat || undefined}
                  selectedLng={booking.dropoffLng || undefined}
                  onPickLocation={(lat, lng) => {
                    setBooking((b) => ({
                      ...b,
                      dropoffLat: lat,
                      dropoffLng: lng,
                      dropoffAddress: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
                    }));
                  }}
                />
                {booking.dropoffLat > 0 && (
                  <div className="flex items-center gap-2 p-3 rounded-xl text-sm"
                    style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444' }}>
                    <MapPin size={13} />
                    <span>وجهتك: {booking.dropoffAddress}</span>
                  </div>
                )}
                <div className="flex gap-2">
                  <button className="btn-ghost flex-1" onClick={() => setStep('pickup')}>رجوع</button>
                  <button
                    className="btn-primary flex-1"
                    disabled={!booking.dropoffLat}
                    onClick={() => setStep('confirm')}
                    style={{ opacity: booking.dropoffLat ? 1 : 0.5 }}
                  >
                    مراجعة الحجز
                  </button>
                </div>
              </div>
            )}

            {step === 'confirm' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl space-y-3" style={{ background: 'rgba(15,22,40,0.6)' }}>
                  <div className="flex justify-between text-sm">
                    <span style={{ color: 'var(--text-muted)' }}>عدد المقاعد</span>
                    <span className="text-white font-semibold">{booking.seats}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span style={{ color: 'var(--text-muted)' }}>موقع الالتقاط</span>
                    <span className="text-white font-semibold text-xs">{booking.pickupAddress}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span style={{ color: 'var(--text-muted)' }}>موقع التوصيل</span>
                    <span className="text-white font-semibold text-xs">{booking.dropoffAddress}</span>
                  </div>
                  <div className="border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                    <div className="flex justify-between text-sm">
                      <span style={{ color: 'var(--text-muted)' }}>الإجمالي</span>
                      <span className="text-xl font-black text-white">{(trip.basePrice * booking.seats).toFixed(1)} JD</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="btn-ghost flex-1" onClick={() => setStep('dropoff')}>رجوع</button>
                  <button className="btn-primary flex-1 py-3" onClick={() => setStep('done')}>
                    تأكيد الحجز
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Success */}
        {step === 'done' && (
          <div className="glass-card p-8 text-center animate-fade-in-up animate-pulse-glow">
            <div className="text-5xl mb-4">🎉</div>
            <h3 className="text-2xl font-black text-white mb-2">تم الحجز بنجاح!</h3>
            <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>
              سيتم احتساب وقت الالتقاط الخاص بك بعد اكتمال باقي الحجوزات
            </p>
            <button className="btn-primary" onClick={() => router.push('/')}>العودة للرئيسية</button>
          </div>
        )}
      </div>
    </div>
  );
}
