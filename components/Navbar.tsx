import Link from 'next/link'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function Navbar() {
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const s = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    // hydrate initial
    supabase.auth.getSession().then(res => setUser(res.data.session?.user ?? null))
    return () => { s?.subscription?.unsubscribe?.() }
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  return (
    <nav className="border-b bg-white">
      <div className="container flex items-center justify-between h-14">
        <Link href="/"><a className="font-semibold text-lg">SocialMVP</a></Link>
        <div className="flex items-center gap-4">
          <Link href="/"><a>Feed</a></Link>
          <Link href="/profile/me"><a>Profile</a></Link>
          {user ? (
            <button onClick={signOut} className="text-sm text-red-600">Sign out</button>
          ) : (
            <Link href="/"><a className="text-sm text-blue-600">Sign in</a></Link>
          )}
        </div>
      </div>
    </nav>
  )
}
