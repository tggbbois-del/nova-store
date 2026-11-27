# NOVA STORE

Next.js 14 + Supabase. Variables : NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY (valeurs dans .env.example; déjà par défaut dans lib/supabase.js).

Déploiement : importer le dépôt GitHub dans Vercel (preset Next.js) puis Deploy.
Après le déploiement, ajouter l'URL Vercel dans Supabase > Authentication > URL Configuration (Site URL).
