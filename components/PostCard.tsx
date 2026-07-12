import React from 'react'

type Props = {
  post: any
}

export default function PostCard({ post }: Props) {
  return (
    <div className="bg-white rounded-md shadow-sm p-4 mb-4">
      <div className="flex items-center gap-3">
        <img src={post.profiles?.avatar_url || '/avatar-placeholder.png'} alt="avatar" className="w-10 h-10 rounded-full object-cover" />
        <div>
          <div className="font-semibold">{post.profiles?.handle ?? 'unknown'}</div>
          <div className="text-xs text-gray-500">{new Date(post.created_at).toLocaleString()}</div>
        </div>
      </div>
      <div className="mt-3 text-gray-800 whitespace-pre-wrap">{post.content}</div>
      {post.media_url && (
        <img src={post.media_url} alt="media" className="mt-3 rounded-md max-h-96 w-full object-cover" />
      )}
    </div>
  )
}
