import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Viewly',
  description: 'Sign in to watch',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-viewly-bg text-white antialiased">{children}</body>
    </html>
  );
}
