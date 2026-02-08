'use client';

import Link from 'next/link';
import MemeFeed from '../../components/MemeFeed';

export default function FeedPage() {
  return (
    <div className="app-wrapper">
      <header className="app-header">
        <h1 className="app-title">Meme Feed</h1>
        <p className="app-subtitle">Browse community memes</p>
      </header>

      <nav className="nav">
        <Link href="/" className="nav-link">
          Home
        </Link>
        <Link href="/create" className="nav-link">
          Create Meme
        </Link>
        <Link href="/feed" className="nav-link active">
          Feed
        </Link>
      </nav>

      <MemeFeed />
    </div>
  );
}
