import type { Metadata } from 'next';
import { Archivo, Reddit_Sans, Source_Code_Pro } from 'next/font/google';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-archivo',
  display: 'swap',
});

const redditSans = Reddit_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-reddit-sans',
  display: 'swap',
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-source-code-pro',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'KinetiQ — University Track Analytics',
  description:
    'University track analytics platform with Coach Readiness Dashboard, Scout Talent Discovery Portal, and Athlete Form Check & Passport.',
  openGraph: {
    title: 'KinetiQ — University Track Analytics',
    description:
      'University track analytics platform with Coach Readiness Dashboard, Scout Talent Discovery Portal, and Athlete Form Check & Passport.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KinetiQ — University Track Analytics',
    description:
      'University track analytics platform with Coach Readiness Dashboard, Scout Talent Discovery Portal, and Athlete Form Check & Passport.',
  },
};

const themeInitScript = `
(function() {
  try {
    if (localStorage.getItem('kinetiq_theme') === 'dark') {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${redditSans.variable} ${sourceCodePro.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className="bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body antialiased transition-colors duration-150"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
