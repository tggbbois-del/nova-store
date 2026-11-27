import './globals.css';
import Nav from '../components/Nav';
export const metadata = { title: 'NOVA STORE', description: 'Boutique d’applications Android' };
export const viewport = { width: 'device-width', initialScale: 1 };
export default function RootLayout({ children }) {
  return (
    <html lang="fr"><body>
      <header className="top">NOVA <b>STORE</b></header>
      <main>{children}</main>
      <Nav />
    </body></html>
  );
}
