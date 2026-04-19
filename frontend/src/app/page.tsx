'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import TripCard from '@/components/TripCard';
import { Trip } from '@/types';
import { MOCK_TRIPS } from '@/lib/mockData';
import { MapPin, RefreshCw, ArrowLeftRight, Plus } from 'lucide-react';
import Link from 'next/link';

type Direction = 'irbid-amman' | 'amman-irbid';

export default function HomePage() {
  const [direction, setDirection] = useState<Direction>('irbid-amman');
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  const origin = direction === 'irbid-amman' ? 'إربد' : 'عمان';
  const dest   = direction === 'irbid-amman' ? 'عمان' : 'إربد';

  useEffect(() => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      const filtered = MOCK_TRIPS.filter(
        (t) => t.originCity === origin && t.destinationCity === dest
      );
      setTrips(filtered);
      setLoading(false);
    }, 500);
  }, [direction, origin, dest]);

  return (
    <div className="min-h-screen">
      <Navbar role="PASSENGER" />

      {/* Hero Section */}
      <div className="relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, rgba(63,94,248,0.12) 0%, transparent 60%)' }}>
        <div className="max-w-5xl mx-auto px-4 py-10">
          {/* App Title */}
          <div className="text-center mb-8 animate-fade-in-up">
            <h1 className="text-4xl md:text-5xl font-black text-white mb-2">
              سافر ذكياً مع <span style={{ color: '#6289ff' }}>جوريد</span>
            </h1>
            <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
              رحلات مشتركة مريحة بين إربد وعمان
            </p>
          </div>

          {/* Direction Selector */}
          <div
            className="max-w-sm mx-auto p-1 rounded-2xl flex gap-1"
            style={{ background: 'rgba(15,22,40,0.8)', border: '1px solid var(--border)' }}
          >
            <button
              onClick={() => setDirection('irbid-amman')}
              className="flex-1 py-3 rounded-xl font-bold text-sm transition-all duration-300"
              style={{
                background: direction === 'irbid-amman'
                  ? 'linear-gradient(135deg, #3f5ef8, #6289ff)'
                  : 'transparent',
                color: direction === 'irbid-amman' ? 'white' : 'var(--text-secondary)',
                boxShadow: direction === 'irbid-amman' ? '0 4px 15px rgba(63,94,248,0.4)' : 'none',
              }}
            >
              إربد ← عمان
            </button>
            <button
              onClick={() => setDirection('amman-irbid')}
              className="flex-1 py-3 rounded-xl font-bold text-sm transition-all duration-300"
              style={{
                background: direction === 'amman-irbid'
                  ? 'linear-gradient(135deg, #3f5ef8, #6289ff)'
                  : 'transparent',
                color: direction === 'amman-irbid' ? 'white' : 'var(--text-secondary)',
                boxShadow: direction === 'amman-irbid' ? '0 4px 15px rgba(63,94,248,0.4)' : 'none',
              }}
            >
              عمان ← إربد
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 pb-16">

        {/* Section 1: Available Trips */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">
              <MapPin size={20} style={{ color: '#3f5ef8' }} />
              الرحلات المتاحة
              <span className="text-sm font-normal px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(63,94,248,0.15)', color: '#6289ff', border: '1px solid rgba(63,94,248,0.3)' }}>
                {origin} → {dest}
              </span>
            </h2>
            <button
              onClick={() => {
                setLoading(true);
                setTimeout(() => setLoading(false), 500);
              }}
              className="btn-ghost flex items-center gap-1.5 text-sm"
            >
              <RefreshCw size={13} />
              تحديث
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((i) => (
                <div key={i} className="glass-card p-5 h-52">
                  <div className="skeleton h-4 w-32 mb-3" />
                  <div className="skeleton h-3 w-48 mb-4" />
                  <div className="skeleton h-12 w-full rounded-xl mb-3" />
                  <div className="skeleton h-2 w-full rounded-full mb-3" />
                  <div className="flex gap-2">
                    <div className="skeleton h-9 flex-1 rounded-xl" />
                    <div className="skeleton h-9 flex-1 rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
          ) : trips.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <div className="text-5xl mb-4">🚗</div>
              <p className="text-lg font-semibold text-white mb-1">لا توجد رحلات متاحة حالياً</p>
              <p style={{ color: 'var(--text-muted)' }} className="text-sm mb-5">
                يمكنك طلب رحلة وسيتصل بك سائق
              </p>
              <Link href="/request">
                <button className="btn-primary">طلب رحلة</button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger">
              {trips.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          )}
        </div>

        {/* Section 2: Request a Ride */}
        <div
          className="rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 animate-fade-in-up"
          style={{
            background: 'linear-gradient(135deg, rgba(63,94,248,0.15), rgba(98,137,255,0.08))',
            border: '1px solid rgba(63,94,248,0.3)',
          }}
        >
          <div>
            <h2 className="text-xl font-bold text-white mb-1">لم تجد رحلة مناسبة؟</h2>
            <p style={{ color: 'var(--text-secondary)' }} className="text-sm">
              اطلب رحلة وسيقبلها أقرب سائق متاح في منطقتك
            </p>
          </div>
          <Link href="/request">
            <button className="btn-primary flex items-center gap-2 whitespace-nowrap">
              <Plus size={18} />
              طلب رحلة جديدة
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
