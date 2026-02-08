# Meme Generator - Next.js + InstantDB

A full-stack meme generator built with Next.js and InstantDB. Create memes with custom images and text, post them to a shared feed, and upvote your favorites.

## Features

- **Meme Creation**: Upload images or use templates, add draggable/resizable text blocks
- **Authentication**: Magic code email authentication via InstantDB
- **Meme Feed**: Browse and upvote community memes
- **Real-time Updates**: Changes sync across all connected clients instantly

## Setup

1. Install dependencies:
```bash
npm install
```

2. Push InstantDB schema and permissions:
```bash
npx instant-cli@latest push schema
npx instant-cli@latest push perms
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
/
├── app/
│   ├── layout.jsx          # Root layout
│   ├── page.jsx            # Home page
│   ├── create/
│   │   └── page.jsx        # Meme creation page
│   ├── feed/
│   │   └── page.jsx        # Meme feed page
│   └── globals.css         # Global styles
├── components/
│   ├── MemeCanvas.jsx      # Canvas component for meme editing
│   ├── MemeEditor.jsx      # Editor panel (templates, text controls)
│   ├── MemeFeed.jsx        # Feed component
│   ├── MemeCard.jsx        # Individual meme card with upvote
│   └── AuthUI.jsx          # Authentication UI
├── lib/
│   ├── db.js               # InstantDB initialization
│   └── memeEditor.js       # Canvas utility functions
├── instant.schema.ts       # InstantDB schema definition
├── instant.perms.ts        # InstantDB permissions
└── public/
    └── Assets/             # Template images
```

## Tech Stack

- **Next.js 15** - React framework with App Router
- **InstantDB** - Real-time database and authentication
- **React** - UI library
- **Canvas API** - Image manipulation and text rendering

## Usage

1. **Create a Meme**:
   - Sign in with your email (magic code authentication)
   - Choose a template or upload your own image
   - Add text blocks, customize size and color
   - Drag to move, drag corners to resize
   - Click "Post Meme" to share with the community

2. **Browse Feed**:
   - View all posted memes
   - Upvote memes you like (requires sign-in)
   - See upvote counts update in real-time

## Environment Variables

The InstantDB app ID is hardcoded in `lib/db.js`. For production, consider moving it to an environment variable:

```env
NEXT_PUBLIC_INSTANT_APP_ID=8d5c782b-4534-4b77-8f3b-fc58499f6e0b
```

Then update `lib/db.js`:
```javascript
const APP_ID = process.env.NEXT_PUBLIC_INSTANT_APP_ID;
```

## Build

```bash
npm run build
npm start
```
