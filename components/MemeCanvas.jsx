'use client';

import { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import {
  drawCanvas,
  toCanvasCoords,
  getTextAtPoint,
  getHandleAtPoint,
  updateTextBounds,
  INITIAL_CANVAS_WIDTH,
  INITIAL_CANVAS_HEIGHT,
  MAX_CANVAS_WIDTH,
  MAX_CANVAS_HEIGHT,
} from '../lib/memeEditor';

const MemeCanvas = forwardRef(
  ({ image, textBlocks, selectedTextId, onTextBlocksChange, onSelectText }, ref) => {
    const canvasRef = useRef(null);
    const isDraggingRef = useRef(false);
    const isResizingRef = useRef(false);
    const dragTargetRef = useRef(null);
    const resizeHandleRef = useRef(null);
    const dragOffsetRef = useRef({ x: 0, y: 0 });

    useImperativeHandle(ref, () => ({
      toBlob: (callback) => {
        if (canvasRef.current) {
          canvasRef.current.toBlob(callback, 'image/png');
        }
      },
      getCanvasDimensions: () => {
        if (canvasRef.current) {
          return {
            width: canvasRef.current.width,
            height: canvasRef.current.height,
          };
        }
        return {
          width: INITIAL_CANVAS_WIDTH,
          height: INITIAL_CANVAS_HEIGHT,
        };
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Set canvas size based on image or default
      if (image && image.width > 0 && image.height > 0) {
        const maxWidth = MAX_CANVAS_WIDTH;
        const maxHeight = MAX_CANVAS_HEIGHT;
        const scale = Math.min(maxWidth / image.width, maxHeight / image.height);
        const newWidth = image.width * scale;
        const newHeight = image.height * scale;
        
        // Only resize if dimensions changed
        if (canvas.width !== newWidth || canvas.height !== newHeight) {
          canvas.width = newWidth;
          canvas.height = newHeight;
        }

        // Update text block positions and bounds
        const updatedBlocks = textBlocks.map((block) => {
          const updated = { ...block };
          // Update bounds first to get accurate width/height
          updateTextBounds(ctx, updated);
          // Constrain to canvas bounds (not center!)
          const halfWidth = updated.width / 2;
          const halfHeight = updated.height / 2;
          updated.x = Math.max(halfWidth, Math.min(canvas.width - halfWidth, updated.x));
          updated.y = Math.max(halfHeight, Math.min(canvas.height - halfHeight, updated.y));
          return updated;
        });

        // Only update if blocks actually changed
        const blocksChanged = updatedBlocks.some(
          (b, i) => 
            !textBlocks[i] ||
            b.x !== textBlocks[i].x || 
            b.y !== textBlocks[i].y || 
            b.width !== textBlocks[i].width ||
            b.height !== textBlocks[i].height
        );
        if (blocksChanged && updatedBlocks.length > 0) {
          onTextBlocksChange(updatedBlocks);
          // Continue to draw with updated blocks
        }
      } else if (!image) {
        // Set default size only if no image
        if (canvas.width !== INITIAL_CANVAS_WIDTH || canvas.height !== INITIAL_CANVAS_HEIGHT) {
          canvas.width = INITIAL_CANVAS_WIDTH;
          canvas.height = INITIAL_CANVAS_HEIGHT;
        }
      }

      // Draw the canvas
      drawCanvas(ctx, canvas, image, textBlocks, selectedTextId);
    }, [image, textBlocks, selectedTextId, onTextBlocksChange]);

    const handleMouseDown = (e) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const { x, y } = toCanvasCoords(canvas, e);
      const block = getTextAtPoint(textBlocks, x, y);

      if (selectedTextId) {
        const selected = textBlocks.find((b) => b.id === selectedTextId);
        if (selected) {
          const handle = getHandleAtPoint(x, y, selected);
          if (handle) {
            isResizingRef.current = true;
            resizeHandleRef.current = handle;
            dragTargetRef.current = selected;
            dragOffsetRef.current = { x, y };
            canvas.style.cursor = 'nwse-resize';
            return;
          }
        }
      }

      if (block) {
        onSelectText(block.id);
        isDraggingRef.current = true;
        dragTargetRef.current = block;
        dragOffsetRef.current = { x: x - block.x, y: y - block.y };
        canvas.style.cursor = 'grabbing';
      } else {
        onSelectText(null);
        canvas.style.cursor = 'default';
      }
    };

    const handleMouseMove = (e) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const { x, y } = toCanvasCoords(canvas, e);

      if (isResizingRef.current && dragTargetRef.current) {
        const dy = y - dragOffsetRef.current.y;
        const dx = x - dragOffsetRef.current.x;
        const delta =
          resizeHandleRef.current === 'se' || resizeHandleRef.current === 'ne'
            ? (dy + dx) / 2
            : (-dy - dx) / 2;
        const newSize = Math.max(16, Math.min(120, dragTargetRef.current.fontSize + delta));
        dragTargetRef.current.fontSize = Math.round(newSize);
        const ctx = canvas.getContext('2d');
        updateTextBounds(ctx, dragTargetRef.current);
        dragOffsetRef.current = { x, y };

        const updatedBlocks = textBlocks.map((b) =>
          b.id === dragTargetRef.current.id ? dragTargetRef.current : b
        );
        onTextBlocksChange(updatedBlocks);
        return;
      }

      if (isDraggingRef.current && dragTargetRef.current) {
        const ctx = canvas.getContext('2d');
        // Ensure text bounds are up-to-date before constraining
        updateTextBounds(ctx, dragTargetRef.current);
        
        dragTargetRef.current.x = x - dragOffsetRef.current.x;
        dragTargetRef.current.y = y - dragOffsetRef.current.y;
        
        // Constrain to canvas bounds
        const halfWidth = dragTargetRef.current.width / 2;
        const halfHeight = dragTargetRef.current.height / 2;
        dragTargetRef.current.x = Math.max(
          halfWidth,
          Math.min(canvas.width - halfWidth, dragTargetRef.current.x)
        );
        dragTargetRef.current.y = Math.max(
          halfHeight,
          Math.min(canvas.height - halfHeight, dragTargetRef.current.y)
        );

        const updatedBlocks = textBlocks.map((b) =>
          b.id === dragTargetRef.current.id ? dragTargetRef.current : b
        );
        onTextBlocksChange(updatedBlocks);
        return;
      }

      if (selectedTextId) {
        const selected = textBlocks.find((b) => b.id === selectedTextId);
        if (selected) {
          const handle = getHandleAtPoint(x, y, selected);
          if (handle) {
            canvas.style.cursor = 'nwse-resize';
            return;
          }
        }
      }
      const textObj = getTextAtPoint(textBlocks, x, y);
      canvas.style.cursor = textObj ? 'grab' : 'default';
    };

    const handleMouseUp = () => {
      const canvas = canvasRef.current;
      if (canvas) canvas.style.cursor = 'default';
      isDraggingRef.current = false;
      isResizingRef.current = false;
      dragTargetRef.current = null;
      resizeHandleRef.current = null;
    };

    const handleMouseLeave = () => {
      const canvas = canvasRef.current;
      if (canvas) canvas.style.cursor = 'default';
      isDraggingRef.current = false;
      isResizingRef.current = false;
      dragTargetRef.current = null;
      resizeHandleRef.current = null;
    };

    const handleTouchStart = (e) => {
      e.preventDefault();
      const canvas = canvasRef.current;
      if (!canvas) return;

      const { x, y } = toCanvasCoords(canvas, e);
      const block = getTextAtPoint(textBlocks, x, y);

      if (selectedTextId) {
        const selected = textBlocks.find((b) => b.id === selectedTextId);
        if (selected) {
          const handle = getHandleAtPoint(x, y, selected);
          if (handle) {
            isResizingRef.current = true;
            resizeHandleRef.current = handle;
            dragTargetRef.current = selected;
            dragOffsetRef.current = { x, y };
            return;
          }
        }
      }

      if (block) {
        onSelectText(block.id);
        isDraggingRef.current = true;
        dragTargetRef.current = block;
        dragOffsetRef.current = { x: x - block.x, y: y - block.y };
      } else {
        onSelectText(null);
      }
    };

    const handleTouchMove = (e) => {
      e.preventDefault();
      const canvas = canvasRef.current;
      if (!canvas) return;

      const { x, y } = toCanvasCoords(canvas, e);

      if (isResizingRef.current && dragTargetRef.current) {
        const dy = y - dragOffsetRef.current.y;
        const dx = x - dragOffsetRef.current.x;
        const delta =
          resizeHandleRef.current === 'se' || resizeHandleRef.current === 'ne'
            ? (dy + dx) / 2
            : (-dy - dx) / 2;
        const newSize = Math.max(16, Math.min(120, dragTargetRef.current.fontSize + delta));
        dragTargetRef.current.fontSize = Math.round(newSize);
        const ctx = canvas.getContext('2d');
        updateTextBounds(ctx, dragTargetRef.current);
        dragOffsetRef.current = { x, y };

        const updatedBlocks = textBlocks.map((b) =>
          b.id === dragTargetRef.current.id ? dragTargetRef.current : b
        );
        onTextBlocksChange(updatedBlocks);
        return;
      }

      if (isDraggingRef.current && dragTargetRef.current) {
        const ctx = canvas.getContext('2d');
        // Ensure text bounds are up-to-date before constraining
        updateTextBounds(ctx, dragTargetRef.current);
        
        dragTargetRef.current.x = x - dragOffsetRef.current.x;
        dragTargetRef.current.y = y - dragOffsetRef.current.y;
        
        // Constrain to canvas bounds
        const halfWidth = dragTargetRef.current.width / 2;
        const halfHeight = dragTargetRef.current.height / 2;
        dragTargetRef.current.x = Math.max(
          halfWidth,
          Math.min(canvas.width - halfWidth, dragTargetRef.current.x)
        );
        dragTargetRef.current.y = Math.max(
          halfHeight,
          Math.min(canvas.height - halfHeight, dragTargetRef.current.y)
        );

        const updatedBlocks = textBlocks.map((b) =>
          b.id === dragTargetRef.current.id ? dragTargetRef.current : b
        );
        onTextBlocksChange(updatedBlocks);
      }
    };

    const handleTouchEnd = () => {
      isDraggingRef.current = false;
      isResizingRef.current = false;
      dragTargetRef.current = null;
      resizeHandleRef.current = null;
    };

    return (
      <div className="canvas-container">
        <div className="canvas-wrapper">
          <canvas
            ref={canvasRef}
            id="memeCanvas"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          />
          <div className="canvas-overlay">
            <p className="instruction">
              <span className="instruction-icon">👆</span>
              Click text to select · Drag to move · Drag corners to resize
            </p>
          </div>
        </div>
      </div>
    );
  }
);

MemeCanvas.displayName = 'MemeCanvas';

export default MemeCanvas;
