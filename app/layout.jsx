import './globals.css';

export const metadata = {
  title: 'Meme Generator',
  description: 'Create hilarious memes in seconds',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
