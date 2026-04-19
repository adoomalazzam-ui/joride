'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Car, MapPin, Home, Bell } from 'lucide-react';

interface NavbarProps {
  role?: 'PASSENGER' | 'DRIVER';
}

export default function Navbar({ role = 'PASSENGER' }: NavbarProps) {
  const pathname = usePathname();

  const passengerLinks = [
    { href: '/', label: 'الرئيسية', icon: Home },
    { href: '/request', label: 'طلب رحلة', icon: MapPin },
    { href: '/my-bookings', label: 'حجوزاتي', icon: Car },
  ];

  const driverLinks = [
    { href: '/driver', label: 'لوحة القيادة', icon: Home },
    { href: '/driver/requests', label: 'الطلبات', icon: Bell },
    { href: '/driver/trips', label: 'رحلاتي', icon: Car },
  ];

  const links = role === 'DRIVER' ? driverLinks : passengerLinks;

  return (
    <nav
      className="sticky top-0 z-50 border-b"
      style={{
        background: 'rgba(8, 14, 27, 0.95)',
        backdropFilter: 'blur(20px)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link href={role === 'DRIVER' ? '/driver' : '/'} className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #3f5ef8, #6289ff)' }}
          >
            <Car size={18} className="text-white" />
          </div>
          <div>
            <span className="text-lg font-black text-white">جوريد</span>
            {role === 'DRIVER' && (
              <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>وضع السائق</span>
            )}
          </div>
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                style={{
                  color: isActive ? '#fff' : 'var(--text-secondary)',
                  background: isActive ? 'rgba(63,94,248,0.2)' : 'transparent',
                  borderBottom: isActive ? '2px solid #3f5ef8' : '2px solid transparent',
                }}
              >
                <Icon size={15} />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </div>

        {/* Role Switch */}
        <Link
          href={role === 'DRIVER' ? '/' : '/driver'}
          className="btn-ghost text-xs py-1.5 px-3"
        >
          {role === 'DRIVER' ? '← وضع الراكب' : 'وضع السائق ←'}
        </Link>
      </div>
    </nav>
  );
}
