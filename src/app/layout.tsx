import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Provably Fair Plinko',
  description: 'Commit-reveal Plinko demo with verifier',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 min-h-screen">
        <div className="max-w-5xl mx-auto p-4 flex flex-col gap-4">
          <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 border-b border-slate-800 pb-3">
            <h1 className="text-2xl font-bold tracking-tight">
              Provably Fair Plinko
            </h1>
            <nav className="flex gap-3 text-sm">
              <a
                href="/"
                className="hover:text-emerald-300 transition-colors"
              >
                Game
              </a>
              <a
                href="/verify"
                className="hover:text-emerald-300 transition-colors"
              >
                Verifier
              </a>
            </nav>
          </header>
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
