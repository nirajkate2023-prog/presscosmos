'use client';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { savePost } from '@/app/actions';
import { ImageField } from './image-field';
const Editor = dynamic(() => import('./editor'), { ssr: false, loading: () => <div className="editor" style={{ minHeight: 380 }} /> });
export type PostInput = { slug: string; title: string; summary: string; body: string; author: string; image_id: string | null; image_alt: string };
export function PostForm({ id, initial, published }: { id: string | null; initial: PostInput; published: boolean }) {
  const router = useRouter(); const [d, setD] = useState(initial); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const set = (v: Partial<PostInput>) => { setMsg(null); setD((x) => ({ ...x, ...v })); };
  const save = async (publish: boolean | null) => {
    setBusy(true); setMsg(null);
    try { const r = await savePost(id, d, publish); if (r.ok) { setMsg({ ok: true, t: publish ? 'Published.' : publish === false ? 'Saved as a draft.' : 'Changes are live.' }); if (!id) router.replace(`/admin/posts/${r.id}`); router.refresh(); } else setMsg({ ok: false, t: r.error }); } catch { setMsg({ ok: false, t: 'We could not save. Check your connection and try again.' }); }
    setBusy(false);
  };
  return <form className="form" style={{ maxWidth: 860 }} onSubmit={(e) => { e.preventDefault(); void save(published ? null : false); }}>
    <div className="field"><label htmlFor="title">Title</label><input className="input" id="title" maxLength={160} value={d.title} onChange={(e) => set({ title: e.target.value })} /></div>
    <div className="field"><label htmlFor="summary">Summary</label><textarea className="input" id="summary" maxLength={400} value={d.summary} onChange={(e) => set({ summary: e.target.value })} /><span className="hint">Shown in search results and at the top of the article. Answer the main question here.</span></div>
    <div className="field"><span className="label">Article</span><Editor label="Article" value={d.body} onChange={(body) => set({ body })} /></div>
    <ImageField id={d.image_id} alt={d.image_alt} onChange={set} />
    <div className="two"><div className="field"><label htmlFor="author">Author</label><input className="input" id="author" value={d.author} onChange={(e) => set({ author: e.target.value })} /></div><div className="field"><label htmlFor="slug">Web address</label><input className="input" id="slug" value={d.slug} placeholder="Made from the title" onChange={(e) => set({ slug: e.target.value })} />{published && <span className="hint">Changing this breaks existing links to the article.</span>}</div></div>
    {msg && <p className={`note ${msg.ok ? 'ok' : 'bad'}`} role={msg.ok ? 'status' : 'alert'}>{msg.t}</p>}
    <div className="row">{published ? <><button className="btn" disabled={busy}>Save changes</button><button type="button" className="btn ghost" disabled={busy} onClick={() => save(false)}>Unpublish</button></> : <><button type="button" className="btn" disabled={busy} onClick={() => save(true)}>Publish</button><button className="btn ghost" disabled={busy}>Save draft</button></>}</div>
  </form>;
}
