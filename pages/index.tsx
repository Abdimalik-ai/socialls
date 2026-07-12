import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import Navbar from '@/components/Navbar'
import Composer from '@/components/Composer'
import PostCard from '@/components/PostCard'

export default function Home() {
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchPosts = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('posts')
      .select('*, profiles:profiles(*)')
      .order('created_at', { ascending: false })
      .limit(50)
    if (error) {
      console.error(error)
      setLoading(false)
      return
    }
    setPosts(data ?? [])
    setLoading(false)
  }

  useEffect(() => {
    fetchPosts()
    // Realtime subscription to posts table
    const sub = supabase.channel('public:posts')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, payload => {
        // simple re-fetch on changes
        fetchPosts()
      })
      .subscribe()
    return () => { sub.unsubscribe() }
  }, [])

  return (
    <div>
      <Navbar />
      <main className="container py-6">
        <Composer onPosted={fetchPosts} />
        {loading ? <div>Loading...</div> : posts.map(p => <PostCard key={p.id} post={p} />)}
      </main>
    </div>
  )
}
