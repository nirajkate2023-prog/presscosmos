import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanHtml, escapeXml, jsonLd, plainText, safeUrl, slugify, wordCount } from '../lib/text.mjs';

test('removes scripts, event handlers and unsafe links', () => {
  const out = cleanHtml('<p onclick="x()">Hi<script>alert(1)</script><a href="javascript:alert(1)">bad</a><img src=x onerror=y></p>');
  assert.doesNotMatch(out, /script|onclick|onerror|<img/);
});
test('marks release links as sponsored, but not blog links', () => {
  assert.match(cleanHtml('<a href="https://a.com" rel="follow">a</a>'), /rel="sponsored nofollow noopener"/);
  assert.doesNotMatch(cleanHtml('<a href="https://a.com">a</a>', { sponsored: false }), /sponsored/);
});
test('slugs keep other scripts', () => {
  assert.equal(slugify('Café Opens: “Night” Menu!'), 'cafe-opens-night-menu');
  assert.ok(slugify('मुंबई में नई शुरुआत').length > 5);
  assert.equal(slugify('!!!'), '');
});
test('website addresses must be http or https', () => {
  assert.equal(safeUrl('example.com'), 'https://example.com/');
  assert.equal(safeUrl('javascript:alert(1)'), '');
});
test('structured data cannot close its script tag', () => assert.doesNotMatch(jsonLd({ a: '</script>' }), /<\/script>/));
test('text helpers', () => {
  assert.equal(plainText('<h2>One</h2><p>two &amp; three</p>'), 'One two & three');
  assert.equal(wordCount('<p>a b</p><p>c</p>'), 3);
  assert.equal(escapeXml('<a & "b">'), '&lt;a &amp; &quot;b&quot;&gt;');
});
