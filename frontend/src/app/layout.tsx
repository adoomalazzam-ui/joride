import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'جوريد | رحلات مشتركة بين إربد وعمان',
  description: 'منصة رحلات مشتركة ذكية تربط الركاب بالسائقين بين إربد وعمان بأسعار مميزة وخدمة احترافية',
  keywords: 'رحلات, إربد, عمان, سيارات مشتركة, جوريد',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&family=Tajawal:wght@300;400;500;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
