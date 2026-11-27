import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ldevtiormodhbnumkdki.supabase.co';
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_QEpTeRyrzTy5hGIO60RZDQ_FLRUVYpF';
export const supabase = createClient(url, key);
export const assetUrl = (path) => supabase.storage.from('app-assets').getPublicUrl(path).data.publicUrl;
export const fmtSize = (b) => (b ? (b / 1048576).toFixed(1) + ' Mo' : '—');
