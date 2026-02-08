'use client';

import { useState } from 'react';
import { DEFAULT_FONT_SIZE, DEFAULT_TEXT_COLOR } from '../lib/memeEditor';

const TEMPLATE_IMAGES = [
  '/Assets/alex-radelich-2gYsZUmockw-unsplash.jpg',
  '/Assets/arno-senoner-iCzxZ4dPz_0-unsplash.jpg',
  '/Assets/echo-RXUUv2culkI-unsplash.jpg',
  '/Assets/ks-kyung-nie31AKyPHI-unsplash.jpg',
  '/Assets/raoul-droog-yMSecCHsIBc-unsplash.jpg',
  '/Assets/viktor-bystrov-lh8ixHx94YQ-unsplash.jpg',
  '/Assets/vladyslav-melnyk-DndGvxWpAuY-unsplash.jpg',
];

export default function MemeEditor({
  textBlocks,
  selectedTextId,
  onAddText,
  onRemoveText,
  onSelectText,
  onUpdateText,
  onTemplateSelect,
  onFileUpload,
  hasImage,
  onPostMeme,
  isPosting,
  user,
}) {
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  const handleTemplateClick = (src, index) => {
    setSelectedTemplate(index);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (img.complete && img.naturalWidth > 0) {
        onTemplateSelect(img);
      }
    };
    img.onerror = (e) => {
      console.error('Failed to load template image:', src, e);
      alert('Failed to load template image. Please try another template.');
    };
    img.src = src;
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedTemplate(null);
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => onFileUpload(img);
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const selectedBlock = selectedTextId
    ? textBlocks.find((b) => b.id === selectedTextId)
    : null;

  return (
    <div className="editor-panel">
      <div className="panel-header">
        <h2>Editor</h2>
      </div>

      <div className="controls">
        <div className="control-section">
          <span className="section-label">
            <span className="label-icon">🖼</span>
            Templates
          </span>
          <div className="template-grid">
            {TEMPLATE_IMAGES.map((src, index) => (
              <button
                key={index}
                type="button"
                className={`template-card ${selectedTemplate === index ? 'selected' : ''}`}
                aria-label={`Use template ${index + 1}`}
                onClick={() => handleTemplateClick(src, index)}
              >
                <img src={src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </div>

        <div className="control-section">
          <label className="section-label" htmlFor="imageInput">
            <span className="label-icon">📷</span>
            Or upload your own
          </label>
          <div className="file-upload-wrapper">
            <input
              type="file"
              id="imageInput"
              accept="image/*"
              className="file-input"
              onChange={handleFileChange}
            />
            <label htmlFor="imageInput" className="file-upload-label">
              <span className="upload-icon">📤</span>
              <span className="upload-text">Choose an image</span>
            </label>
          </div>
        </div>

        <div className="control-section">
          <span className="section-label">
            <span className="label-icon">✏️</span>
            Text
          </span>
          <button type="button" className="add-text-button" onClick={onAddText}>
            <span className="button-icon">➕</span>
            Add Text
          </button>
          <div className="text-blocks-list" role="list">
            {textBlocks.map((block) => (
              <button
                key={block.id}
                type="button"
                className={`text-block-item ${block.id === selectedTextId ? 'selected' : ''}`}
                onClick={() => onSelectText(block.id)}
                title={block.text || 'Empty'}
              >
                {(block.text || 'Empty') + (block.text && block.text.length > 20 ? '…' : '')}
              </button>
            ))}
          </div>
        </div>

        {selectedBlock && (
          <div className="control-section selected-text-panel">
            <span className="section-label">Selected Text</span>
            <label className="input-label" htmlFor="selectedTextInput">
              Content
            </label>
            <input
              type="text"
              id="selectedTextInput"
              className="text-input"
              placeholder="Edit text..."
              value={selectedBlock.text}
              onChange={(e) => {
                const updated = { ...selectedBlock, text: e.target.value };
                onUpdateText(updated);
              }}
            />
            <div className="selected-text-row">
              <label className="input-label" htmlFor="selectedTextSize">
                Size
              </label>
              <span className="value-display">{selectedBlock.fontSize}px</span>
            </div>
            <div className="slider-wrapper">
              <input
                type="range"
                id="selectedTextSize"
                className="slider"
                min="16"
                max="120"
                value={selectedBlock.fontSize}
                onChange={(e) => {
                  const updated = { ...selectedBlock, fontSize: parseInt(e.target.value) };
                  onUpdateText(updated);
                }}
              />
            </div>
            <div className="selected-text-row">
              <label className="input-label" htmlFor="selectedTextColor">
                Color
              </label>
              <span className="color-value">{selectedBlock.color}</span>
            </div>
            <div className="color-picker-wrapper">
              <input
                type="color"
                id="selectedTextColor"
                className="color-picker"
                value={selectedBlock.color}
                onChange={(e) => {
                  const updated = { ...selectedBlock, color: e.target.value };
                  onUpdateText(updated);
                }}
              />
            </div>
            <button
              type="button"
              className="delete-text-button"
              onClick={() => onRemoveText(selectedBlock.id)}
            >
              <span className="button-icon">🗑</span>
              Remove
            </button>
          </div>
        )}

        <div className="control-section">
          {user && hasImage && (
            <button
              className="download-button"
              disabled={isPosting}
              onClick={onPostMeme}
            >
              <span className="button-icon">📤</span>
              <span>{isPosting ? 'Posting...' : 'Post Meme'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
