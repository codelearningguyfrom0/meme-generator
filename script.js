// Template images in Assets folder
const TEMPLATE_IMAGES = [
    'Assets/alex-radelich-2gYsZUmockw-unsplash.jpg',
    'Assets/arno-senoner-iCzxZ4dPz_0-unsplash.jpg',
    'Assets/echo-RXUUv2culkI-unsplash.jpg',
    'Assets/ks-kyung-nie31AKyPHI-unsplash.jpg',
    'Assets/raoul-droog-yMSecCHsIBc-unsplash.jpg',
    'Assets/viktor-bystrov-lh8ixHx94YQ-unsplash.jpg',
    'Assets/vladyslav-melnyk-DndGvxWpAuY-unsplash.jpg'
];

// Canvas and context
const canvas = document.getElementById('memeCanvas');
const ctx = canvas.getContext('2d');

// Input elements
const imageInput = document.getElementById('imageInput');
const templateGrid = document.getElementById('templateGrid');
const addTextBtn = document.getElementById('addTextBtn');
const textBlocksList = document.getElementById('textBlocksList');
const selectedTextPanel = document.getElementById('selectedTextPanel');
const selectedTextInput = document.getElementById('selectedTextInput');
const selectedTextSizeInput = document.getElementById('selectedTextSize');
const selectedTextSizeValue = document.getElementById('selectedTextSizeValue');
const selectedTextColorInput = document.getElementById('selectedTextColor');
const selectedColorValue = document.getElementById('selectedColorValue');
const deleteTextBtn = document.getElementById('deleteTextBtn');
const downloadBtn = document.getElementById('downloadBtn');

// State
let image = null;
let textBlocks = [];
let selectedTextId = null;
let isDragging = false;
let isResizing = false;
let dragTarget = null;
let resizeHandle = null;
let dragOffset = { x: 0, y: 0 };
let defaultFontSize = 40;
let defaultTextColor = '#ffffff';

const HANDLE_SIZE = 12;
const HANDLES = ['nw', 'ne', 'sw', 'se'];

let nextId = 1;

// Initialize canvas
function initCanvas() {
    canvas.width = 800;
    canvas.height = 600;
    drawCanvas();
}

// Create a new text block
function createTextBlock() {
    const block = {
        id: nextId++,
        text: 'New text',
        x: canvas.width / 2,
        y: canvas.height / 2,
        fontSize: defaultFontSize,
        color: defaultTextColor
    };
    textBlocks.push(block);
    selectedTextId = block.id;
    renderTextBlocksList();
    renderSelectedPanel();
    updateTextBounds(block);
    drawCanvas();
}

// Remove a text block
function removeTextBlock(id) {
    textBlocks = textBlocks.filter(b => b.id !== id);
    if (selectedTextId === id) {
        selectedTextId = textBlocks.length > 0 ? textBlocks[0].id : null;
    }
    renderTextBlocksList();
    renderSelectedPanel();
    drawCanvas();
}

// Update text bounds for hit detection
function updateTextBounds(block) {
    ctx.font = `${block.fontSize}px Impact, Arial Black, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const metrics = ctx.measureText(block.text || ' ');
    block.width = metrics.width;
    block.height = block.fontSize;
}

// Load image onto canvas (shared by templates and file upload)
function setImageFromElement(img) {
    image = img;
    const maxWidth = 800;
    const maxHeight = 600;
    const scale = Math.min(maxWidth / img.width, maxHeight / img.height);
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    textBlocks.forEach(b => {
        b.x = Math.min(b.x, canvas.width / 2);
        b.y = Math.min(b.y, canvas.height / 2);
    });
    textBlocks.forEach(updateTextBounds);
    drawCanvas();
    downloadBtn.disabled = false;
}

// Build template gallery
function initTemplates() {
    TEMPLATE_IMAGES.forEach((src, index) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'template-card';
        card.setAttribute('aria-label', 'Use template ' + (index + 1));
        const thumb = document.createElement('img');
        thumb.src = src;
        thumb.alt = '';
        thumb.loading = 'lazy';
        card.appendChild(thumb);
        card.addEventListener('click', () => {
            const img = new Image();
            img.onload = () => {
                setImageFromElement(img);
                document.querySelectorAll('.template-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                imageInput.value = '';
            };
            img.onerror = () => { /* template failed to load */ };
            img.src = src;
        });
        templateGrid.appendChild(card);
    });
}
initTemplates();

// Load image from file
imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        document.querySelectorAll('.template-card').forEach(c => c.classList.remove('selected'));
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => setImageFromElement(img);
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }
});

// Add text button
addTextBtn.addEventListener('click', createTextBlock);

// Check if point is inside text bounds
function isPointInText(x, y, block) {
    if (!block.text) return false;
    const halfWidth = block.width / 2;
    const halfHeight = block.height / 2;
    return x >= block.x - halfWidth &&
        x <= block.x + halfWidth &&
        y >= block.y - halfHeight &&
        y <= block.y + halfHeight;
}

// Get handle at point (when a block is selected)
function getHandleAtPoint(x, y, block) {
    const hw = block.width / 2;
    const hh = block.height / 2;
    const pad = HANDLE_SIZE;

    const corners = {
        nw: { x: block.x - hw - pad, y: block.y - hh - pad },
        ne: { x: block.x + hw + pad, y: block.y - hh - pad },
        sw: { x: block.x - hw - pad, y: block.y + hh + pad },
        se: { x: block.x + hw + pad, y: block.y + hh + pad }
    };

    for (const [handle, pos] of Object.entries(corners)) {
        if (x >= pos.x - HANDLE_SIZE / 2 && x <= pos.x + HANDLE_SIZE / 2 &&
            y >= pos.y - HANDLE_SIZE / 2 && y <= pos.y + HANDLE_SIZE / 2) {
            return handle;
        }
    }
    return null;
}

// Get text block at point
function getTextAtPoint(x, y) {
    for (let i = textBlocks.length - 1; i >= 0; i--) {
        if (isPointInText(x, y, textBlocks[i])) return textBlocks[i];
    }
    return null;
}

// Canvas to display coords
function toCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
        x: (clientX - rect.left) * (canvas.width / rect.width),
        y: (clientY - rect.top) * (canvas.height / rect.height)
    };
}

// Mouse events
canvas.addEventListener('mousedown', (e) => {
    const { x, y } = toCanvasCoords(e);
    const block = getTextAtPoint(x, y);

    if (selectedTextId) {
        const selected = textBlocks.find(b => b.id === selectedTextId);
        if (selected) {
            const handle = getHandleAtPoint(x, y, selected);
            if (handle) {
                isResizing = true;
                resizeHandle = handle;
                dragTarget = selected;
                dragOffset.x = x;
                dragOffset.y = y;
                canvas.style.cursor = 'nwse-resize';
                return;
            }
        }
    }

    if (block) {
        selectedTextId = block.id;
        renderTextBlocksList();
        renderSelectedPanel();
        isDragging = true;
        dragTarget = block;
        dragOffset.x = x - block.x;
        dragOffset.y = y - block.y;
        canvas.style.cursor = 'grabbing';
    } else {
        selectedTextId = null;
        renderTextBlocksList();
        renderSelectedPanel();
        canvas.style.cursor = 'default';
    }
});

canvas.addEventListener('mousemove', (e) => {
    const { x, y } = toCanvasCoords(e);

    if (isResizing && dragTarget) {
        const dy = y - dragOffset.y;
        const dx = x - dragOffset.x;
        const delta = (resizeHandle === 'se' || resizeHandle === 'ne') ? (dy + dx) / 2 : (-dy - dx) / 2;
        const newSize = Math.max(16, Math.min(120, dragTarget.fontSize + delta));
        dragTarget.fontSize = Math.round(newSize);
        updateTextBounds(dragTarget);
        dragOffset.x = x;
        dragOffset.y = y;
        selectedTextSizeInput.value = dragTarget.fontSize;
        selectedTextSizeValue.textContent = dragTarget.fontSize + 'px';
        drawCanvas();
        return;
    }

    if (isDragging && dragTarget) {
        dragTarget.x = x - dragOffset.x;
        dragTarget.y = y - dragOffset.y;
        dragTarget.x = Math.max(dragTarget.width / 2, Math.min(canvas.width - dragTarget.width / 2, dragTarget.x));
        dragTarget.y = Math.max(dragTarget.height / 2, Math.min(canvas.height - dragTarget.height / 2, dragTarget.y));
        drawCanvas();
        return;
    }

    // Update cursor
    if (selectedTextId) {
        const selected = textBlocks.find(b => b.id === selectedTextId);
        if (selected) {
            const handle = getHandleAtPoint(x, y, selected);
            if (handle) {
                canvas.style.cursor = 'nwse-resize';
                return;
            }
        }
    }
    const textObj = getTextAtPoint(x, y);
    canvas.style.cursor = textObj ? 'grab' : 'default';
});

canvas.addEventListener('mouseup', () => {
    isDragging = false;
    isResizing = false;
    dragTarget = null;
    resizeHandle = null;
    canvas.style.cursor = 'default';
});

canvas.addEventListener('mouseleave', () => {
    isDragging = false;
    isResizing = false;
    dragTarget = null;
    resizeHandle = null;
    canvas.style.cursor = 'default';
});

// Touch events for mobile
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const { x, y } = toCanvasCoords(e);
    const block = getTextAtPoint(x, y);

    if (selectedTextId) {
        const selected = textBlocks.find(b => b.id === selectedTextId);
        if (selected) {
            const handle = getHandleAtPoint(x, y, selected);
            if (handle) {
                isResizing = true;
                resizeHandle = handle;
                dragTarget = selected;
                dragOffset.x = x;
                dragOffset.y = y;
                return;
            }
        }
    }

    if (block) {
        selectedTextId = block.id;
        renderTextBlocksList();
        renderSelectedPanel();
        isDragging = true;
        dragTarget = block;
        dragOffset.x = x - block.x;
        dragOffset.y = y - block.y;
    } else {
        selectedTextId = null;
        renderTextBlocksList();
        renderSelectedPanel();
    }
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const { x, y } = toCanvasCoords(e);

    if (isResizing && dragTarget) {
        const dy = y - dragOffset.y;
        const dx = x - dragOffset.x;
        const delta = (resizeHandle === 'se' || resizeHandle === 'ne') ? (dy + dx) / 2 : (-dy - dx) / 2;
        const newSize = Math.max(16, Math.min(120, dragTarget.fontSize + delta));
        dragTarget.fontSize = Math.round(newSize);
        updateTextBounds(dragTarget);
        dragOffset.x = x;
        dragOffset.y = y;
        selectedTextSizeInput.value = dragTarget.fontSize;
        selectedTextSizeValue.textContent = dragTarget.fontSize + 'px';
        drawCanvas();
        return;
    }

    if (isDragging && dragTarget) {
        dragTarget.x = x - dragOffset.x;
        dragTarget.y = y - dragOffset.y;
        dragTarget.x = Math.max(dragTarget.width / 2, Math.min(canvas.width - dragTarget.width / 2, dragTarget.x));
        dragTarget.y = Math.max(dragTarget.height / 2, Math.min(canvas.height - dragTarget.height / 2, dragTarget.y));
        drawCanvas();
    }
});

canvas.addEventListener('touchend', () => {
    isDragging = false;
    isResizing = false;
    dragTarget = null;
    resizeHandle = null;
});

// Render text blocks list in sidebar
function renderTextBlocksList() {
    textBlocksList.innerHTML = '';
    textBlocks.forEach((block, i) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'text-block-item' + (block.id === selectedTextId ? ' selected' : '');
        item.textContent = (block.text || 'Empty') + (block.text.length > 20 ? '…' : '');
        item.title = block.text || 'Empty';
        item.addEventListener('click', () => {
            selectedTextId = block.id;
            renderTextBlocksList();
            renderSelectedPanel();
            drawCanvas();
        });
        textBlocksList.appendChild(item);
    });
}

// Render selected text panel
function renderSelectedPanel() {
    const block = selectedTextId ? textBlocks.find(b => b.id === selectedTextId) : null;
    selectedTextPanel.classList.toggle('hidden', !block);
    if (!block) return;

    selectedTextInput.value = block.text;
    selectedTextSizeInput.value = block.fontSize;
    selectedTextSizeValue.textContent = block.fontSize + 'px';
    selectedTextColorInput.value = block.color;
    selectedColorValue.textContent = block.color;
}

// Selected text input
selectedTextInput.addEventListener('input', (e) => {
    const block = textBlocks.find(b => b.id === selectedTextId);
    if (block) {
        block.text = e.target.value;
        updateTextBounds(block);
        renderTextBlocksList();
        drawCanvas();
    }
});

selectedTextSizeInput.addEventListener('input', (e) => {
    const block = textBlocks.find(b => b.id === selectedTextId);
    if (block) {
        block.fontSize = parseInt(e.target.value);
        selectedTextSizeValue.textContent = block.fontSize + 'px';
        updateTextBounds(block);
        drawCanvas();
    }
});

selectedTextColorInput.addEventListener('input', (e) => {
    const block = textBlocks.find(b => b.id === selectedTextId);
    if (block) {
        block.color = e.target.value;
        selectedColorValue.textContent = block.color;
        drawCanvas();
    }
});

deleteTextBtn.addEventListener('click', () => {
    if (selectedTextId) {
        removeTextBlock(selectedTextId);
    }
});

// Draw everything on canvas
function drawCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (image) {
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    }

    textBlocks.forEach(block => {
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

        // Draw selection + resize handles
        if (block.id === selectedTextId && block.text) {
            const hw = block.width / 2;
            const hh = block.height / 2;
            const pad = HANDLE_SIZE;
            ctx.strokeStyle = '#ff6b6b';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.strokeRect(block.x - hw - pad, block.y - hh - pad, block.width + pad * 2, block.height + pad * 2);
            ctx.setLineDash([]);

            ctx.fillStyle = '#ff6b6b';
            const corners = [
                [block.x - hw - pad, block.y - hh - pad],
                [block.x + hw + pad, block.y - hh - pad],
                [block.x - hw - pad, block.y + hh + pad],
                [block.x + hw + pad, block.y + hh + pad]
            ];
            corners.forEach(([cx, cy]) => {
                ctx.fillRect(cx - HANDLE_SIZE / 2, cy - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
            });
        }
    });
}

// Download functionality
downloadBtn.addEventListener('click', () => {
    if (!image) return;

    canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'meme.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 'image/png');
});

// Initialize
initCanvas();
