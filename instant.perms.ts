import type { InstantRules } from '@instantdb/react';

const rules = {
  memes: {
    allow: {
      view: 'true',
      create: 'isLoggedIn',
      update: 'false',
      delete: 'false',
    },
    bind: {
      isLoggedIn: 'auth.id != null',
    },
  },
  upvotes: {
    allow: {
      view: 'true',
      create: 'isLoggedIn',
      update: 'false',
      delete: 'false',
    },
    bind: {
      isLoggedIn: 'auth.id != null',
    },
  },
  $files: {
    allow: {
      view: 'true',
      create: 'auth.id != null',
      update: 'false',
      delete: 'false',
    },
  },
} satisfies InstantRules;

export default rules;
