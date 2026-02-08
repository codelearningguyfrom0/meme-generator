import { i } from '@instantdb/react';

const _schema = i.schema({
  entities: {
    $users: i.entity({
      email: i.string().unique().indexed(),
    }),
    $files: i.entity({
      path: i.string().unique().indexed(),
      url: i.string(),
    }),
    memes: i.entity({
      createdAt: i.date().indexed(),
      path: i.string(),
    }),
    upvotes: i.entity({
      createdAt: i.date(),
    }),
  },
  links: {
    memeImage: {
      forward: { on: 'memes', has: 'one', label: 'image' },
      reverse: { on: '$files', has: 'one', label: 'meme' },
    },
    memeAuthor: {
      forward: { on: 'memes', has: 'one', label: 'author' },
      reverse: { on: '$users', has: 'many', label: 'memes' },
    },
    upvoteMeme: {
      forward: { on: 'upvotes', has: 'one', label: 'meme' },
      reverse: { on: 'memes', has: 'many', label: 'upvotes' },
    },
    upvoteUser: {
      forward: { on: 'upvotes', has: 'one', label: 'user' },
      reverse: { on: '$users', has: 'many', label: 'upvotes' },
    },
  },
});

type _AppSchema = typeof _schema;
interface AppSchema extends _AppSchema {}
const schema: AppSchema = _schema;
export type { AppSchema };
export default schema;
