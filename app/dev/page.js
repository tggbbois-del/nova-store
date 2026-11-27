'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { supabase, assetUrl } from '../../lib/supabase';
import { useAuth } from '../../lib/useAuth';
export default function Dev() {
  const { user, profile, loading, reload } = useAuth();
  const [cats, setCats] = useState([]);
  const [mine, setMine] = useState([]);
  const [f, setF] = useState({ name: '', short: '', desc: '', cat: '', vname: '1.0.0', change: '' });
  const [icon, setIcon] = useState(null);
  const [shots, setShots] = useState([]);
  const [apk, setApk] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase.from('apps').select('*').eq('developer_id', user.id).order('created_at', { ascending: false });
    setMine(data || []);
  }, [user]);
  useEffect(() => { supabase.from('categories').select('*').order('sort_order').then(({ data }) => setCats(data || [])); }, []);
  useEffect(() => { load(); }, [load]);
  if (loading) return <p className="mut">Chargement…</p>;
  if (!user) return <p>Veuillez vous <Link href="/login"><u>connecter</u></Link>.</p>;
  if (profile?.role === 'user') return (
    <div className="card"><h2>Devenir développeur</h2><p className="mut">Publiez vos applications Android sur NOVA STORE. Chaque application est validée par un administrateur.</p>
      <button onClick={async () => { const { error } = await supabase.rpc('become_developer'); if (error) setMsg(error.message); else reload(); }}>Activer mon compte développeur</button>
      {msg && <p className="err">{msg}</p>}</div>
  );
  async function up(bucket, path, file) {
    const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true, contentType: file.type || undefined });
    if (error) throw error;
  }
  async function publish() {
    setMsg(''); setBusy(true);
    try {
      if (!f.name || !apk) throw new Error('Nom et fichier APK obligatoires.');
      const { data: app, error } = await supabase.from('apps').insert({
        developer_id: user.id, category_id: f.cat || null, name: f.name, short_description: f.short, description: f.desc }).select().single();
      if (error) throw error;
      const base = `${user.id}/${app.id}`;
      let icon_url = null; const screenshots = [];
      if (icon) { const p = `${base}/icon-${Date.now()}`; await up('app-assets', p, icon); icon_url = assetUrl(p); }
      for (const [i, s] of shots.entries()) { const p = `${base}/shot-${i}-${Date.now()}`; await up('app-assets', p, s); screenshots.push(assetUrl(p)); }
      const apk_path = `${base}/${Date.now()}.apk`;
      await up('apks', apk_path, new File([apk], 'app.apk', { type: 'application/vnd.android.package-archive' }));
      const { error: e2 } = await supabase.from('app_versions').insert({ app_id: app.id, version_name: f.vname, apk_path, size_bytes: apk.size, changelog: f.change });
      if (e2) throw e2;
      await supabase.from('apps').update({ icon_url, screenshots }).eq('id', app.id);
      setMsg('Application envoyée. Elle sera visible après validation par un administrateur.');
      load();
    } catch (e) { setMsg(e.message || String(e)); }
    setBusy(false);
  }
  async function remove(id) { if (confirm('Supprimer cette application ?')) { await supabase.from('apps').delete().eq('id', id); load(); } }
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (<>
    <h2>Publier une application</h2>
    <div className="card">
      <input placeholder="Nom" value={f.name} onChange={set('name')} />
      <input placeholder="Description courte (120 car. max)" value={f.short} onChange={set('short')} />
      <textarea placeholder="Description" value={f.desc} onChange={set('desc')} />
      <select value={f.cat} onChange={set('cat')}><option value="">Catégorie</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <input placeholder="Version (ex. 1.0.0)" value={f.vname} onChange={set('vname')} />
      <input placeholder="Nouveautés de la version" value={f.change} onChange={set('change')} />
      <label className="mut">Icône (PNG/JPEG/WebP, 5 Mo max)</label><input type="file" accept="image/*" onChange={(e) => setIcon(e.target.files[0])} />
      <label className="mut">Captures d’écran</label><input type="file" accept="image/*" multiple onChange={(e) => setShots([...e.target.files])} />
      <label className="mut">Fichier APK (50 Mo max)</label><input type="file" accept=".apk" onChange={(e) => setApk(e.target.files[0])} />
      <button disabled={busy} onClick={publish}>{busy ? 'Envoi…' : 'Envoyer pour validation'}</button>
      {msg && <p className={msg.startsWith('Application') ? 'ok' : 'err'}>{msg}</p>}
    </div>
    <h2>Mes applications</h2>
    {mine.map((a) => <div key={a.id} className="card row"><div style={{ flex: 1 }}><Link href={`/apps/${a.id}`}><b>{a.name}</b></Link>
      <div className="mut">{a.status} · ⬇ {a.download_count}{a.rejection_reason ? ' · ' + a.rejection_reason : ''}</div></div>
      <button className="red" onClick={() => remove(a.id)}>Supprimer</button></div>)}
  </>);
}
