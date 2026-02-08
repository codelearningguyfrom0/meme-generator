'use client';

import { useState } from 'react';
import { db } from '../lib/db';
import { id } from '@instantdb/react';
import MemeModal from './MemeModal';

export default function MemeCard({ meme, currentUserId }) {
  const { isLoading, user } = db.useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const hasUpvoted = meme.upvotes?.some((upvote) => upvote.user?.id === currentUserId);
  const upvoteCount = meme.upvotes?.length || 0;

  // Handle loading state to prevent hydration issues
  if (isLoading) {
    return null; // Or a loading placeholder
  }

  const handleUpvote = async (e) => {
    e.stopPropagation(); // Prevent opening modal when clicking upvote
    if (!user) return;

    if (hasUpvoted) {
      const upvote = meme.upvotes.find((u) => u.user?.id === user.id);
      if (upvote) {
        db.transact(db.tx.upvotes[upvote.id].delete());
      }
    } else {
      const upvoteId = id();
      db.transact([
        db.tx.upvotes[upvoteId].update({
          createdAt: Date.now(),
        }),
        db.tx.upvotes[upvoteId].link({ meme: meme.id, user: user.id }),
      ]);
    }
  };

  const handleCardClick = () => {
    setIsModalOpen(true);
  };

  return (
    <>
      <div className="meme-card" onClick={handleCardClick}>
        <img src={meme.image?.url} alt="Meme" className="meme-card-image" />
        <div className="meme-card-footer">
          <span className="meme-card-author">by {meme.author?.email || 'Anonymous'}</span>
          <button
            className={`upvote-button ${hasUpvoted ? 'upvoted' : ''}`}
            onClick={handleUpvote}
            disabled={!user}
          >
            <span>👍</span>
            <span className="upvote-count">{upvoteCount}</span>
          </button>
        </div>
      </div>
      <MemeModal meme={meme} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
