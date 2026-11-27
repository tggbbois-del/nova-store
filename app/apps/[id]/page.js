'use client';
import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { supabase, fmtSize } from '../../../lib/supabase';
import { useAuth } from '../../../lib/useAuth';
export default function AppPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [app, setApp] = useState(null);
  const [ver, setVer] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [fav, setFav] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    const { data: a } = await supabase.from('apps').select('*').eq('id', id).maybeSingle();
    setApp(a);
    const { data: v } = await supabase.from('app_versions').select('*').eq('app_id', id).order('version_code', { ascending: false }).limit(1);
    setVer(v?.[0] || null);
    const { data: r } = await supabase.from('reviews').select('*').eq('app_id', id).order('created_at', { ascending: false });
    setReviews(r || []);
    if (user) {
      const { data: f } = await supabase.from('favorites').select('app_id').eq('app_id', id).eq('user_id', user.id);
      setFav(!!f?.length);
    }
  }, [id, user]);
  useEffect(() => { load(); }, [load]);
  async function download() {
    setMsg('');
    if (!ver) return setMsg('Aucun fichier disponible.');
    const { data, error } = await supabase.storage.from('apks').createSignedUrl(ver.apk_path, 120, { download: true });
    if (error) return setMsg(error.message);
    await supabase.rpc('register_download', { p_app: id, p_version: ver.id });
    window.location.href = data.signedUrl;
  }
  async function toggleFav() {
    if (!user) return setMsg('Connectez-vous pour utiliser les favoris.');
    if (fav) await supabase.from('favorites').delete().eq('app_id', id).eq('user_id', user.id);
    else await supabase.from('favorites').insert({ app_id: id, user_id: user.id });
    load();
  }
  async function sendReview() {
    if (!user) return setMsg('Connectez-vous pour laisser un avis.');
    const { error } = await supabase.from('reviews').insert({ app_id: id, user_id: user.id, rating, comment });
    setMsg(error ? error.message : ''); setComment(''); load();
  }
  if (!app) return <p className="mut">Chargement… (ou application introuvable)</p>;
  return (<>
    <div className="row">
      {app.icon_url ? <img className="icon" src={app.icon_url} alt="" /> : <div className="icon" />}
      <div style={{ flex: 1 }}><h2>{app.name}</h2>
        <div className="mut">⭐ {Number(app.rating_avg).toFixed(1)} ({app.rating_count}) · ⬇ {app.download_count}</div>
        <div className="mut">v{ver?.version_name || '—'} · {fmtSize(ver?.size_bytes)}</div></div>
      <button className="sec" onClick={toggleFav}>{fav ? '♥' : '♡'}</button>
    </div>
    {app.status !== 'published' && <p className="err">Statut : {app.status}{app.rejection_reason ? ' — ' + app.rejection_reason : ''}</p>}
    <p><button onClick={download}>⬇ Télécharger l’APK</button></p>
    {msg && <p className="err">{msg}</p>}
    <div className="shots">{(app.screenshots || []).map((s) => <img key={s} src={s} alt="" />)}</div>
    <div className="card"><p>{app.description}</p>{ver?.changelog && <p className="mut">Nouveautés : {ver.changelog}</p>}</div>
    <h3>Avis</h3>
    <div className="card">
      <select value={rating} onChange={(e) => setRating(+e.target.value)}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'⭐'.repeat(n)}</option>)}</select>
      <textarea placeholder="Votre commentaire" value={comment} onChange={(e) => setComment(e.target.value)} />
      <button onClick={sendReview}>Publier l’avis</button>
    </div>
    {reviews.map((r) => <div key={r.id} className="card">{'⭐'.repeat(r.rating)}<div>{r.comment}</div></div>)}
  </>);
}
