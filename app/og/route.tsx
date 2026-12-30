import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

const logo = `data:image/svg+xml;base64,${readFileSync(join(process.cwd(), 'public/logo.svg')).toString('base64')}`;
export const dynamic = 'force-static';
export const GET = () => new ImageResponse(
  <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: 'linear-gradient(135deg, #0a0b12 45%, #5a2434 80%, #ff7a3d)', color: '#f1eee8' }}>
    <img src={logo} width={502} height={64} alt="" />
    <div style={{ display: 'flex', fontSize: 84, lineHeight: 1.05, letterSpacing: -3, maxWidth: 900 }}>Company news, ready for the world to read.</div>
  </div>, { width: 1200, height: 630 });
