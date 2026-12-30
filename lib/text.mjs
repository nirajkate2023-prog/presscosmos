import sanitizeHtml from 'sanitize-html';

/** URL slug that keeps letters from every script, so non-English titles still work. */
export function slugify(text) {
  return String(text).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase()
    .replace(/['’]/g, '').replace(/[^\p{L}\p{N}\p{M}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
}

export function safeUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.') ? u.href : '';
  } catch { return ''; }
}

/** Allows article formatting only. Paid releases get sponsored links, as Google requires. */
export function cleanHtml(html, { sponsored = true } = {}) {
  return sanitizeHtml(String(html || ''), {
    allowedTags: ['p', 'h2', 'h3', 'strong', 'em', 'u', 's', 'a', 'ul', 'ol', 'li', 'blockquote', 'br', 'hr'],
    allowedAttributes: { a: ['href', 'rel', 'target'] },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowProtocolRelative: false,
    transformTags: {
      h1: 'h2', b: 'strong', i: 'em',
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          href: attribs.href || '',
          ...(sponsored ? { rel: 'sponsored nofollow noopener', target: '_blank' } : {}),
        },
      }),
    },
  });
}

export const plainText = (html) =>
  sanitizeHtml(String(html || '').replace(/<\/(p|h2|h3|li|blockquote)>/g, ' $&'), { allowedTags: [], allowedAttributes: {} })
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

export const wordCount = (html) => { const t = plainText(html); return t ? t.split(' ').length : 0; };

/** JSON for a script tag, with characters that could close the tag escaped. */
export const jsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ');

export const escapeXml = (s) => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
