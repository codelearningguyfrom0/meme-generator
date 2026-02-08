const HANDLE_SIZE = 12;

export const DEFAULT_FONT_SIZE = 40;
export const DEFAULT_TEXT_COLOR = '#ffffff';
export const INITIAL_CANVAS_WIDTH = 800;
export const INITIAL_CANVAS_HEIGHT = 600;
export const MAX_CANVAS_WIDTH = 800;
export const MAX_CANVAS_HEIGHT = 600;

export function updateTextBounds(ctx, block) {
  ctx.font = `${block.fontSize}px Impact, Arial Black, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const metrics = ctx.measureText(block.text || ' ');
  block.width = metrics.width;
  block.height = block.fontSize;
  return block;
}

export function isPointInText(x, y, block) {
  if (!block.text) return false;
  const halfWidth = block.width / 2;
  const halfHeight = block.height / 2;
  return (
    x >= block.x - halfWidth &&
    x <= block.x + halfWidth &&
    y >= block.y - halfHeight &&
    y <= block.y + halfHeight
  );
}

export function getHandleAtPoint(x, y, block) {
  const hw = block.width / 2;
  const hh = block.height / 2;
  const pad = HANDLE_SIZE;

  const corners = {
    nw: { x: block.x - hw - pad, y: block.y - hh - pad },
    ne: { x: block.x + hw + pad, y: block.y - hh - pad },
    sw: { x: block.x - hw - pad, y: block.y + hh + pad },
    se: { x: block.x + hw + pad, y: block.y + hh + pad },
  };

  for (const [handle, pos] of Object.entries(corners)) {
    if (
      x >= pos.x - HANDLE_SIZE / 2 &&
      x <= pos.x + HANDLE_SIZE / 2 &&
      y >= pos.y - HANDLE_SIZE / 2 &&
      y <= pos.y + HANDLE_SIZE / 2
    ) {
      return handle;
    }
  }
  return null;
}

export function getTextAtPoint(textBlocks, x, y) {
  for (let i = textBlocks.length - 1; i >= 0; i--) {
    if (isPointInText(x, y, textBlocks[i])) return textBlocks[i];
  }
  return null;
}

export function toCanvasCoords(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return {
    x: (clientX - rect.left) * (canvas.width / rect.width),
    y: (clientY - rect.top) * (canvas.height / rect.height),
  };
}

export function drawCanvas(ctx, canvas, image, textBlocks, selectedTextId) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (image && image.width > 0 && image.height > 0) {
    try {
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    } catch (error) {
      console.error('Error drawing image:', error);
    }
  }

  textBlocks.forEach((block) => {
    ctx.font = `${block.fontSize}px Impact, Arial Black, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (block.text) {
      ctx.strokeStyle = 'black';
      ctx.lineWidth = Math.max(2, Math.floor(block.fontSize / 5));
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      ctx.strokeText(block.text, block.x, block.y);
      ctx.fillStyle = block.color;
      ctx.fillText(block.text, block.x, block.y);
    }

    if (block.id === selectedTextId && block.text) {
      const hw = block.width / 2;
      const hh = block.height / 2;
      const pad = HANDLE_SIZE;
      ctx.strokeStyle = '#ff6b6b';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(
        block.x - hw - pad,
        block.y - hh - pad,
        block.width + pad * 2,
        block.height + pad * 2
      );
      ctx.setLineDash([]);

      ctx.fillStyle = '#ff6b6b';
      const corners = [
        [block.x - hw - pad, block.y - hh - pad],
        [block.x + hw + pad, block.y - hh - pad],
        [block.x - hw - pad, block.y + hh + pad],
        [block.x + hw + pad, block.y + hh + pad],
      ];
      corners.forEach(([cx, cy]) => {
        ctx.fillRect(
          cx - HANDLE_SIZE / 2,
          cy - HANDLE_SIZE / 2,
          HANDLE_SIZE,
          HANDLE_SIZE
        );
      });
    }
  });
}
