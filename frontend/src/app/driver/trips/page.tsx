'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import MockMap from '@/components/MockMap';
import RouteTimeline from '@/components/RouteTimeline';
import { MOCK_TRIPS, MOCK_DRIVER } from '@/lib/mockData';
import { Trip, Booking } from '@/types';
import { Car, Map as MapIcon, Clock, ChevronRight, Navigation } from 'lucide-react';
import { formatTime, formatShortDate } from '@/lib/utils';

export default function DriverTripsPage() {
  const driver = MOCK_DRIVER;
  const myTrips = MOCK_TRIPS.filter(t => t.driverId === driver.id);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(myTrips[0] || null);

  const mapPoints = selectedTrip ? [
    { lat: selectedTrip.startLat!, lng: selectedTrip.startLng!, type: 'driver' as const, label: 'أنت' },
    ...(selectedTrip.bookings?.map(b => ({
      lat: b.pickupLat,
      lng: b.pickupLng,
      type: 'stop' as const,
      label: String(b.stopOrder),
    })) || [])
  ] : [];

  return (
    <div className="min-h-screen">
      <Navbar role="DRIVER" />
      <div className="max-w-5xl mx-auto px-4 py-8">
        
        <div className="mb-8 animate-fade-in-up">
            <h1 className="text-3xl font-black text-white flex items-center gap-3">
               <Car size={32} style={{ color: '#3f5ef8' }} />
               رحلاتي المجدولة
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              تتبع مساراتك، محطات الإيقاف، وتوقيتات ركابك
            </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* List of Trips */}
            <div className="space-y-4 animate-fade-in-up">
                <h3 className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>قائمة الرحلات</h3>
                {myTrips.map((trip) => (
                    <div 
                        key={trip.id}
                        onClick={() => setSelectedTrip(trip)}
                        className={`glass-card p-4 cursor-pointer transition-all ${selectedTrip?.id === trip.id ? 'border-brand-500 bg-brand-500/10' : 'hover:scale-[1.02]'}`}
                    >
                        <div className="flex justify-between items-start mb-2">
                            <span className="direction-pill text-[10px] px-2 py-0.5">
                                {trip.originCity} ← {trip.destinationCity}
                            </span>
                            <span className="text-xs font-bold text-white">{formatTime(trip.departureTime)}</span>
                        </div>
                        <div className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
                            {formatShortDate(trip.departureTime)}
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                                <Clock size={12} />
                                {trip.bookings?.length || 0} ركاب محجوزين
                            </div>
                            <ChevronRight size={14} className={selectedTrip?.id === trip.id ? 'text-brand-400' : 'text-surface-600'} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Trip Details & Route */}
            <div className="lg:col-span-2 space-y-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                {selectedTrip ? (
                    <>
                        <div className="glass-card p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-2xl font-black text-white">رحلة {selectedTrip.originCity}</h2>
                                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>ID: {selectedTrip.id}</p>
                                </div>
                                <div className="text-left rtl:text-right">
                                    <div className="badge-success px-3 py-1">مؤكدة</div>
                                </div>
                            </div>

                            <MockMap points={mapPoints as any} height="300px" showRoute />

                            <div className="mt-8">
                                <h3 className="section-title text-base">
                                    <Navigation size={18} style={{ color: '#22c55e' }} />
                                    ترتيب المسار والتوقيتات
                                </h3>
                                <div className="p-4 rounded-2xl mb-4 text-xs italic" style={{ background: 'rgba(63,94,248,0.05)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                                    💡 تم حساب هذه التوقيتات بناءً على موقعك الحالي وسرعة متوسطة 40 كم/س
                                </div>
                                <RouteTimeline bookings={selectedTrip.bookings || []} driverName={driver.name} />
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="glass-card p-12 text-center h-full flex flex-col justify-center items-center">
                        <MapIcon size={48} className="mb-4" style={{ color: 'var(--text-muted)' }} />
                         <p className="text-white font-bold">اختر رحلة لعرض تفاصيل المسار</p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
}
