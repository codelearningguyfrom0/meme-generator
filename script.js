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
const topTextInput = document.getElementById('topText');
const bottomTextInput = document.getElementById('bottomText');
const textSizeInput = document.getElementById('textSize');
const textSizeValue = document.getElementById('textSizeValue');
const textColorInput = document.getElementById('textColor');
const downloadBtn = document.getElementById('downloadBtn');

// State
let image = null;
let fontSize = 40;
let textColor = '#ffffff';
let isDragging = false;
let dragTarget = null;
let dragOffset = { x: 0, y: 0 };

// Text objects
const topText = {
    text: '',
    x: 0,
    y: 0,
    width: 0,
    height: 0
};

const bottomText = {
    text: '',
    x: 0,
    y: 0,
    width: 0,
    height: 0
};

// Initialize canvas
function initCanvas() {
    canvas.width = 800;
    canvas.height = 600;
    drawCanvas();
}

// Load image onto canvas (shared by templates and file upload)
function setImageFromElement(img) {
    image = img;
    const maxWidth = 800;
    const maxHeight = 600;
    const scale = Math.min(maxWidth / img.width, maxHeight / img.height);
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    topText.x = canvas.width / 2;
    topText.y = fontSize + 20;
    bottomText.x = canvas.width / 2;
    bottomText.y = canvas.height - 20;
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

// Text input handlers
topTextInput.addEventListener('input', (e) => {
    topText.text = e.target.value;
    updateTextBounds(topText);
    drawCanvas();
});

bottomTextInput.addEventListener('input', (e) => {
    bottomText.text = e.target.value;
    updateTextBounds(bottomText);
    drawCanvas();
});

// Text size handler
textSizeInput.addEventListener('input', (e) => {
    fontSize = parseInt(e.target.value);
    textSizeValue.textContent = fontSize + 'px';
    updateTextBounds(topText);
    updateTextBounds(bottomText);
    drawCanvas();
});

// Text color handler
const colorValue = document.getElementById('colorValue');
textColorInput.addEventListener('input', (e) => {
    textColor = e.target.value;
    colorValue.textContent = textColor.toUpperCase();
    drawCanvas();
});

// Update text bounds for hit detection
function updateTextBounds(textObj) {
    ctx.font = `${fontSize}px Impact, Arial Black, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const metrics = ctx.measureText(textObj.text);
    textObj.width = metrics.width;
    textObj.height = fontSize;
}

// Check if point is inside text bounds
function isPointInText(x, y, textObj) {
    if (!textObj.text) return false;
    const halfWidth = textObj.width / 2;
    const halfHeight = textObj.height / 2;
    return x >= textObj.x - halfWidth && 
           x <= textObj.x + halfWidth &&
           y >= textObj.y - halfHeight && 
           y <= textObj.y + halfHeight;
}

// Get text object at point
function getTextAtPoint(x, y) {
    if (isPointInText(x, y, topText)) return topText;
    if (isPointInText(x, y, bottomText)) return bottomText;
    return null;
}

// Mouse events for dragging
canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    
    const textObj = getTextAtPoint(x, y);
    if (textObj) {
        isDragging = true;
        dragTarget = textObj;
        dragOffset.x = x - textObj.x;
        dragOffset.y = y - textObj.y;
        canvas.style.cursor = 'grabbing';
    }
});

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    
    if (isDragging && dragTarget) {
        dragTarget.x = x - dragOffset.x;
        dragTarget.y = y - dragOffset.y;
        // Keep text within canvas bounds
        dragTarget.x = Math.max(dragTarget.width / 2, Math.min(canvas.width - dragTarget.width / 2, dragTarget.x));
        dragTarget.y = Math.max(dragTarget.height / 2, Math.min(canvas.height - dragTarget.height / 2, dragTarget.y));
        drawCanvas();
    } else {
        // Update cursor
        const textObj = getTextAtPoint(x, y);
        canvas.style.cursor = textObj ? 'grab' : 'default';
    }
});

canvas.addEventListener('mouseup', () => {
    isDragging = false;
    dragTarget = null;
    canvas.style.cursor = 'default';
});

canvas.addEventListener('mouseleave', () => {
    isDragging = false;
    dragTarget = null;
    canvas.style.cursor = 'default';
});

// Touch events for mobile
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const x = (touch.clientX - rect.left) * (canvas.width / rect.width);
    const y = (touch.clientY - rect.top) * (canvas.height / rect.height);
    
    const textObj = getTextAtPoint(x, y);
    if (textObj) {
        isDragging = true;
        dragTarget = textObj;
        dragOffset.x = x - textObj.x;
        dragOffset.y = y - textObj.y;
    }
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (isDragging && dragTarget) {
        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        const x = (touch.clientX - rect.left) * (canvas.width / rect.width);
        const y = (touch.clientY - rect.top) * (canvas.height / rect.height);
        
        dragTarget.x = x - dragOffset.x;
        dragTarget.y = y - dragOffset.y;
        // Keep text within canvas bounds
        dragTarget.x = Math.max(dragTarget.width / 2, Math.min(canvas.width - dragTarget.width / 2, dragTarget.x));
        dragTarget.y = Math.max(dragTarget.height / 2, Math.min(canvas.height - dragTarget.height / 2, dragTarget.y));
        drawCanvas();
    }
});

canvas.addEventListener('touchend', () => {
    isDragging = false;
    dragTarget = null;
});

// Draw everything on canvas
function drawCanvas() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw image if loaded
    if (image) {
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    }
    
    // Configure text style
    ctx.font = `${fontSize}px Impact, Arial Black, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Draw top text
    if (topText.text) {
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 8;
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.strokeText(topText.text, topText.x, topText.y);
        ctx.fillStyle = textColor;
        ctx.fillText(topText.text, topText.x, topText.y);
    }
    
    // Draw bottom text
    if (bottomText.text) {
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 8;
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.strokeText(bottomText.text, bottomText.x, bottomText.y);
        ctx.fillStyle = textColor;
        ctx.fillText(bottomText.text, bottomText.x, bottomText.y);
    }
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
