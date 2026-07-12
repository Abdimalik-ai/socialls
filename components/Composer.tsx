import React, { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function Composer({ onPosted }: { onPosted?: () => void }) {
  const [content, setContent] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return
    setFile(e.target.files[0])
  }

  const uploadFile = async (file: File) => {
    const path = `${Date.now()}_${file.name}`
    const bucket = process.env.NEXT_PUBLIC_STORAGE_BUCKET || 'public'
    const { error } = await supabase.storage.from(bucket).upload(path, file, { cacheControl: '3600', upsert: false })
    if (error) throw error
    const { data } = supabase.storage.from(bucket).getPublicUrl(path)
    return data.publicUrl
  }

  const submit = async () => {
    try {
      setLoading(true)
      const { data: sessionData } = await supabase.auth.getSession()
      const user = sessionData.session?.user
      if (!user) {
        alert('Please sign in to post')
        return
      }

      // Ensure profile exists or fetch profile.id
      const { data: profile } = await supabase.from('profiles').select('id').eq('auth_uid', user.id).limit(1).single()
      const userId = profile?.id
      let media_url = null
      if (file) {
        media_url = await uploadFile(file)
      }
      const { error } = await supabase.from('posts').insert({
        user_id: userId,
        content,
        media_url
      })
      if (error) throw error
      setContent('')
      setFile(null)
      onPosted?.()
    } catch (err: any) {
      console.error(err)
      alert('Error posting: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-md p-4 mb-6 shadow-sm">
      <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="What's happening?" className="w-full p-2 border rounded" rows={3} />
      <div className="flex items-center justify-between mt-3">
        <input type="file" accept="image/*" onChange={handleFile} />
        <button onClick={submit} disabled={loading || (!content && !file)} className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50">
          {loading ? 'Posting...' : 'Post'}
        </button>
      </div>
    </div>
  )
}
