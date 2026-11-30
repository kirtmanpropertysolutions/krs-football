// Daily keep-alive. Free Supabase projects pause after about a week with
// no database activity, which takes the whole app down for players.
// A Vercel cron (vercel.json) calls this once a day; it runs one tiny
// read so the project always counts as active.
//
// Uses only the public URL and publishable key already baked into the
// frontend. Returns nothing sensitive.
import { createClient } from '@supabase/supabase-js'

export default async function handler(req, res) {
  const url = process.env.VITE_SUPABASE_URL?.trim()
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!url || !key) return res.status(500).json({ ok: false, error: 'missing env' })

  const supabase = createClient(url, key, { auth: { persistSession: false } })
  const { error } = await supabase.from('schools').select('id', { head: true, count: 'exact' }).limit(1)
  return res.status(error ? 502 : 200).json({ ok: !error, at: new Date().toISOString(), error: error?.message || null })
}
