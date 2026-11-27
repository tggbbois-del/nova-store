'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/useAuth';
export default function Admin() {
  const { profile, loading } = useAuth();
  const [stats, setStats] = useState(null);
  const [apps, setApps] = useState([]);
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    const s = await supabase.rpc('admin_stats'); setStats(s.data);
    const a = await supabase.from('apps').select('id,name,status,developer_id,created_at').order('created_at', { ascending: false }); setApps(a.data || []);
    const u = await supabase.from('profiles').select('id,username,display_name,role,banned,created_at').order('created_at', { ascending: false }); setUsers(u.data || []);
  }, []);
  useEffect(() => { if (profile?.role === 'admin') load(); }, [profile, load]);
  if (loading) return <p className="mut">Chargement…</p>;
  if (profile?.role !== 'admin') return <p className="err">Accès réservé aux administrateurs.</p>;
  async function setStatus(id, status) {
    let reason = null;
    if (status === 'rejected') reason = prompt('Motif du refus ?') || null;
    const { error } = await supabase.from('apps').update({ status, rejection_reason: reason }).eq('id', id);
    setMsg(error ? error.message : ''); load();
  }
  async function role(id, r) { const { error } = await supabase.rpc('admin_set_role', { target: id, new_role: r }); setMsg(error ? error.message : ''); load(); }
  async function ban(id, b) { const { error } = await supabase.rpc('admin_set_banned', { target: id, b }); setMsg(error ? error.message : ''); load(); }
  return (<>
    <h2>Statistiques</h2>
    <pre className="card mut" style={{ overflow: 'auto' }}>{JSON.stringify(stats, null, 2)}</pre>
    {msg && <p className="err">{msg}</p>}
    <h2>Applications</h2>
    {apps.map((a) => <div key={a.id} className="card"><Link href={`/apps/${a.id}`}><b>{a.name}</b></Link> <span className="mut">· {a.status}</span><div style={{ marginTop: 8 }}>
      <button onClick={() => setStatus(a.id, 'published')}>Publier</button>{' '}
      <button className="sec" onClick={() => setStatus(a.id, 'rejected')}>Refuser</button>{' '}
      <button className="red" onClick={() => setStatus(a.id, 'removed')}>Retirer</button></div></div>)}
    <h2>Utilisateurs</h2>
    {users.map((u) => <div key={u.id} className="card"><b>{u.display_name || u.username || u.id.slice(0, 8)}</b> <span className="mut">· {u.role}{u.banned ? ' · banni' : ''}</span>
      <div style={{ marginTop: 8 }}>
        {['user', 'developer', 'admin'].map((r) => <button key={r} className="sec" disabled={u.role === r} onClick={() => role(u.id, r)}>{r}</button>)}{' '}
        <button className="red" onClick={() => ban(u.id, !u.banned)}>{u.banned ? 'Débannir' : 'Bannir'}</button></div></div>)}
  </>);
}
