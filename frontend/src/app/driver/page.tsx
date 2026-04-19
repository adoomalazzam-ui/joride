'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import RequestCard from '@/components/RequestCard';
import MockMap from '@/components/MockMap';
import RouteTimeline from '@/components/RouteTimeline';
import { RideRequest, Trip, Booking } from '@/types';
import { MOCK_REQUESTS, MOCK_DRIVER } from '@/lib/mockData';
import { haversineKm, formatTime } from '@/lib/utils';
import { Inbox, CheckCircle, Map } from 'lucide-react';

// ==========================================
// Client-side route planning (mirrors backend logic)
// Used for instant preview when driver accepts a request
// ==========================================
interface PassengerStop {
  passengerId: string;
  pickupLat: number;
  pickupLng: number;
  pickupAddress?: string;
  seats?: number;
}

function planRoute(
  driverLat: number,
  driverLng: number,
  passengers: PassengerStop[],
  departureTime: Date,
) {
  if (!passengers.length) return [];
  const SPEED = 40; // km/h
  const unvisited = [...passengers];
  const stops: Array<PassengerStop & { eta: Date; order: number; distKm: number; mins: number }> = [];
  let curLat = driverLat;
  let curLng = driverLng;
  let curTime = new Date(departureTime);
  let order = 1;

  while (unvisited.length > 0) {
    let nearest = 0;
    let minDist = Infinity;
    for (let i = 0; i < unvisited.length; i++) {
      const d = haversineKm(curLat, curLng, unvisited[i].pickupLat, unvisited[i].pickupLng);
      if (d < minDist) { minDist = d; nearest = i; }
    }
    const p = unvisited[nearest];
    const mins = (minDist / SPEED) * 60;
    const eta = new Date(curTime.getTime() + mins * 60000);
    stops.push({ ...p, eta, order, distKm: Math.round(minDist * 10) / 10, mins: Math.round(mins) });
    curLat = p.pickupLat;
    curLng = p.pickupLng;
    curTime = eta;
    order++;
    unvisited.splice(nearest, 1);
  }
  return stops;
}

export default function DriverDashboard() {
  const [requests, setRequests] = useState<RideRequest[]>(MOCK_REQUESTS);
  const [acceptedTrip, setAcceptedTrip] = useState<{ trip: 'preview'; stops: ReturnType<typeof planRoute> } | null>(null);
  const [tab, setTab] = useState<'requests' | 'route'>('requests');

  const driver = MOCK_DRIVER;
  const driverProfile = driver.driverProfile!;
  const pendingRequests = requests.filter((r) => r.status === 'PENDING');

  const handleAccept = (request: RideRequest) => {
    // Simulate accepting & route calculation
    const departureTime = new Date(request.requestedTime);
    const allPassengers: PassengerStop[] = [
      {
        passengerId: request.passengerId,
        pickupLat: request.pickupLat,
        pickupLng: request.pickupLng,
        pickupAddress: request.pickupAddress,
        seats: request.seats,
      },
    ];

    // Add any other accepted bookings on same route (for multi-passenger simulation)
    const otherAccepted = requests.filter(
      (r) =>
        r.id !== request.id &&
        r.status === 'PENDING' &&
        r.originCity === request.originCity,
    );
    otherAccepted.slice(0, 2).forEach((r) => {
      allPassengers.push({
        passengerId: r.passengerId,
        pickupLat: r.pickupLat,
        pickupLng: r.pickupLng,
        pickupAddress: r.pickupAddress,
        seats: r.seats,
      });
    });

    const stops = planRoute(
      driverProfile.currentLat!,
      driverProfile.currentLng!,
      allPassengers,
      departureTime,
    );

    // Update request status
    setRequests((reqs) =>
      reqs.map((r) =>
        r.id === request.id ? { ...r, status: 'ACCEPTED' } : r,
      ),
    );
    setAcceptedTrip({ trip: 'preview', stops });
    setTab('route');
  };

  const handleReject = (request: RideRequest) => {
    setRequests((reqs) =>
      reqs.map((r) => (r.id === request.id ? { ...r, status: 'REJECTED' } : r)),
    );
  };

  // Build bookings from stops for RouteTimeline
  const bookingsFromStops: Booking[] = acceptedTrip?.stops.map((stop, i) => ({
    id: `preview-${i}`,
    tripId: 'preview',
    passengerId: stop.passengerId,
    passenger: requests.find((r) => r.passengerId === stop.passengerId)?.passenger,
    seats: stop.seats ?? 1,
    pickupLat: stop.pickupLat,
    pickupLng: stop.pickupLng,
    pickupAddress: stop.pickupAddress,
    dropoffLat: 0,
    dropoffLng: 0,
    estimatedPickupTime: stop.eta.toISOString(),
    stopOrder: stop.order,
  })) ?? [];

  const mapPoints = acceptedTrip?.stops.map((stop, i) => ({
    lat: stop.pickupLat,
    lng: stop.pickupLng,
    type: 'stop' as const,
    label: String(stop.order),
  })) ?? [];

  if (driverProfile.currentLat && driverProfile.currentLng) {
    mapPoints.unshift({
      lat: driverProfile.currentLat,
      lng: driverProfile.currentLng,
      type: 'driver' as const,
      label: 'أنت',
    });
  }

  return (
    <div className="min-h-screen">
      <Navbar role="DRIVER" />
      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Driver Header */}
        <div className="glass-card p-5 mb-6 flex items-center gap-4 animate-fade-in-up">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black text-white"
            style={{ background: 'linear-gradient(135deg, #3f5ef8, #6289ff)' }}>
            {driver.name.charAt(0)}
          </div>
          <div className="flex-1">
            <div className="font-bold text-lg text-white">{driver.name}</div>
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{driverProfile.carType}</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-black text-white">{pendingRequests.length}</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>طلبات جديدة</div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 p-1 rounded-xl mb-5"
          style={{ background: 'rgba(15,22,40,0.8)', border: '1px solid var(--border)' }}>
          {[
            { key: 'requests', label: 'طلبات الركاب', icon: Inbox },
            { key: 'route', label: 'المسار والتوقيتات', icon: Map },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key as any)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all"
              style={{
                background: tab === key ? 'linear-gradient(135deg, #3f5ef8, #6289ff)' : 'transparent',
                color: tab === key ? 'white' : 'var(--text-secondary)',
              }}
            >
              <Icon size={14} />
              {label}
              {key === 'requests' && pendingRequests.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-xs font-black"
                  style={{ background: 'rgba(255,255,255,0.25)' }}>
                  {pendingRequests.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab: Requests */}
        {tab === 'requests' && (
          <div>
            {pendingRequests.length === 0 ? (
              <div className="glass-card p-12 text-center">
                <CheckCircle size={40} className="mx-auto mb-3" style={{ color: 'var(--success)' }} />
                <p className="text-white font-bold mb-1">لا توجد طلبات معلقة</p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>تم مراجعة جميع الطلبات</p>
              </div>
            ) : (
              <div className="space-y-4 stagger">
                {requests.map((request) => (
                  <RequestCard
                    key={request.id}
                    request={request}
                    isDriver
                    onAccept={handleAccept}
                    onReject={handleReject}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Route */}
        {tab === 'route' && (
          <div className="space-y-5 animate-fade-in-up">
            {acceptedTrip ? (
              <>
                {/* Map with route */}
                <MockMap points={mapPoints} height="280px" showRoute />

                {/* Timeline */}
                <div className="glass-card p-5">
                  <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                    <Map size={16} style={{ color: '#22c55e' }} />
                    ترتيب الالتقاط والتوقيتات
                  </h3>
                  <div className="p-3 rounded-xl mb-4 text-sm"
                    style={{ background: 'rgba(63,94,248,0.08)', border: '1px solid rgba(63,94,248,0.2)', color: 'var(--text-secondary)' }}>
                    💡 التوقيتات محسوبة بخوارزمية أقرب نقطة (Greedy) بسرعة 40 كم/س
                  </div>
                  <RouteTimeline bookings={bookingsFromStops} driverName={driver.name} />

                  {/* Summary */}
                  <div className="grid grid-cols-2 gap-3 mt-5 pt-4"
                    style={{ borderTop: '1px solid var(--border)' }}>
                    <div className="p-3 rounded-xl text-center"
                      style={{ background: 'rgba(15,22,40,0.6)' }}>
                      <div className="text-xl font-black text-white">
                        {acceptedTrip.stops.reduce((s, stop) => s + stop.distKm, 0).toFixed(1)} كم
                      </div>
                      <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>إجمالي المسافة</div>
                    </div>
                    <div className="p-3 rounded-xl text-center"
                      style={{ background: 'rgba(15,22,40,0.6)' }}>
                      <div className="text-xl font-black text-white">
                        {acceptedTrip.stops.reduce((s, stop) => s + stop.mins, 0)} دقيقة
                      </div>
                      <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>وقت الالتقاط الكلي</div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="glass-card p-12 text-center">
                <Map size={40} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
                <p className="text-white font-bold mb-1">لا يوجد مسار بعد</p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  اقبل طلباً من تبويب "طلبات الركاب" لرؤية المسار المحسوب
                </p>
                <button className="btn-ghost mt-4" onClick={() => setTab('requests')}>
                  عرض الطلبات
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
