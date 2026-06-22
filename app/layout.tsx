import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/theme/theme-context';
import { ThemeModal } from '@/components/theme/theme-modal';

export const viewport: Viewport = {
  themeColor: '#0ea5e9',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: 'FlowTrack - Track every stage. Miss nothing. Ship on time.',
  description: 'Personal software delivery command center tracking User Story, Stage, Ticket, Code, Environment, UAT, Production, and Go Live.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'FlowTrack',
  },
  openGraph: {
    title: 'FlowTrack - Track every stage. Miss nothing. Ship on time.',
    description: 'Personal software delivery command center tracking User Story, Stage, Ticket, Code, Environment, UAT, Production, and Go Live.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FlowTrack - Track every stage. Miss nothing. Ship on time.',
    description: 'Personal software delivery command center tracking User Story, Stage, Ticket, Code, Environment, UAT, Production, and Go Live.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-app text-primary-color min-h-screen selection:bg-brand selection:text-white" suppressHydrationWarning>
        <ThemeProvider>
          {children}
          <ThemeModal />
        </ThemeProvider>
      </body>
    </html>
  );
}
