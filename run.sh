#!/bin/bash
cd "$(dirname "$0")"
echo "=========================================="
echo "  Meme Generator - Local Server"
echo "=========================================="
echo ""
echo "  Open in your browser: http://localhost:8000"
echo ""
echo "  Press Ctrl+C to stop the server."
echo "=========================================="
python3 -m http.server 8000
