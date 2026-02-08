'use client';

import { init } from '@instantdb/react';
import schema from '../instant.schema';

const APP_ID = '8d5c782b-4534-4b77-8f3b-fc58499f6e0b';

export const db = init({
  appId: APP_ID,
  schema,
});
