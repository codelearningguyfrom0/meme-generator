'use client';

import { db } from '../lib/db';
import MemeCard from './MemeCard';

export default function MemeFeed() {
  const { isLoading, error, data } = db.useQuery({
    memes: {
      $: {
        order: { createdAt: 'desc' },
      },
      image: {},
      author: {},
      upvotes: {
        user: {},
      },
    },
  });

  const { isLoading: authLoading, user } = db.useAuth();
  const currentUserId = user?.id;

  // Wait for auth to load before rendering
  if (authLoading) {
    return (
      <div style={{ padding: '48px', textAlign: 'center' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div style={{ padding: '48px', textAlign: 'center' }}>
        <p>Loading memes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '48px', textAlign: 'center' }}>
        <p style={{ color: 'var(--primary-color)' }}>Error: {error.message}</p>
      </div>
    );
  }

  const memes = data?.memes || [];

  if (memes.length === 0) {
    return (
      <div style={{ padding: '48px', textAlign: 'center' }}>
        <p>No memes yet. Be the first to post one!</p>
      </div>
    );
  }

  return (
    <div className="feed-grid">
      {memes.map((meme) => (
        <MemeCard key={meme.id} meme={meme} currentUserId={currentUserId} />
      ))}
    </div>
  );
}
