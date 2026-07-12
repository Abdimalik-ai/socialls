import '@/styles/globals.css'
import type { AppProps } from 'next/app'
import Head from 'next/head'
import { useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'

async function ensureProfileForUser(user: any) {
  if (!user) return
  try {
    // check if profile exists
    const { data: existing, error: selectErr } = await supabase
      .from('profiles')
      .select('id')
      .eq('auth_uid', user.id)
      .limit(1)
      .single()

    if (selectErr && selectErr.code !== 'PGRST116') {
      // PGRST116 sometimes appears when no rows — ignore generic "no rows" style message
      console.warn('profiles select warning:', selectErr.message || selectErr)
    }
    if (existing?.id) return // already exists

    // create a handle from email if available
    const email = user.email ?? ''
    const candidateHandle = (user.user_metadata?.full_name ||
      email.split('@')[0] ||
      `user_${user.id.slice(0, 6)}`)
      .replace(/[^\w\-_.]/g, '')
      .toLowerCase()

    const payload = {
      auth_uid: user.id,
      handle: candidateHandle,
      name: user.user_metadata?.full_name ?? null,
      avatar_url: user.user_metadata?.avatar_url ?? null
    }

    const { error: insertErr } = await supabase.from('profiles').insert(payload)
    if (insertErr) {
      // Common cause: RLS/policy blocking insert. Log a clear message.
      console.error('Could not create profile row (likely RLS/policy issue):', insertErr)
      // Surface a user-friendly message in console to help debugging
      console.info('If you see a permission error, run the SQL policies in the README or paste the SQL I gave you into Supabase SQL editor.')
    } else {
      console.log('Profile row created for', user.id)
    }
  } catch (e) {
    console.error('ensureProfileForUser error', e)
  }
}

export default function App({ Component, pageProps }: AppProps) {
  useEffect(() => {
    // On initial load, if there is a session create/ensure profile
    supabase.auth.getSession().then(res => {
      const user = res.data.session?.user ?? null
      if (user) ensureProfileForUser(user)
    })

    // Subscribe to future auth state changes (sign-in)
    const {
      subscription
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null
      if (user) {
        ensureProfileForUser(user)
      }
    })
    return () => {
      subscription?.unsubscribe()
    }
  }, [])

  return (
    <>
      <Head>
        <title>Social MVP</title>
        <meta name="viewport" content="width=device-width,initial-scale=1" />
      </Head>
      <Component {...pageProps} />
    </>
  )
}
