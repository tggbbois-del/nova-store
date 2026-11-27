'use client';
import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/useAuth';
export default function Login() {
  const { user, profile } = useAuth();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState('');
  const [mode, setMode] = useState('in');
  async function submit() {
    setMsg('');
    const r = mode === 'in'
      ? await supabase.auth.signInWithPassword({ email, password: pw })
      : await supabase.auth.signUp({ email, password: pw, options: { emailRedirectTo: window.location.origin } });
    if (r.error) setMsg(r.error.message);
    else if (mode === 'up') setMsg('Compte créé. Confirmez votre adresse via le lien reçu par e-mail, puis connectez-vous.');
  }
  if (user) return (
    <div className="card"><h2>Mon compte</h2><p>{user.email}</p>
      <p className="mut">Rôle : {profile?.role}</p>
      <button className="sec" onClick={() => supabase.auth.signOut()}>Se déconnecter</button></div>
  );
  return (
    <div className="card"><h2>{mode === 'in' ? 'Connexion' : 'Inscription'}</h2>
      <input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Mot de passe (8 caractères min.)" value={pw} onChange={(e) => setPw(e.target.value)} />
      <button onClick={submit}>{mode === 'in' ? 'Se connecter' : 'Créer mon compte'}</button>{' '}
      <button className="sec" onClick={() => setMode(mode === 'in' ? 'up' : 'in')}>{mode === 'in' ? 'Créer un compte' : 'J’ai déjà un compte'}</button>
      {msg && <p className={msg.startsWith('Compte') ? 'ok' : 'err'}>{msg}</p>}</div>
  );
}
