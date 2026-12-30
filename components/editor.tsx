'use client';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useState } from 'react';

export default function Editor({ value, onChange, label, rtl }: { value: string; onChange: (html: string) => void; label: string; rtl?: boolean }) {
  const [link, setLink] = useState<string | null>(null);
  const editor = useEditor({
    immediatelyRender: false, content: value,
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, code: false, codeBlock: false, link: { openOnClick: false, defaultProtocol: 'https' } })],
    editorProps: { attributes: { class: 'prose', role: 'textbox', 'aria-multiline': 'true', 'aria-label': label } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? '' : editor.getHTML()),
  });
  const on = useEditorState({ editor, selector: ({ editor: e }) => e && { b: e.isActive('bold'), i: e.isActive('italic'), h: e.isActive('heading', { level: 2 }), ul: e.isActive('bulletList'), ol: e.isActive('orderedList'), q: e.isActive('blockquote'), a: e.isActive('link') } });
  if (!editor) return <div className="editor" style={{ minHeight: 380 }} />;
  const B = ({ t, run, active }: { t: string; run: () => void; active?: boolean }) => <button type="button" aria-pressed={!!active} onClick={run}>{t}</button>;
  const apply = () => {
    const u = (link || '').trim();
    if (u) editor.chain().focus().extendMarkRange('link').setLink({ href: /^[a-z]+:/i.test(u) ? u : `https://${u}` }).run(); else editor.chain().focus().extendMarkRange('link').unsetLink().run();
    setLink(null);
  };
  return (
    <div className="editor" dir={rtl ? 'rtl' : undefined}>
      <div className="tools" role="toolbar" aria-label="Formatting" dir="ltr">
        <B t="Bold" active={on?.b} run={() => editor.chain().focus().toggleBold().run()} />
        <B t="Italic" active={on?.i} run={() => editor.chain().focus().toggleItalic().run()} />
        <B t="Heading" active={on?.h} run={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
        <B t="Bullets" active={on?.ul} run={() => editor.chain().focus().toggleBulletList().run()} />
        <B t="Numbers" active={on?.ol} run={() => editor.chain().focus().toggleOrderedList().run()} />
        <B t="Quote" active={on?.q} run={() => editor.chain().focus().toggleBlockquote().run()} />
        <B t="Link" active={on?.a} run={() => setLink(link === null ? editor.getAttributes('link').href || '' : null)} />
      </div>
      {link !== null && <div className="row" style={{ padding: '.6rem', borderBottom: '1px solid var(--line)' }}>
        <input className="input" style={{ flex: '1 1 200px', width: 'auto' }} aria-label="Link address" placeholder="https://" value={link} autoFocus onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }} />
        <button type="button" className="btn sm" onClick={apply}>{link.trim() ? 'Add link' : 'Remove link'}</button></div>}
      <EditorContent editor={editor} />
    </div>
  );
}
