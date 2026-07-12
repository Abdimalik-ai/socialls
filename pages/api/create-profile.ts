import type { NextApiRequest, NextApiResponse } from 'next'
import { supabase } from '@/lib/supabaseClient'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // This endpoint can be used to create a profile for a newly-signed user.
  if (req.method !== 'POST') return res.status(405).end()
  const { auth_uid, handle, name } = req.body
  if (!auth_uid || !handle) return res.status(400).json({ error: 'Missing fields' })
  const { error, data } = await supabase.from('profiles').insert({ auth_uid, handle, name }).select().single()
  if (error) return res.status(500).json({ error })
  res.status(200).json({ profile: data })
}
