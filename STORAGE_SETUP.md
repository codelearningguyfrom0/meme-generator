# Storage Setup Guide

## Issue: "Permission denied: not has-storage-permission"

This error means storage permissions aren't properly configured. Follow these steps:

## Step 1: Verify Storage is Enabled

1. Go to https://instantdb.com/dash
2. Select your app (ID: 8d5c782b-4534-4b77-8f3b-fc58499f6e0b)
3. Check if **Storage** is enabled for your app
4. If not enabled, enable it in the dashboard settings

## Step 2: Push Permissions

Make sure you've pushed the permissions file:

```bash
npx instant-cli@latest push perms
```

You should see output confirming the permissions were updated.

## Step 3: Verify Permissions File

The `instant.perms.ts` file should have:

```typescript
$files: {
  allow: {
    view: 'true',
    create: 'auth.id != null',
    update: 'false',
    delete: 'false',
  },
}
```

## Step 4: Check Authentication

Make sure you're signed in:
- You should see your email/user ID in the header
- Check browser console for "Current user from getAuth" log
- The user object should have an `id` property

## Step 5: Test Storage

After pushing permissions, try posting a meme again. If it still fails:

1. Check the browser console for detailed error messages
2. Verify you're logged in (check the console logs)
3. Try signing out and signing back in
4. Check the InstantDB dashboard to ensure storage is enabled

## Troubleshooting

If storage still doesn't work:
- Storage might need to be enabled in your InstantDB plan/dashboard
- Try using the InstantDB dashboard to manually set permissions
- Check if there are any plan limitations on storage
