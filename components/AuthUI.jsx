'use client';

import { useState } from 'react';
import { db } from '../lib/db';

export default function AuthUI() {
  const [sentEmail, setSentEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const { isLoading, user } = db.useAuth();

  // Prevent hydration mismatch by not rendering until auth state is loaded
  if (isLoading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <p>Loading...</p>
      </div>
    );
  }

  const handleSendCode = async (e) => {
    e.preventDefault();
    const email = e.target.email.value;
    try {
      await db.auth.sendMagicCode({ email });
      setSentEmail(email);
      setError('');
    } catch (err) {
      setError(err.body?.message || 'Failed to send code');
    }
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    const codeValue = e.target.code.value;
    try {
      await db.auth.signInWithMagicCode({ email: sentEmail, code: codeValue });
      setSentEmail('');
      setCode('');
      setError('');
    } catch (err) {
      setError(err.body?.message || 'Invalid code');
    }
  };

  const handleSignOut = () => {
    db.auth.signOut();
  };

  if (user) {
    console.log('AuthUI: User logged in', { userId: user.id, email: user.email, user });
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <p>Signed in as: {user.email || user.id || 'User'}</p>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
          User ID: {user.id}
        </p>
        <button onClick={handleSignOut} className="download-button" style={{ marginTop: '12px' }}>
          Sign Out
        </button>
      </div>
    );
  }
  
  console.log('AuthUI: No user', { isLoading, user });

  if (!sentEmail) {
    return (
      <div style={{ padding: '24px', maxWidth: '400px', margin: '0 auto' }}>
        <h2 style={{ marginBottom: '16px' }}>Sign In</h2>
        <p style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>
          Enter your email, and we'll send you a verification code.
        </p>
        {error && <p style={{ color: 'var(--primary-color)', marginBottom: '12px' }}>{error}</p>}
        <form onSubmit={handleSendCode}>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            required
            className="text-input"
            style={{ width: '100%', marginBottom: '12px' }}
          />
          <button type="submit" className="download-button" style={{ width: '100%' }}>
            Send Code
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', maxWidth: '400px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '16px' }}>Enter Code</h2>
      <p style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>
        We sent a code to <strong>{sentEmail}</strong>. Check your email and enter it below.
      </p>
      {error && <p style={{ color: 'var(--primary-color)', marginBottom: '12px' }}>{error}</p>}
      <form onSubmit={handleSignIn}>
        <input
          type="text"
          name="code"
          placeholder="123456..."
          required
          className="text-input"
          style={{ width: '100%', marginBottom: '12px' }}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <button type="submit" className="download-button" style={{ width: '100%' }}>
          Verify Code
        </button>
      </form>
      <button
        onClick={() => {
          setSentEmail('');
          setCode('');
          setError('');
        }}
        className="delete-text-button"
        style={{ width: '100%', marginTop: '12px' }}
      >
        Back
      </button>
    </div>
  );
}
