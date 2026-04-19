'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import MockMap from '@/components/MockMap';
import { MapPin, Clock, Users, ArrowRight, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

type Step = 'form' | 'pickup' | 'dropoff' | 'confirm' | 'done';

export default function RequestPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('form');
  const [form, setForm] = useState({
    originCity: 'إربد',
    destCity: 'عمان',
    requestedTime: new Date(Date.now() + 3600000).toISOString().slice(0, 16), // Default to 1 hour from now
    seats: 1,
    pickupLat: 0,
    pickupLng: 0,
    pickupAddress: '',
    dropoffLat: 0,
    dropoffLng: 0,
    dropoffAddress: '',
  });

  const steps: { key: Step; label: string }[] = [
    { key: 'form',    label: 'التفاصيل' },
    { key: 'pickup',  label: 'الالتقاط' },
    { key: 'dropoff', label: 'التوصيل' },
    { key: 'confirm', label: 'التأكيد' },
  ];
  const stepIndex = steps.findIndex((s) => s.key === step);

  const canAdvanceForm = form.requestedTime && form.seats > 0;
  const canAdvancePickup = form.pickupLat > 0;
  const canAdvanceDropoff = form.dropoffLat > 0;

  const handleSubmit = () => {
    // In production: call createRequest() API
    setStep('done');
  };

  return (
    <div className="min-h-screen">
      <Navbar role="PASSENGER" />
      <div className="max-w-2xl mx-auto px-4 py-6">

        {/* Page Title */}
        <div className="mb-6 animate-fade-in-up">
          <h1 className="text-2xl font-black text-white">طلب رحلة جديدة</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            أدخل تفاصيل رحلتك وسيقبلها أقرب سائق
          </p>
        </div>

        {/* Step Indicator */}
        {step !== 'done' && (
          <div className="flex items-center gap-2 mb-6 animate-fade-in-up">
            {steps.map((s, i) => (
              <div key={s.key} className="flex items-center gap-2 flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                    style={{
                      background: i < stepIndex
                        ? 'var(--success)'
                        : i === stepIndex
                        ? 'linear-gradient(135deg, #3f5ef8, #6289ff)'
                        : 'rgba(15,22,40,0.8)',
                      color: i <= stepIndex ? 'white' : 'var(--text-muted)',
                      border: `1px solid ${i < stepIndex ? 'var(--success)' : i === stepIndex ? '#3f5ef8' : 'var(--border)'}`,
                    }}
                  >
                    {i < stepIndex ? '✓' : i + 1}
                  </div>
                  <span className="text-xs mt-1" style={{ color: i === stepIndex ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                    {s.label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className="h-0.5 flex-1 -mt-4 rounded-full"
                    style={{ background: i < stepIndex ? 'var(--success)' : 'var(--border)' }} />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Step: Form */}
        {step === 'form' && (
          <div className="glass-card p-6 space-y-5 animate-fade-in-up">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                الاتجاه
              </label>
              <div className="flex gap-2 p-1 rounded-xl"
                style={{ background: 'rgba(15,22,40,0.8)', border: '1px solid var(--border)' }}>
                {[{ origin: 'إربد', dest: 'عمان' }, { origin: 'عمان', dest: 'إربد' }].map(({ origin, dest }) => (
                  <button
                    key={origin}
                    onClick={() => setForm((f) => ({ ...f, originCity: origin, destCity: dest }))}
                    className="flex-1 py-2.5 rounded-lg text-sm font-bold transition-all"
                    style={{
                      background: form.originCity === origin
                        ? 'linear-gradient(135deg, #3f5ef8, #6289ff)'
                        : 'transparent',
                      color: form.originCity === origin ? 'white' : 'var(--text-secondary)',
                    }}
                  >
                    {origin} → {dest}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                <Clock size={14} className="inline me-1" /> وقت الرحلة
              </label>
              <input
                type="datetime-local"
                className="input-field"
                value={form.requestedTime}
                onChange={(e) => setForm((f) => ({ ...f, requestedTime: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                <Users size={14} className="inline me-1" /> عدد المقاعد
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    onClick={() => setForm((f) => ({ ...f, seats: n }))}
                    className="w-12 h-12 rounded-xl font-bold text-sm transition-all"
                    style={{
                      background: form.seats === n
                        ? 'linear-gradient(135deg, #3f5ef8, #6289ff)'
                        : 'rgba(15,22,40,0.8)',
                      color: form.seats === n ? 'white' : 'var(--text-secondary)',
                      border: `1px solid ${form.seats === n ? '#3f5ef8' : 'var(--border)'}`,
                    }}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <button
              className="btn-primary w-full py-3 flex items-center justify-center gap-2"
              disabled={!canAdvanceForm}
              onClick={() => setStep('pickup')}
              style={{ opacity: canAdvanceForm ? 1 : 0.5 }}
            >
              التالي: اختيار موقع الالتقاط
              <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* Step: Pickup */}
        {step === 'pickup' && (
          <div className="glass-card p-6 space-y-4 animate-fade-in-up">
            <div>
              <h3 className="font-bold text-white mb-1">موقع الالتقاط</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                انقر على خريطة إربد/عمان لتحديد موقعك
              </p>
            </div>
            <MockMap
              height="250px"
              clickable
              selectedLat={form.pickupLat || undefined}
              selectedLng={form.pickupLng || undefined}
              onPickLocation={(lat, lng) =>
                setForm((f) => ({
                  ...f,
                  pickupLat: lat,
                  pickupLng: lng,
                  pickupAddress: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
                }))
              }
            />
            <input
              className="input-field text-sm"
              placeholder="أو اكتب عنوانك يدوياً"
              value={form.pickupAddress}
              onChange={(e) => setForm((f) => ({ ...f, pickupAddress: e.target.value }))}
            />
            {form.pickupLat > 0 && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
                style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', color: '#22c55e' }}>
                <CheckCircle size={13} />
                تم التحديد: {form.pickupAddress}
              </div>
            )}
            <div className="flex gap-2">
              <button className="btn-ghost flex-1" onClick={() => setStep('form')}>رجوع</button>
              <button
                className="btn-primary flex-1"
                disabled={!canAdvancePickup}
                onClick={() => setStep('dropoff')}
                style={{ opacity: canAdvancePickup ? 1 : 0.5 }}
              >التالي: التوصيل</button>
            </div>
          </div>
        )}

        {/* Step: Dropoff */}
        {step === 'dropoff' && (
          <div className="glass-card p-6 space-y-4 animate-fade-in-up">
            <div>
              <h3 className="font-bold text-white mb-1">موقع التوصيل</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                اختر وجهتك النهائية
              </p>
            </div>
            <MockMap
              height="250px"
              clickable
              selectedLat={form.dropoffLat || undefined}
              selectedLng={form.dropoffLng || undefined}
              onPickLocation={(lat, lng) =>
                setForm((f) => ({
                  ...f,
                  dropoffLat: lat,
                  dropoffLng: lng,
                  dropoffAddress: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
                }))
              }
            />
            <input
              className="input-field text-sm"
              placeholder="أو اكتب عنوان وجهتك"
              value={form.dropoffAddress}
              onChange={(e) => setForm((f) => ({ ...f, dropoffAddress: e.target.value }))}
            />
            {form.dropoffLat > 0 && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444' }}>
                <MapPin size={13} />
                وجهتك: {form.dropoffAddress}
              </div>
            )}
            <div className="flex gap-2">
              <button className="btn-ghost flex-1" onClick={() => setStep('pickup')}>رجوع</button>
              <button
                className="btn-primary flex-1"
                disabled={!canAdvanceDropoff}
                onClick={() => setStep('confirm')}
                style={{ opacity: canAdvanceDropoff ? 1 : 0.5 }}
              >مراجعة الطلب</button>
            </div>
          </div>
        )}

        {/* Step: Confirm */}
        {step === 'confirm' && (
          <div className="glass-card p-6 space-y-4 animate-fade-in-up">
            <h3 className="font-bold text-white text-lg">مراجعة الطلب</h3>
            <div className="space-y-3 p-4 rounded-xl" style={{ background: 'rgba(15,22,40,0.6)' }}>
              {[
                { label: 'الاتجاه', value: `${form.originCity} → ${form.destCity}` },
                { label: 'وقت الانطلاق', value: new Date(form.requestedTime).toLocaleString('ar-JO') },
                { label: 'عدد المقاعد', value: String(form.seats) },
                { label: 'موقع الالتقاط', value: form.pickupAddress },
                { label: 'موقع التوصيل', value: form.dropoffAddress },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-start gap-3 text-sm">
                  <span style={{ color: 'var(--text-muted)' }} className="flex-shrink-0">{label}</span>
                  <span className="text-white font-medium text-right">{value}</span>
                </div>
              ))}
            </div>
            <div className="p-3 rounded-xl text-sm" style={{ background: 'rgba(63,94,248,0.08)', border: '1px solid rgba(63,94,248,0.2)', color: 'var(--text-secondary)' }}>
              💡 سيقوم السائق بالرد على طلبك وسيُحسَب وقت التقاطك تلقائياً بناءً على موقعك
            </div>
            <div className="flex gap-2">
              <button className="btn-ghost flex-1" onClick={() => setStep('dropoff')}>رجوع</button>
              <button className="btn-primary flex-1 py-3" onClick={handleSubmit}>
                ✓ إرسال الطلب
              </button>
            </div>
          </div>
        )}

        {/* Done */}
        {step === 'done' && (
          <div className="glass-card p-10 text-center animate-fade-in-up animate-pulse-glow">
            <div className="text-6xl mb-5">✅</div>
            <h2 className="text-2xl font-black text-white mb-2">تم إرسال طلبك!</h2>
            <p className="mb-2" style={{ color: 'var(--text-secondary)' }}>
              طلبك الآن ظاهر للسائقين القريبين منك
            </p>
            <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
              عند قبول الطلب، ستُحسَب لك نقطة التقاط دقيقة بناءً على ترتيب المسار
            </p>
            <div className="flex gap-3 justify-center">
              <button className="btn-ghost" onClick={() => router.push('/')}>الرئيسية</button>
              <button className="btn-primary" onClick={() => { setStep('form'); setForm((f) => ({ ...f, pickupLat: 0, pickupLng: 0, dropoffLat: 0, dropoffLng: 0, requestedTime: '' })); }}>
                طلب آخر
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
