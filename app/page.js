'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
export default function Home() {
  const [apps, setApps] = useState([]);
  const [cats, setCats] = useState([]);
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('created_at');
  const [err, setErr] = useState('');
  useEffect(() => {
    supabase.from('categories').select('*').order('sort_order').then(({ data }) => setCats(data || []));
  }, []);
  useEffect(() => {
    supabase.from('apps').select('id,name,short_description,icon_url,rating_avg,download_count,category_id')
      .eq('status', 'published').order(sort, { ascending: false })
      .then(({ data, error }) => { if (error) setErr(error.message); setApps(data || []); });
  }, [sort]);
  const list = apps.filter((a) => (cat === 'all' || a.category_id === cat) && a.name.toLowerCase().includes(q.toLowerCase()));
  return (<>
    <input placeholder="🔍 Rechercher une application" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="chips">
      <a className={'chip' + (cat === 'all' ? ' on' : '')} onClick={() => setCat('all')}>Tout</a>
      {cats.map((c) => <a key={c.id} className={'chip' + (cat === c.id ? ' on' : '')} onClick={() => setCat(c.id)}>{c.icon} {c.name}</a>)}
    </div>
    <div className="chips">
      {[['created_at', 'Nouveautés'], ['download_count', 'Populaires'], ['rating_avg', 'Mieux notées']].map(([k, l]) =>
        <a key={k} className={'chip' + (sort === k ? ' on' : '')} onClick={() => setSort(k)}>{l}</a>)}
    </div>
    {err && <p className="err">{err}</p>}
    {list.length === 0 && <p className="mut">Aucune application publiée pour le moment.</p>}
    {list.map((a) => (
      <Link key={a.id} href={`/apps/${a.id}`} className="card row">
        {a.icon_url ? <img className="icon" src={a.icon_url} alt="" /> : <div className="icon" />}
        <div><b>{a.name}</b><div className="mut">{a.short_description}</div>
          <div className="mut">⭐ {Number(a.rating_avg).toFixed(1)} · ⬇ {a.download_count}</div></div>
      </Link>
    ))}
  </>);
}
