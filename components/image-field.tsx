'use client';
import { useState } from 'react';
import { uploadImage } from '@/app/actions';
export function ImageField({ id, alt, onChange }: { id: string | null; alt: string; onChange: (v: { image_id?: string | null; image_alt?: string }) => void }) {
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const pick = async (f?: File) => {
    if (!f) return; setError('');
    if (f.size > 6_000_000) return setError('The image is larger than 6 MB. Choose a smaller one.');
    setBusy(true); const d = new FormData(); d.set('file', f);
    try { const r = await uploadImage(d); if (r.ok) onChange({ image_id: r.id }); else setError(r.error); } catch { setError('The upload failed. Try again.'); }
    setBusy(false);
  };
  return (
    <div className="stack">
      <div className="field"><label htmlFor="file">Image (optional)</label><span className="hint">JPG, PNG or WebP, up to 6 MB. Wide images work best. Only use images you have the right to publish.</span>
        <input className="input" id="file" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => pick(e.target.files?.[0])} /></div>
      {busy && <p role="status" className="muted">Uploading the image</p>}{error && <p className="note bad" role="alert">{error}</p>}
      {id && <><img src={`/media/${id}`} alt="" style={{ borderRadius: 12, maxHeight: 260, width: 'auto' }} />
        <div className="field"><label htmlFor="image_alt">What does the image show?</label><input className="input" id="image_alt" maxLength={250} value={alt} onChange={(e) => onChange({ image_alt: e.target.value })} /><span className="hint">Shown as the caption and read aloud to people who cannot see it.</span></div>
        <button type="button" className="btn ghost sm" style={{ justifySelf: 'start' }} onClick={() => onChange({ image_id: null, image_alt: '' })}>Remove image</button></>}
    </div>
  );
}
