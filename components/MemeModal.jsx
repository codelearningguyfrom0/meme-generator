'use client';

import { useEffect } from 'react';

export default function MemeModal({ meme, isOpen, onClose }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !meme) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="meme-modal-backdrop" onClick={handleBackdropClick}>
      <div className="meme-modal-content">
        <button className="meme-modal-close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <img src={meme.image?.url} alt="Meme" className="meme-modal-image" />
        <div className="meme-modal-footer">
          <span className="meme-modal-author">by {meme.author?.email || 'Anonymous'}</span>
        </div>
      </div>
    </div>
  );
}
