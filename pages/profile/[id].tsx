import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import { supabase } from '@/lib/supabaseClient'
import PostCard from '@/components/PostCard'

export default function ProfilePage() {
  const router = useRouter()
  const { id } = router.query
  const [profile, setProfile] = useState<any>(null)
  const [posts, setPosts] = useState<any[]>([])

  useEffect(() => {
    if (!id) return
    ;(async () => {
      const { data: p } = await supabase.from('profiles').select('*').or(`id.eq.${id},handle.eq.${id}`).limit(1).single()
      setProfile(p)
      const { data: ps } = await supabase.from('posts').select('*, profiles:profiles(*)').eq('user_id', p?.id).order('created_at', { ascending: false })
      setPosts(ps ?? [])
    })()
  }, [id])

  if (!profile) {
    return (
      <div>
        <Navbar />
        <main className="container py-6">Loading profile…</main>
      </div>
    )
  }

  return (
    <div>
      <Navbar />
      <main className="container py-6">
        <div className="bg-white p-4 rounded shadow mb-6">
          <div className="flex items-center gap-4">
            <img src={profile.avatar_url || '/avatar-placeholder.png'} className="w-20 h-20 rounded-full object-cover" />
            <div>
              <div className="text-xl font-semibold">{profile.handle || profile.name}</div>
              <div className="text-sm text-gray-600">{profile.bio}</div>
            </div>
          </div>
        </div>

        {posts.map(p => <PostCard key={p.id} post={p} />)}
      </main>
    </div>
  )
}
