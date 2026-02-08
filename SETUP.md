# Setup Guide

## Step 1: Install Node.js

You need Node.js (which includes npm) to run this Next.js application.

### Option A: Download from Official Website (Recommended)

1. Go to [https://nodejs.org/](https://nodejs.org/)
2. Download the **LTS version** (recommended for most users)
3. Run the installer and follow the installation wizard
4. Restart your terminal after installation

### Option B: Install via Homebrew (if you have it)

```bash
brew install node
```

### Verify Installation

After installing, verify it worked by running:

```bash
node --version
npm --version
```

You should see version numbers (e.g., `v20.x.x` and `10.x.x`).

## Step 2: Install Project Dependencies

Once Node.js is installed, navigate to this project directory and run:

```bash
npm install
```

This will install all required packages including Next.js and InstantDB.

## Step 3: Login to InstantDB CLI

Before pushing the schema, you need to log in to InstantDB:

```bash
npx instant-cli@latest login
```

Follow the prompts to authenticate with your InstantDB account.

## Step 4: Push InstantDB Schema

After logging in, push the database schema and permissions:

```bash
npx instant-cli@latest push schema
npx instant-cli@latest push perms
```

## Step 5: Run the Development Server

```bash
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000)

## Troubleshooting

### "command not found: npm"
- Make sure Node.js is installed (see Step 1)
- Restart your terminal after installing Node.js
- Try running `node --version` to verify installation

### "No matching version found for @instantdb/react"
- The package.json has been updated with the correct version
- Run `npm install` again

### "Looks like you are not logged in"
- Run `npx instant-cli@latest login` first
- Follow the authentication prompts

### "command not found: next"
- This means `npm install` didn't complete successfully
- Make sure all dependencies installed: `npm install`
- Check for any error messages during installation

### Port 3000 already in use
- Change the port: `npm run dev -- -p 3001`
- Or stop the other process using port 3000
