'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { db } from '../../lib/db';
import { id } from '@instantdb/react';
import { DEFAULT_FONT_SIZE, DEFAULT_TEXT_COLOR, INITIAL_CANVAS_WIDTH, INITIAL_CANVAS_HEIGHT } from '../../lib/memeEditor';
import MemeCanvas from '../../components/MemeCanvas';
import MemeEditor from '../../components/MemeEditor';
import AuthUI from '../../components/AuthUI';

let nextId = 1;

export default function CreatePage() {
  const [image, setImage] = useState(null);
  const [textBlocks, setTextBlocks] = useState([]);
  const [selectedTextId, setSelectedTextId] = useState(null);
  const [isPosting, setIsPosting] = useState(false);
  const canvasRef = useRef(null);
  const { isLoading, user } = db.useAuth();

  // Prevent hydration mismatch
  if (isLoading) {
    return (
      <div className="app-wrapper">
        <header className="app-header">
          <h1 className="app-title">Meme Generator</h1>
          <p className="app-subtitle">Loading...</p>
        </header>
      </div>
    );
  }

  const handleAddText = () => {
    // Get current canvas dimensions (accounts for image scaling)
    const canvasDims = canvasRef.current?.getCanvasDimensions?.() || {
      width: INITIAL_CANVAS_WIDTH,
      height: INITIAL_CANVAS_HEIGHT,
    };
    
    const block = {
      id: nextId++,
      text: 'New text',
      x: canvasDims.width / 2,
      y: canvasDims.height / 2,
      fontSize: DEFAULT_FONT_SIZE,
      color: DEFAULT_TEXT_COLOR,
      width: 0,
      height: 0,
    };
    setTextBlocks([...textBlocks, block]);
    setSelectedTextId(block.id);
  };

  const handleRemoveText = (id) => {
    const updated = textBlocks.filter((b) => b.id !== id);
    setTextBlocks(updated);
    if (selectedTextId === id) {
      setSelectedTextId(updated.length > 0 ? updated[0].id : null);
    }
  };

  const handleSelectText = (id) => {
    setSelectedTextId(id);
  };

  const handleUpdateText = (updatedBlock) => {
    const updated = textBlocks.map((b) => (b.id === updatedBlock.id ? updatedBlock : b));
    setTextBlocks(updated);
  };

  const handleTemplateSelect = (img) => {
    setImage(img);
  };

  const handleFileUpload = (img) => {
    setImage(img);
  };

  const handleDownload = () => {
    if (!image || !canvasRef.current) return;
    canvasRef.current.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'meme.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  const handlePostMeme = async () => {
    console.log('Post meme clicked', { hasImage: !!image, hasUser: !!user, userId: user?.id, userEmail: user?.email });
    
    if (!image || !user || !canvasRef.current || isPosting) {
      if (!user) {
        alert('Please sign in to post memes');
      }
      return;
    }

    setIsPosting(true);
    try {
      canvasRef.current.toBlob(async (blob) => {
        if (!blob) {
          alert('Failed to generate image. Please try again.');
          setIsPosting(false);
          return;
        }

        try {
          // Verify user is still authenticated
          const currentUser = await db.getAuth();
          console.log('Current user from getAuth:', currentUser);
          
          if (!currentUser || !currentUser.id) {
            alert('Session expired. Please sign in again.');
            setIsPosting(false);
            return;
          }

          const file = new File([blob], `meme-${Date.now()}.png`, { type: 'image/png' });
          const path = `memes/${currentUser.id}/${Date.now()}.png`;

          console.log('Uploading file...', { 
            path, 
            size: file.size, 
            userId: currentUser.id,
            userEmail: currentUser.email,
            hasStorage: !!db.storage,
            storageMethods: Object.keys(db.storage || {}),
          });
          
          const uploadResult = await db.storage.uploadFile(path, file, {
            contentType: 'image/png',
          });

          console.log('Upload result:', uploadResult);
          
          if (!uploadResult || !uploadResult.data || !uploadResult.data.id) {
            throw new Error('File upload did not return file ID');
          }

          const fileId = uploadResult.data.id;
          const memeId = id();
          const createdAt = Date.now();

          console.log('Creating meme transaction...', { memeId, fileId, authorId: currentUser.id, path, createdAt });
          
          // Create meme and link in one transaction
          await db.transact([
            db.tx.memes[memeId].update({
              createdAt,
              path,
            }),
            db.tx.memes[memeId].link({ image: fileId, author: currentUser.id }),
          ]);

          console.log('Meme posted successfully!');
          alert('Meme posted successfully!');
          setImage(null);
          setTextBlocks([]);
          setSelectedTextId(null);
        } catch (err) {
          console.error('Error posting meme:', err);
          console.error('Error details:', {
            message: err.message,
            body: err.body,
            code: err.code,
            status: err.status,
            stack: err.stack,
          });
          
          let errorMessage = 'Failed to post meme. ';
          if (err.message?.includes('storage-permission')) {
            errorMessage += 'Storage permissions not configured. Please make sure you ran: npx instant-cli@latest push perms';
          } else if (err.message?.includes('Permission denied')) {
            errorMessage += 'Permission denied. Make sure you are signed in and permissions are pushed.';
          } else {
            errorMessage += err.message || 'Please try again.';
          }
          
          alert(errorMessage);
        } finally {
          setIsPosting(false);
        }
      }, 'image/png');
    } catch (err) {
      console.error('Error generating blob:', err);
      alert('Failed to generate image. Please try again.');
      setIsPosting(false);
    }
  };

  if (!user) {
    return (
      <div className="app-wrapper">
        <header className="app-header">
          <h1 className="app-title">Meme Generator</h1>
          <p className="app-subtitle">Sign in to create memes</p>
        </header>
        <AuthUI />
      </div>
    );
  }

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <h1 className="app-title">Meme Generator</h1>
        <p className="app-subtitle">Create hilarious memes in seconds</p>
        {user && (
          <p style={{ marginTop: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Signed in as: {user.email || user.id || 'User'}
          </p>
        )}
      </header>

      <nav className="nav">
        <Link href="/" className="nav-link">
          Home
        </Link>
        <Link href="/create" className="nav-link active">
          Create Meme
        </Link>
        <Link href="/feed" className="nav-link">
          Feed
        </Link>
        {user && (
          <button
            onClick={() => db.auth.signOut()}
            className="nav-link"
            style={{ marginLeft: 'auto', cursor: 'pointer', border: 'none', background: 'transparent' }}
          >
            Sign Out
          </button>
        )}
      </nav>

      <div className="main-container">
        <MemeEditor
          textBlocks={textBlocks}
          selectedTextId={selectedTextId}
          onAddText={handleAddText}
          onRemoveText={handleRemoveText}
          onSelectText={handleSelectText}
          onUpdateText={handleUpdateText}
          onTemplateSelect={handleTemplateSelect}
          onFileUpload={handleFileUpload}
          hasImage={!!image}
          onPostMeme={handlePostMeme}
          isPosting={isPosting}
          user={user}
        />

        <div className="preview-panel">
          <div className="panel-header">
            <h2>Preview</h2>
          </div>
          <MemeCanvas
            ref={canvasRef}
            image={image}
            textBlocks={textBlocks}
            selectedTextId={selectedTextId}
            onTextBlocksChange={setTextBlocks}
            onSelectText={setSelectedTextId}
          />
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '24px' }}>
        <button onClick={handleDownload} className="download-button" disabled={!image}>
          <span className="button-icon">💾</span>
          <span>Download Meme</span>
        </button>
      </div>
    </div>
  );
}
