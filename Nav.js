'use client';
import Link from 'next/link';
import { useAuth } from '../lib/useAuth';
export default function Nav() {
  const { user, profile } = useAuth();
  return (
    <nav className="nav">
      <Link href="/">🏠<span>Accueil</span></Link>
      {user && <Link href="/dev">🧑‍💻<span>Développeur</span></Link>}
      {profile?.role === 'admin' && <Link href="/admin">🛡️<span>Admin</span></Link>}
      <Link href="/login">👤<span>{user ? 'Compte' : 'Connexion'}</span></Link>
    </nav>
  );
}
