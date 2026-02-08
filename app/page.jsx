import Link from 'next/link';

export default function Home() {
  return (
    <div className="app-wrapper">
      <header className="app-header">
        <h1 className="app-title">Meme Generator</h1>
        <p className="app-subtitle">Create hilarious memes in seconds</p>
      </header>

      <nav className="nav">
        <Link href="/create" className="nav-link">
          Create Meme
        </Link>
        <Link href="/feed" className="nav-link">
          Feed
        </Link>
      </nav>

      <div style={{ textAlign: 'center', padding: '48px' }}>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
          Welcome to the Meme Generator!
        </p>
        <p style={{ color: 'var(--text-secondary)' }}>
          Create your own memes or browse the community feed.
        </p>
      </div>
    </div>
  );
}
