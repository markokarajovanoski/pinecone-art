// Run by `npm run deploy` before it builds. Without the Supabase values `vite build` still
// succeeds, but it makes the sample site: no real pieces, every order fails and the link
// preview has no picture. Uploading that would replace the live site, so stop here instead.
import { loadEnv } from 'vite';

// The same files and variables `vite build` reads (.env, .env.local, .env.production, …).
const env = loadEnv('production', process.cwd(), 'VITE_');
const REQUIRED = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY'];
// The placeholders from .env.example count as missing.
const isPlaceholder = (value) => value.includes('your-project-ref') || value.endsWith('...');
const missing = REQUIRED.filter((name) => !env[name]?.trim() || isPlaceholder(env[name]));

if (missing.length > 0) {
  console.error(`\nNot deploying: ${missing.join(' and ')} ${missing.length === 1 ? 'is' : 'are'} not set.`);
  console.error('The site would then show the sample pieces and every order would fail.');
  console.error('Copy .env.example to .env.local and fill it in from Supabase → Project Settings → API Keys.\n');
  process.exit(1);
}

console.log(`Deploying with the Supabase project at ${env.VITE_SUPABASE_URL}`);
