'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Route } from 'lucide-react';
import { haversineKm } from '@/lib/utils';

interface MapPoint {
  lat: number;
  lng: number;
  label?: string;
  type?: 'driver' | 'pickup' | 'dropoff' | 'stop';
}

interface MockMapProps {
  points?: MapPoint[];
  onPickLocation?: (lat: number, lng: number) => void;
  height?: string;
  showRoute?: boolean;
  clickable?: boolean;
  selectedLat?: number;
  selectedLng?: number;
}

// Irbid/Amman bounding box for fake coordinate generation
const BOUNDS = {
  minLat: 31.85,
  maxLat: 32.65,
  minLng: 35.80,
  maxLng: 36.00,
};

function latToY(lat: number, height: number): number {
  return ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * height;
}
function lngToX(lng: number, width: number): number {
  return ((lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * width;
}

export default function MockMap({
  points = [],
  onPickLocation,
  height = '300px',
  showRoute = false,
  clickable = false,
  selectedLat,
  selectedLng,
}: MockMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 600, h: 300 });

  // Road network mock points (simplified Irbid-Amman highway)
  const roadPoints = [
    { lat: 32.556, lng: 35.847 }, // Irbid center
    { lat: 32.45,  lng: 35.87  },
    { lat: 32.35,  lng: 35.88  },
    { lat: 32.25,  lng: 35.89  },
    { lat: 32.15,  lng: 35.90  },
    { lat: 32.05,  lng: 35.91  },
    { lat: 31.95,  lng: 35.91  }, // Amman center
  ];

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new ResizeObserver((entries) => {
      const { width } = entries[0].contentRect;
      const h = parseInt(height);
      setDims({ w: width, h });
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [height]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h } = dims;
    canvas.width = w;
    canvas.height = h;

    // Background
    ctx.fillStyle = '#0d1829';
    ctx.fillRect(0, 0, w, h);

    // Grid lines (subtle)
    ctx.strokeStyle = 'rgba(63,94,248,0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Draw highway (Irbid → Amman)
    ctx.strokeStyle = 'rgba(63,94,248,0.3)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 4]);
    ctx.beginPath();
    roadPoints.forEach((p, i) => {
      const x = lngToX(p.lng, w);
      const y = latToY(p.lat, h);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw route between points if showRoute
    if (showRoute && points.length > 1) {
      ctx.strokeStyle = 'rgba(34,197,94,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      points.forEach((p, i) => {
        const x = lngToX(p.lng, w);
        const y = latToY(p.lat, h);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // City labels
    const cities = [
      { lat: 32.556, lng: 35.847, name: 'إربد' },
      { lat: 31.954, lng: 35.911, name: 'عمان' },
    ];
    cities.forEach((city) => {
      const x = lngToX(city.lng, w);
      const y = latToY(city.lat, h);
      ctx.fillStyle = 'rgba(63,94,248,0.8)';
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.font = 'bold 12px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(city.name, x, y - 12);
    });

    // Draw map points
    const colorMap: Record<string, string> = {
      driver: '#3f5ef8',
      pickup: '#22c55e',
      dropoff: '#ef4444',
      stop: '#f59e0b',
    };

    points.forEach((point, idx) => {
      const x = lngToX(point.lng, w);
      const y = latToY(point.lat, h);
      const color = colorMap[point.type || 'pickup'];

      // Glow
      const grd = ctx.createRadialGradient(x, y, 0, x, y, 15);
      grd.addColorStop(0, color + '60');
      grd.addColorStop(1, color + '00');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(x, y, 15, 0, Math.PI * 2);
      ctx.fill();

      // Pin
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();

      // White inner dot
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();

      // Order label for stops
      if (point.type === 'stop' && point.label) {
        ctx.fillStyle = color;
        ctx.font = 'bold 10px Cairo, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(point.label, x, y - 14);
      }
    });

    // Draw selected location
    if (selectedLat !== undefined && selectedLng !== undefined) {
      const x = lngToX(selectedLng, w);
      const y = latToY(selectedLat, h);
      ctx.strokeStyle = '#6289ff';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(x, y, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#3f5ef8';
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [dims, points, selectedLat, selectedLng, showRoute]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!clickable || !onPickLocation) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const { w, h } = dims;
    const lat = BOUNDS.maxLat - (py / h) * (BOUNDS.maxLat - BOUNDS.minLat);
    const lng = BOUNDS.minLng + (px / w) * (BOUNDS.maxLng - BOUNDS.minLng);
    onPickLocation(
      Math.round(lat * 10000) / 10000,
      Math.round(lng * 10000) / 10000,
    );
  };

  return (
    <div ref={containerRef} className="relative overflow-hidden rounded-xl border w-full"
      style={{ height, borderColor: 'var(--border)', background: '#0d1829' }}>
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', cursor: clickable ? 'crosshair' : 'default' }}
        onClick={handleClick}
      />
      {clickable && (
        <div className="absolute bottom-3 left-3 text-xs px-3 py-1.5 rounded-lg font-medium"
          style={{ background: 'rgba(8,14,27,0.9)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
          انقر على الخريطة لاختيار الموقع
        </div>
      )}
      <div className="absolute top-3 right-3 flex flex-col gap-1.5">
        {[
          { color: '#3f5ef8', label: 'السائق' },
          { color: '#22c55e', label: 'الالتقاط' },
          { color: '#ef4444', label: 'التوصيل' },
          { color: '#f59e0b', label: 'محطة' },
        ].filter((_, i) => points.some((p) => 
          (i === 0 && p.type === 'driver') ||
          (i === 1 && p.type === 'pickup') ||
          (i === 2 && p.type === 'dropoff') ||
          (i === 3 && p.type === 'stop')
        )).map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5 text-xs px-2 py-1 rounded-lg"
            style={{ background: 'rgba(8,14,27,0.85)', color: 'var(--text-secondary)' }}>
            <div className="w-2 h-2 rounded-full" style={{ background: color }} />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
