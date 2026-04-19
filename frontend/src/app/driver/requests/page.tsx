'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import RequestCard from '@/components/RequestCard';
import { MOCK_REQUESTS } from '@/lib/mockData';
import { RideRequest } from '@/types';
import { Inbox, CheckCircle, Bell } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function DriverRequestsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<RideRequest[]>(MOCK_REQUESTS);
  
  const pendingRequests = requests.filter((r) => r.status === 'PENDING');
  const otherRequests = requests.filter((r) => r.status !== 'PENDING');

  const handleAccept = (request: RideRequest) => {
    // Simulate accepting
    setRequests(reqs => reqs.map(r => r.id === request.id ? { ...r, status: 'ACCEPTED' } : r));
    // Redirect to the trip/route view after a short delay
    setTimeout(() => {
      router.push('/driver/trips');
    }, 1000);
  };

  const handleReject = (request: RideRequest) => {
    setRequests(reqs => reqs.map(r => r.id === request.id ? { ...r, status: 'REJECTED' } : r));
  };

  return (
    <div className="min-h-screen">
      <Navbar role="DRIVER" />
      <div className="max-w-3xl mx-auto px-4 py-8">
        
        <div className="flex items-center justify-between mb-8 animate-fade-in-up">
          <div>
            <h1 className="text-3xl font-black text-white flex items-center gap-3">
               <Bell size={28} style={{ color: '#3f5ef8' }} />
               طلبات الركاب
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              إدارة طلبات الرحلات المشتركة الجديدة
            </p>
          </div>
          {pendingRequests.length > 0 && (
            <div className="px-4 py-2 rounded-2xl font-black text-white animate-pulse-glow"
              style={{ background: 'linear-gradient(135deg, #3f5ef8, #6289ff)' }}>
              {pendingRequests.length} طلب جديد
            </div>
          )}
        </div>

        {pendingRequests.length === 0 && otherRequests.length === 0 ? (
          <div className="glass-card p-12 text-center animate-fade-in-up">
             <Inbox size={48} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
             <h2 className="text-xl font-bold text-white mb-2">لا توجد طلبات حالياً</h2>
             <p style={{ color: 'var(--text-secondary)' }}>ستظهر الطلبات الجديدة هنا فور وصولها</p>
          </div>
        ) : (
          <div className="space-y-8 stagger">
            {/* New Requests Section */}
            {pendingRequests.length > 0 && (
              <div className="space-y-4">
                <h3 className="section-title text-brand-400">طلبات تحتاج ردك</h3>
                <div className="space-y-4">
                  {pendingRequests.map((request) => (
                    <RequestCard
                      key={request.id}
                      request={request}
                      isDriver
                      onAccept={handleAccept}
                      onReject={handleReject}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* History Section */}
            {otherRequests.length > 0 && (
              <div className="space-y-4 pt-4">
                <h3 className="section-title text-surface-400">الطلبات السابقة</h3>
                <div className="space-y-4 opacity-70">
                   {otherRequests.map((request) => (
                    <RequestCard
                      key={request.id}
                      request={request}
                      isDriver
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
