import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import NavLinks from './ui/nav-links';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Triplece - Sistema de Gestão',
  description: 'Sistema de controle de processos, gestão de clientes e atividades',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={inter.className} style={{ display: 'flex', minHeight: '100vh', margin: 0 }}>
        <aside
          style={{
            width: '250px',
            minWidth: '250px',
            background: '#0f172a',
            color: '#e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            position: 'fixed',
            top: 0,
            left: 0,
            bottom: 0,
            zIndex: 40,
          }}
        >
          <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#3b82f6', letterSpacing: '-0.025em' }}>
              Triplece
            </div>
            <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '2px' }}>
              Sistema de Gestão
            </div>
          </div>
          <div style={{ flex: 1, paddingTop: '16px', overflowY: 'auto' }}>
            <NavLinks />
          </div>
          <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: '0.7rem', color: '#475569' }}>
            Triplece &copy; 2026
          </div>
        </aside>
        <main style={{ flex: 1, marginLeft: '250px', minHeight: '100vh' }}>
          <div style={{ padding: '24px 32px', maxWidth: '1400px' }}>
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
